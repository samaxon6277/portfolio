'use client';

/**
 * react-router-dom compatibility shim on top of Next.js App Router.
 * Aliased via tsconfig paths ("react-router-dom" -> this file) so the
 * copied React (Vite) components/pages work unchanged.
 *
 * Navigation `state` (not supported by Next router) is round-tripped
 * through sessionStorage keyed by destination pathname, which covers
 * the audit-tool -> /audit-fix-request state hand-off.
 */
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import NextLink from 'next/link';
import {
  usePathname,
  useRouter,
  useParams as useNextParams,
  useSearchParams as useNextSearchParams,
} from 'next/navigation';

export type To =
  | string
  | { pathname?: string; search?: string; hash?: string };

export interface Location {
  pathname: string;
  search: string;
  hash: string;
  state: any;
  key: string;
}

export type NavigateFunction = (
  to: To | number,
  options?: { replace?: boolean; state?: any }
) => void;

const STATE_PREFIX = 'samaxon_nav_state:';

function toHref(to: To): string {
  if (typeof to === 'string') return to;
  const pathname = to.pathname || '/';
  const search = to.search
    ? to.search.startsWith('?')
      ? to.search
      : `?${to.search}`
    : '';
  const hash = to.hash
    ? to.hash.startsWith('#')
      ? to.hash
      : `#${to.hash}`
    : '';
  return `${pathname}${search}${hash}`;
}

function storeNavState(href: string, state: any) {
  if (state === undefined || typeof window === 'undefined') return;
  try {
    const pathname = href.split(/[?#]/)[0] || '/';
    window.sessionStorage.setItem(STATE_PREFIX + pathname, JSON.stringify(state));
  } catch {
    /* non-serializable state: ignore */
  }
}

function readNavState(pathname: string): any {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STATE_PREFIX + pathname);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export interface LinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: To;
  replace?: boolean;
  state?: any;
  reloadDocument?: boolean;
  preventScrollReset?: boolean;
  relative?: string;
  unstable_viewTransition?: boolean;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, replace, state, reloadDocument, preventScrollReset, relative, unstable_viewTransition, onClick, ...rest },
  ref
) {
  const href = toHref(to);
  if (reloadDocument) {
    return <a ref={ref} href={href} onClick={onClick} {...rest} />;
  }
  return (
    <NextLink
      ref={ref}
      href={href}
      replace={replace}
      scroll={!preventScrollReset}
      onClick={(e) => {
        storeNavState(href, state);
        onClick?.(e);
      }}
      {...rest}
    />
  );
});

export interface NavLinkProps extends Omit<LinkProps, 'className' | 'style' | 'children'> {
  end?: boolean;
  caseSensitive?: boolean;
  className?:
    | string
    | ((props: { isActive: boolean; isPending: boolean; isTransitioning: boolean }) => string | undefined);
  style?:
    | React.CSSProperties
    | ((props: { isActive: boolean; isPending: boolean; isTransitioning: boolean }) => React.CSSProperties | undefined);
  children?:
    | React.ReactNode
    | ((props: { isActive: boolean; isPending: boolean; isTransitioning: boolean }) => React.ReactNode);
}

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { to, end, caseSensitive, className, style, children, ...rest },
  ref
) {
  const pathname = usePathname() || '/';
  const targetPath = toHref(to).split(/[?#]/)[0] || '/';
  const cmp = (s: string) => (caseSensitive ? s : s.toLowerCase());
  const isActive = end
    ? cmp(pathname) === cmp(targetPath)
    : cmp(pathname) === cmp(targetPath) ||
      cmp(pathname).startsWith(cmp(targetPath).replace(/\/$/, '') + '/');
  const state = { isActive, isPending: false, isTransitioning: false };
  return (
    <Link
      ref={ref}
      to={to}
      aria-current={isActive ? 'page' : undefined}
      className={typeof className === 'function' ? className(state) : className}
      style={typeof style === 'function' ? style(state) : style}
      {...rest}
    >
      {typeof children === 'function' ? children(state) : children}
    </Link>
  );
});

export function useNavigate(): NavigateFunction {
  const router = useRouter();
  return useCallback(
    (to, options) => {
      if (typeof to === 'number') {
        if (to === -1) router.back();
        else if (to === 1) router.forward();
        else if (typeof window !== 'undefined') window.history.go(to);
        return;
      }
      const href = toHref(to);
      storeNavState(href, options?.state);
      if (options?.replace) router.replace(href);
      else router.push(href);
    },
    [router]
  );
}

export function useLocation(): Location {
  const pathname = usePathname() || '/';
  // Read search/hash/state from window after mount instead of
  // useSearchParams(), so layout-level consumers (Navbar etc.) do not
  // force a CSR bailout for every prerendered page.
  const [extra, setExtra] = useState<{ search: string; hash: string; state: any }>({
    search: '',
    hash: '',
    state: null,
  });
  useEffect(() => {
    const sync = () =>
      setExtra({
        search: window.location.search,
        hash: window.location.hash,
        state: readNavState(pathname),
      });
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [pathname]);
  return useMemo(
    () => ({
      pathname,
      search: extra.search,
      hash: extra.hash,
      state: extra.state,
      key: pathname + extra.search,
    }),
    [pathname, extra]
  );
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  const params = useNextParams() || {};
  return useMemo(() => {
    const out: Record<string, string | undefined> = {};
    for (const [k, v] of Object.entries(params)) {
      out[k] = Array.isArray(v) ? v.join('/') : v;
    }
    // /tools/[[...slug]] catch-all -> original react-router params:
    //   /tools/category/:categoryId | /tools/:toolId | /tools/:categoryId/:toolId
    const slug = params.slug;
    if (Array.isArray(slug)) {
      if (slug[0] === 'category' && slug[1]) {
        out.categoryId = slug[1];
      } else if (slug.length === 1) {
        out.toolId = slug[0];
      } else if (slug.length >= 2) {
        out.categoryId = slug[0];
        out.toolId = slug[1];
      }
      delete out.slug;
    }
    return out as T;
  }, [params]);
}

export function useSearchParams(
  _defaultInit?: URLSearchParams | Record<string, string> | string
): [
  URLSearchParams,
  (
    next:
      | URLSearchParams
      | Record<string, string>
      | string
      | ((prev: URLSearchParams) => URLSearchParams | Record<string, string> | string),
    options?: { replace?: boolean; state?: any }
  ) => void
] {
  const nextParams = useNextSearchParams();
  const pathname = usePathname() || '/';
  const router = useRouter();
  const params = useMemo(
    () => new URLSearchParams(nextParams ? nextParams.toString() : ''),
    [nextParams]
  );
  const setSearchParams = useCallback(
    (next: any, options?: { replace?: boolean; state?: any }) => {
      const resolved = typeof next === 'function' ? next(new URLSearchParams(params)) : next;
      const qs =
        typeof resolved === 'string'
          ? resolved.replace(/^\?/, '')
          : new URLSearchParams(resolved as any).toString();
      const href = qs ? `${pathname}?${qs}` : pathname;
      storeNavState(href, options?.state);
      if (options?.replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    [params, pathname, router]
  );
  return [params, setSearchParams];
}

export function Navigate({
  to,
  replace,
  state,
}: {
  to: To;
  replace?: boolean;
  state?: any;
}) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace: replace ?? true, state });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

export function useNavigationType(): 'POP' | 'PUSH' | 'REPLACE' {
  return 'PUSH';
}

// --- Stubs for router primitives the SPA used at the App level ---
export function BrowserRouter({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}
export function HashRouter({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}
export function MemoryRouter({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}
export function Routes({ children }: { children?: React.ReactNode; location?: any }) {
  return <>{children}</>;
}
export function Route(_props: { path?: string; element?: React.ReactNode; children?: React.ReactNode }) {
  return null;
}
export function Outlet(_props: { context?: any }) {
  return null;
}
export function useOutletContext<T = any>(): T {
  return undefined as T;
}
export function ScrollRestoration() {
  return null;
}
export function useMatch(_pattern: string) {
  return null;
}
export function useResolvedPath(to: To) {
  const href = toHref(to);
  const [pathname, rest] = href.split(/(?=[?#])/);
  return { pathname: pathname || '/', search: rest?.startsWith('?') ? rest.split('#')[0] : '', hash: rest?.includes('#') ? '#' + rest.split('#')[1] : '' };
}
export function createSearchParams(init?: Record<string, string> | string) {
  return new URLSearchParams(init as any);
}
