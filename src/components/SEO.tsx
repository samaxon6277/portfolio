'use client';

import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

interface SEOProps {
  title: string;
  description: string;
  canonicalPath: string;
  keywords?: string | string[];
  schemaType?: string;
  schemaData?: Record<string, any>;
  schemas?: any[];
  ogImage?: string;
  noindex?: boolean;
}

export default function SEO({
  title,
  description,
  canonicalPath,
  keywords,
  schemaType = 'ProfessionalService',
  schemaData,
  schemas,
  ogImage,
  noindex = false
}: SEOProps) {
  useEffect(() => { // useEffect (not useLayoutEffect) to avoid SSR warnings in Next.js
    // 1. Dynamic document title — always include brand exactly once
    const cleanedTitle = title
      .replace(/\s*[|—–-]\s*SamaXon(?:\s+(?:Digital\s+Solutions|Digital|Studio))?\s*$/gi, '')
      .replace(/\s*[|—–-]\s*SamaXon(?:\s+(?:Digital\s+Solutions|Digital|Studio))?\s*$/gi, '')
      .trim();
    const fullTitle = cleanedTitle
      ? cleanedTitle.toLowerCase().includes('samaxon')
        ? cleanedTitle
        : `${cleanedTitle} | ${SITE_CONFIG.name}`
      : SITE_CONFIG.name;
    document.title = fullTitle;

    // 2. Meta Description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', description);

    // 3. Meta Keywords
    const defaultKeywords = "Premium Digital Studio, High-Performance Web Development, 48-Hour Web Delivery, Enterprise Software Noida Delhi NCR, B2B Web Automation, Tier 1 Digital Studio, SamaXon Digital";
    const formattedKeywords = Array.isArray(keywords) 
      ? keywords.join(', ') 
      : (keywords || defaultKeywords);

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.setAttribute('name', 'keywords');
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute('content', formattedKeywords);

    // 4. Robots Directives (Handles indexable vs restricted/404 routes)
    const isRestrictedRoute =
      noindex ||
      canonicalPath.startsWith('/admin') ||
      canonicalPath.startsWith('/control') ||
      (typeof window !== 'undefined' &&
        (window.location.pathname.startsWith('/admin') ||
          window.location.pathname.startsWith('/control')));

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', isRestrictedRoute ? 'noindex, nofollow' : 'index, follow');

    // 5. Open Graph (OG) and Twitter Cards
    const canonicalUrl = `${SITE_CONFIG.baseUrl}${canonicalPath.startsWith('/') ? canonicalPath : '/' + canonicalPath}`;
    const resolvedOgImage = ogImage
      ? (ogImage.startsWith('http') ? ogImage : `${SITE_CONFIG.baseUrl}${ogImage.startsWith('/') ? ogImage : '/' + ogImage}`)
      : `${SITE_CONFIG.baseUrl}/og-image.jpg`;
    const resolvedOgType = resolvedOgImage.toLowerCase().endsWith('.webp')
      ? 'image/webp'
      : resolvedOgImage.toLowerCase().endsWith('.png')
      ? 'image/png'
      : 'image/jpeg';

    const ogTags: Record<string, string> = {
      'og:title': fullTitle,
      'og:description': description,
      'og:type': 'website',
      'og:url': canonicalUrl,
      'og:image': resolvedOgImage,
      'og:image:secure_url': resolvedOgImage,
      'og:image:type': resolvedOgType,
      'og:image:width': '1200',
      'og:image:height': '630',
      'twitter:card': 'summary_large_image',
      'twitter:title': fullTitle,
      'twitter:description': description,
      'twitter:image': resolvedOgImage
    };

    Object.entries(ogTags).forEach(([property, content]) => {
      let tag = document.querySelector(`meta[property="${property}"]`) || 
                document.querySelector(`meta[name="${property}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(property.startsWith('og:') ? 'property' : 'name', property);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    });

    // 6. Structured Data Strategy (No duplicate Organization or WebSite schemas)
    // Clean previously injected route-specific schema scripts
    document.querySelectorAll('.samaxon-jsonld-script').forEach(el => el.remove());
    const existingOldScript = document.getElementById('samaxon-jsonld');
    if (existingOldScript) {
      existingOldScript.remove();
    }

    // Only inject route-specific schemas if not in noindex mode
    if (!noindex) {
      const schemasToInject: any[] = [];

      if (schemas && schemas.length > 0) {
        // Inject explicit route-specific schemas (e.g. FAQPage, Tool WebApplication, Niche Service)
        schemasToInject.push(...schemas);
      } else {
        // Build BreadcrumbList Schema for non-homepage routes
        const pathSegments = canonicalPath.split('/').filter(Boolean);
        if (pathSegments.length > 0) {
          const breadcrumbItems = [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": `${SITE_CONFIG.baseUrl}/`
            }
          ];

          let accumulatedPath = '';
          pathSegments.forEach((segment, index) => {
            accumulatedPath += `/${segment}`;
            const humanizedName = segment
              .split('-')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ');
            
            breadcrumbItems.push({
              "@type": "ListItem",
              "position": index + 2,
              "name": humanizedName,
              "item": `${SITE_CONFIG.baseUrl}${accumulatedPath}`
            });
          });

          schemasToInject.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": breadcrumbItems
          });
        }

        // Route-specific Service or Product Schema if extra schemaData is passed
        if (schemaData) {
          schemasToInject.push({
            "@context": "https://schema.org",
            "@type": schemaType,
            "name": title,
            "description": description,
            "provider": {
              "@type": "Organization",
              "@id": `${SITE_CONFIG.baseUrl}/#organization`
            },
            ...schemaData
          });
        }
      }

      schemasToInject.forEach((schema, i) => {
        const script = document.createElement('script');
        script.className = 'samaxon-jsonld-script';
        script.id = `samaxon-jsonld-${i}`;
        script.type = 'application/ld+json';
        script.text = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }

    // 7. Canonical URL link tag
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

  }, [title, description, canonicalPath, keywords, schemaType, schemaData, schemas, ogImage, noindex]);

  return null;
}
