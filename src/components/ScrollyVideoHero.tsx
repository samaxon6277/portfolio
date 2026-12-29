'use client';

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

// 1920x1080, 10.04s, 241 frames, all-intra — every frame is a keyframe so scroll scrubbing lands on an exact frame instantly
const VIDEO_URL =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/45567745-d826-44a2-a5ce-7ef670944e60.mp4";

// Cue windows [inStart, inEnd, outStart, outEnd] with dead zones so two panels are never readable at once
const CUES: [number, number, number, number][] = [
  [0.00, 0.00, 0.15, 0.23],
  [0.35, 0.43, 0.57, 0.65],
  [0.77, 0.85, 1.10, 1.20]
];
const DRIFT = 22;

function clamp(v: number, a: number, b: number) {
  return v < a ? a : v > b ? b : v;
}

function smooth(t: number) {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
}

function ramp(p: number, a: number, b: number) {
  return b <= a ? (p >= b ? 1 : 0) : smooth((p - a) / (b - a));
}

export default function ScrollyVideoHero() {
  const [ready, setReady] = useState(false);
  const bootRef = useRef<HTMLDivElement>(null);
  const bootBarRef = useRef<HTMLElement>(null);
  const bootPctRef = useRef<HTMLParagraphElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const clip = clipRef.current;
    const trackEl = trackRef.current;
    if (!clip || !trackEl) return;

    const panels = Array.from(
      trackEl.querySelectorAll<HTMLElement>('[data-panel]')
    );

    let duration = 0;
    let progress = 0;
    let seekTo = 0;
    let seekAt = 0;
    let isReady = false;
    let rafId = 0;
    let objectUrl: string | null = null;
    let unmounted = false;

    function readScroll() {
      if (!trackEl) return;
      const rect = trackEl.getBoundingClientRect();
      const max = trackEl.offsetHeight - window.innerHeight;
      progress = max > 0 ? clamp(-rect.top / max, 0, 1) : 0;
      if (duration) seekTo = progress * duration;
    }

    function paint() {
      for (let i = 0; i < panels.length; i++) {
        const c = CUES[i];
        const el = panels[i];
        if (!c || !el) continue;
        const enter = ramp(progress, c[0], c[1]);
        const leave = 1 - ramp(progress, c[2], c[3]);
        const o = Math.min(enter, leave);
        const y = (1 - enter) * DRIFT - (1 - leave) * DRIFT;
        el.style.opacity = o.toFixed(3);
        el.style.transform = "translate3d(0," + y.toFixed(2) + "px,0)";
        el.style.pointerEvents = o > 0.6 ? "auto" : "none";
      }
    }

    function frame() {
      if (unmounted) return;
      readScroll();
      paint();
      if (isReady && duration && clip) {
        const gap = seekTo - seekAt;
        if (Math.abs(gap) > 0.0008) {
          seekAt += gap * 0.115;
          if (clip.readyState >= 2 && !clip.seeking) {
            try {
              clip.currentTime = clamp(seekAt, 0, Math.max(0, duration - 0.02));
            } catch {
              // ignore transient seek state errors
            }
          }
        }
      }
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (isReady || unmounted || !clip) return;
      duration = clip.duration || 10.04;
      isReady = true;
      readScroll();
      seekAt = seekTo;
      try {
        clip.currentTime = seekAt;
      } catch {
        // ignore
      }
      paint();
      if (bootBarRef.current) bootBarRef.current.style.transform = "scaleX(1)";
      if (bootPctRef.current) bootPctRef.current.textContent = "LOADING 100%";
      setReady(true);
    }

    function attach(src: string) {
      if (unmounted || !clip) return;
      clip.src = src;
      clip.load();
      clip.addEventListener("loadeddata", start, { once: true });
      clip.addEventListener("canplaythrough", start, { once: true });
      setTimeout(start, 12000);
    }

    async function preload() {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const bail = setTimeout(() => {
        if (ctrl) ctrl.abort();
      }, 15000);

      try {
        const res = await fetch(VIDEO_URL, {
          mode: "cors",
          credentials: "omit",
          signal: ctrl ? ctrl.signal : undefined
        });
        if (!res.ok || !res.body) throw new Error("stream");
        const total = parseInt(res.headers.get("content-length") || "0", 10);
        const reader = res.body.getReader();
        const parts: Uint8Array[] = [];
        let loaded = 0;

        for (;;) {
          const step = await reader.read();
          if (step.done) break;
          if (unmounted) {
            clearTimeout(bail);
            return;
          }
          if (step.value) {
            parts.push(step.value);
            loaded += step.value.byteLength;
            if (total > 0) {
              const f = Math.min(1, loaded / total);
              if (bootBarRef.current) {
                bootBarRef.current.style.transform = "scaleX(" + f.toFixed(3) + ")";
              }
              if (bootPctRef.current) {
                bootPctRef.current.textContent = "LOADING " + Math.round(f * 100) + "%";
              }
            }
          }
        }
        clearTimeout(bail);
        const blob = new Blob(parts, { type: "video/mp4" });
        objectUrl = URL.createObjectURL(blob);
        attach(objectUrl);
      } catch {
        clearTimeout(bail);
        attach(VIDEO_URL);
      }
    }

    function unlock() {
      if (!clip) return;
      const p = clip.play();
      if (p && p.then) {
        p.then(() => {
          clip.pause();
        }).catch(() => {});
      }
    }

    const unlockEvents = ["touchstart", "pointerdown", "wheel", "keydown"] as const;
    unlockEvents.forEach((ev) => {
      window.addEventListener(ev, unlock, { once: true, passive: true });
    });

    const handleScroll = () => readScroll();
    const handleResize = () => {
      readScroll();
      paint();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    readScroll();
    paint();
    rafId = requestAnimationFrame(frame);
    preload();

    return () => {
      unmounted = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      unlockEvents.forEach((ev) => {
        window.removeEventListener(ev, unlock);
      });
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, []);

  return (
    <>
      <div className={`boot${ready ? ' done' : ''}`} ref={bootRef}>
        <div className="bar">
          <i ref={bootBarRef} />
        </div>
        <p ref={bootPctRef}>LOADING 0%</p>
      </div>

      <div className="sticky-track" ref={trackRef}>
        <div className="sticky-viewport">
          <div className="stage">
            <video
              ref={clipRef}
              id="clip"
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
            />
            <div className="veil" />
            <div className="grain" />
          </div>

          <div className="panels">
            {/* Panel 1 */}
            <section className="panel" data-panel>
              <div className="eyebrow">
                Digital engineering studio <span>&middot;</span> New Delhi, IN
              </div>
              <h1>
                Built in hours.
                <br />
                Out in forty-eight.
              </h1>
              <p className="sub">
                Bespoke web systems, native apps, and zero-commission booking engines — engineered with a live demo before you commit.
              </p>
              <div className="cta">
                <Link className="pill" to="/projects">
                  View the work
                </Link>
              </div>
            </section>

            {/* Panel 2 */}
            <section className="panel" data-panel>
              <div className="eyebrow">Across the studio</div>
              <h1>Fast, never fragile.</h1>
              <p className="sub">
                The interface should feel instant when it reaches the viewport. We hand-code every route to order, never from bloated templates.
              </p>
              <div className="cta">
                <Link className="pill" to="/services">
                  Explore capabilities
                </Link>
              </div>
            </section>

            {/* Panel 3 */}
            <section className="panel" data-panel>
              <div className="eyebrow">The surface &amp; scale</div>
              <h1>
                Smooth enough to
                <br />
                convert on first tap.
              </h1>
              <p className="sub">
                Custom admin portals, technical SEO, and automated WhatsApp &amp; Telegram workflows calibrated every morning.
              </p>
              <div className="cta">
                <Link className="pill" to="/contact">
                  Start a brief
                </Link>
              </div>
            </section>
          </div>

          <div className="stage-foot">
            Sector 62, Noida &middot; New Delhi NCR &nbsp;&middot;&nbsp; 48-Hour Demo-First Studio
          </div>
        </div>
      </div>
    </>
  );
}
