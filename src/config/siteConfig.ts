/**
 * Centralized Site Configuration for SamaXon Digital Solutions
 * Founder-Led Custom Web, App & AI Automation Studio — Delhi-NCR, India
 */
import { useState, useEffect } from 'react';

export interface SiteConfig {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  domain: string;
  baseUrl: string;
  supportEmail: string;
  contactEmail: string;
  careersEmail: string;
  founderEmail: string;
  notificationForwarderEmail?: string;
  phoneWhatsapp: string;
  phoneWhatsappRaw: string;
  address: {
    street: string;
    locality: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
    countryCode: string;
  };
  social: {
    linkedin: string;
    twitter: string;
    instagram: string;
    telegram: string;
    github: string;
  };
  serviceAreas: string[];
  priceRange: string;
  coreServices: {
    id: string;
    name: string;
    description: string;
    path: string;
  }[];
}

export const SITE_CONFIG: SiteConfig = {
  name: 'SamaXon Digital Solutions',
  legalName: 'SamaXon Digital Solutions',
  tagline: 'Custom Web, App & AI Automation Studio',
  description:
    'Founder-led digital engineering studio in Delhi-NCR, India building high-performance web platforms, mobile apps, workflow automations, and interactive prototypes in 48 hours.',
  domain: 'samaxon.site',
  baseUrl: 'https://samaxon.site',
  supportEmail: 'samaxonofficial@gmail.com',
  contactEmail: 'samaxonofficial@gmail.com',
  careersEmail: 'samaxonofficial@gmail.com',
  founderEmail: 'samaxonofficial@gmail.com',
  notificationForwarderEmail: 'samaxon6277@gmail.com',
  phoneWhatsapp: '+91 80768 74034',
  phoneWhatsappRaw: '918076874034',
  address: {
    street: 'Delhi-NCR Engineering Studio',
    locality: 'Delhi-NCR',
    city: 'Delhi-NCR',
    region: 'Delhi NCR',
    postalCode: '201301',
    country: 'India',
    countryCode: 'IN',
  },
  social: {
    linkedin: 'https://www.linkedin.com/in/mohd-samar-97782a458/',
    twitter: 'https://twitter.com/samaxon_studio',
    instagram: 'https://www.instagram.com/samaxon.digital/',
    telegram: 'https://t.me/samaxon_studio',
    github: 'https://github.com/samaxon-studio',
  },
  serviceAreas: ['Delhi-NCR', 'Noida', 'Gurugram', 'Mumbai', 'Bengaluru', 'Global / Remote'],
  priceRange: '₹₹',
  coreServices: [
    {
      id: 'web-development',
      name: 'Custom Web Platforms & SaaS',
      description: 'High-performance, conversion-engineered web applications and customer portals.',
      path: '/services',
    },
    {
      id: 'app-development',
      name: 'Mobile & Full-Stack Applications',
      description: 'Cross-platform mobile apps and resilient backend architectures.',
      path: '/services',
    },
    {
      id: 'custom-automation',
      name: 'Business Workflow Automation',
      description: 'Automated CRM pipelines, lead routing, and real-time operational sync.',
      path: '/services',
    },
    {
      id: 'ai-bot-integration',
      name: 'AI Assistants & Custom Bots',
      description: 'Intelligent support agents, WhatsApp/Telegram bots, and automated booking flows.',
      path: '/services',
    },
  ],
};

/**
 * Generate an official WhatsApp Direct Inquiry URL with customized pre-filled message
 */
export function getWhatsAppInquiryUrl(message?: string): string {
  const baseNumber = SITE_CONFIG.phoneWhatsappRaw;
  const defaultMsg =
    'Hello SamaXon Team, I would like to request a 48-hour interactive prototype for my project.';
  const encodedMsg = encodeURIComponent(message || defaultMsg);
  return `https://wa.me/${baseNumber}?text=${encodedMsg}`;
}

/**
 * Generate Schema.org JSON-LD definitions
 */
export function generateStudioSchemas(canonicalPath: string = '/') {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_CONFIG.baseUrl}/#organization`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.baseUrl,
      logo: `${SITE_CONFIG.baseUrl}/assets/brand/samaxon-logo.png?v=5`,
      image: `${SITE_CONFIG.baseUrl}/og-image.jpg`,
      email: SITE_CONFIG.contactEmail,
      telephone: SITE_CONFIG.phoneWhatsapp,
      sameAs: [
        SITE_CONFIG.social.linkedin,
        SITE_CONFIG.social.twitter,
        SITE_CONFIG.social.instagram,
        SITE_CONFIG.social.telegram,
        SITE_CONFIG.social.github,
      ],
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE_CONFIG.address.city,
        addressRegion: SITE_CONFIG.address.region,
        addressCountry: SITE_CONFIG.address.countryCode,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      '@id': `${SITE_CONFIG.baseUrl}${canonicalPath}#professionalservice`,
      name: SITE_CONFIG.name,
      url: `${SITE_CONFIG.baseUrl}${canonicalPath}`,
      telephone: SITE_CONFIG.phoneWhatsapp,
      email: SITE_CONFIG.contactEmail,
      priceRange: SITE_CONFIG.priceRange,
      image: `${SITE_CONFIG.baseUrl}/og-image.jpg`,
      areaServed: SITE_CONFIG.serviceAreas.map((area) => ({
        '@type': 'AdministrativeArea',
        name: area,
      })),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Digital Studio Capabilities',
        itemListElement: SITE_CONFIG.coreServices.map((service, index) => ({
          '@type': 'Offer',
          position: index + 1,
          itemOffered: {
            '@type': 'Service',
            name: service.name,
            description: service.description,
          },
        })),
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE_CONFIG.address.city,
        addressRegion: SITE_CONFIG.address.region,
        addressCountry: SITE_CONFIG.address.countryCode,
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: '28.6280',
        longitude: '77.3649',
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '09:00',
        closes: '21:00',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_CONFIG.baseUrl}/#website`,
      url: SITE_CONFIG.baseUrl,
      name: SITE_CONFIG.name,
      description: SITE_CONFIG.description,
      publisher: {
        '@id': `${SITE_CONFIG.baseUrl}/#organization`,
      },
    },
  ];
}

/**
 * Single source of truth for company communications.
 */
export function getCompanyEmails(overrides?: {
  supportEmail?: string;
  contactEmail?: string;
  careersEmail?: string;
  founderEmail?: string;
}) {
  return {
    support: overrides?.supportEmail || SITE_CONFIG.supportEmail,
    contact: overrides?.contactEmail || SITE_CONFIG.contactEmail,
    careers: overrides?.careersEmail || SITE_CONFIG.careersEmail,
    founder: overrides?.founderEmail || SITE_CONFIG.founderEmail,
  };
}

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  url?: string;
  badge?: string;
  visible?: boolean;
  isActive?: boolean;
  order?: number;
  openInNewTab?: boolean;
  isExternal?: boolean;
}

export const DEFAULT_HEADER_NAV_ITEMS: NavItemConfig[] = [
  { id: 'home', label: 'Home', path: '/', visible: true },
  { id: 'portfolio', label: 'Work', path: '/projects', visible: true },
  { id: 'services', label: 'Services', path: '/services', visible: true },
  { id: 'tools', label: 'Tools', path: '/tools', badge: 'Free', visible: true },
  { id: 'pricing', label: 'Pricing', path: '/pricing', visible: true },
];

export interface DynamicWebsiteSettings {
  brandName: string;
  logoUrl: string;
  logoType: 'monogram' | 'image';
  logoText: string;
  logoScale?: number;
  logoOffsetX?: number;
  logoOffsetY?: number;
  logoRotation?: number;
  logoBorderRadius?: number;
  logoPadding?: number;
  logoBrightness?: number;
  logoContrast?: number;
  logoBgEnabled?: boolean;
  logoBgColor?: string;
  logoBorderEnabled?: boolean;
  faviconUrl: string;
  contactEmail: string;
  supportEmail: string;
  founderEmail: string;
  careersEmail: string;
  phoneWhatsapp: string;
  phoneWhatsappRaw: string;
  directPhone: string;
  cityRegion: string;
  address: string;
  telegramLink: string;
  linkedinLink: string;
  instagramLink: string;
  maintenanceMode: boolean;
  globalCtaText: string;
  footerText: string;
  statTotalProjects: string;
  statActiveClients: string;
  statTeamMembers: string;
  statIndustriesServed: string;
  statYearsExperience: string;
  headerBrandTextVisible?: boolean;
  headerSubText?: string;
  headerSubTextVisible?: boolean;
  headerCtaText?: string;
  headerCtaLink?: string;
  headerCtaVisible?: boolean;
  headerNavItems?: NavItemConfig[];
  headerShowCrown?: boolean;
  headerBlur?: boolean;
  headerBgOpacity?: number;
}

/**
 * Returns current live settings combining default SITE_CONFIG with admin overrides.
 */
export function getLiveWebsiteSettings(): DynamicWebsiteSettings {
  let adminSettings: any = {};
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('samaxon_website_settings');
      if (stored) {
        adminSettings = JSON.parse(stored);
      }
    } catch {
      // fallback to defaults
    }
  }

  let phoneWhatsapp = adminSettings.phoneWhatsapp || SITE_CONFIG.phoneWhatsapp;
  if (
    !phoneWhatsapp ||
    phoneWhatsapp.includes('80000') ||
    phoneWhatsapp.includes('00000') ||
    phoneWhatsapp.includes('89768')
  ) {
    phoneWhatsapp = '+91 80768 74034';
  }
  const phoneWhatsappRaw = phoneWhatsapp.replace(/[^0-9]/g, '');

  let directPhone = adminSettings.directPhone || phoneWhatsapp;
  if (
    !directPhone ||
    directPhone.includes('80000') ||
    directPhone.includes('00000') ||
    directPhone.includes('89768')
  ) {
    directPhone = '+91 80768 74034';
  }

  return {
    brandName: adminSettings.brandName || SITE_CONFIG.name,
    logoUrl:
      adminSettings.logoUrl &&
      adminSettings.logoUrl.trim() !== '' &&
      adminSettings.logoUrl.trim() !== 'S' &&
      adminSettings.logoUrl.trim() !== '/assets/brand/samaxon-logo.webp'
        ? adminSettings.logoUrl
        : '/assets/brand/samaxon-logo.webp?v=5',
    logoType: 'image',
    logoText: adminSettings.logoText || 'SamaXon',
    logoScale: adminSettings.logoScale !== undefined ? adminSettings.logoScale : 1.0,
    logoOffsetX: adminSettings.logoOffsetX !== undefined ? adminSettings.logoOffsetX : 0,
    logoOffsetY: adminSettings.logoOffsetY !== undefined ? adminSettings.logoOffsetY : 0,
    logoRotation: adminSettings.logoRotation !== undefined ? adminSettings.logoRotation : 0,
    logoBorderRadius:
      adminSettings.logoBorderRadius !== undefined ? adminSettings.logoBorderRadius : 12,
    logoPadding: adminSettings.logoPadding !== undefined ? adminSettings.logoPadding : 0,
    logoBrightness:
      adminSettings.logoBrightness !== undefined ? adminSettings.logoBrightness : 100,
    logoContrast: adminSettings.logoContrast !== undefined ? adminSettings.logoContrast : 100,
    logoBgEnabled:
      adminSettings.logoBgEnabled !== undefined ? adminSettings.logoBgEnabled : false,
    logoBgColor: adminSettings.logoBgColor || '#08183A',
    logoBorderEnabled:
      adminSettings.logoBorderEnabled !== undefined ? adminSettings.logoBorderEnabled : false,
    faviconUrl: adminSettings.faviconUrl || '/favicon.svg?v=5',
    contactEmail:
      adminSettings.contactEmail &&
      !adminSettings.contactEmail.includes('build@') &&
      !adminSettings.contactEmail.includes('@samaxon.site') &&
      !adminSettings.contactEmail.toLowerCase().includes('sankhan') &&
      !adminSettings.contactEmail.toLowerCase().includes('samkhan') &&
      adminSettings.contactEmail.includes('@')
        ? adminSettings.contactEmail
        : SITE_CONFIG.contactEmail,
    supportEmail: SITE_CONFIG.supportEmail,
    founderEmail: SITE_CONFIG.founderEmail,
    careersEmail: SITE_CONFIG.careersEmail,
    phoneWhatsapp,
    phoneWhatsappRaw: phoneWhatsappRaw || SITE_CONFIG.phoneWhatsappRaw,
    directPhone,
    cityRegion: adminSettings.cityRegion || 'Delhi-NCR, India',
    address: adminSettings.address || 'Delhi-NCR, India',
    telegramLink: adminSettings.telegramLink || SITE_CONFIG.social.telegram,
    linkedinLink:
      adminSettings.linkedinLink &&
      !adminSettings.linkedinLink.includes('linkedin.com/company/samaxon')
        ? adminSettings.linkedinLink
        : SITE_CONFIG.social.linkedin,
    instagramLink:
      adminSettings.instagramLink &&
      !adminSettings.instagramLink.includes('instagram.com/samaxon_studio')
        ? adminSettings.instagramLink
        : SITE_CONFIG.social.instagram,
    maintenanceMode: Boolean(adminSettings.maintenanceMode),
    globalCtaText: adminSettings.globalCtaText || 'Get 48h Demo',
    footerText:
      adminSettings.footerText ||
      `© ${new Date().getFullYear()} ${SITE_CONFIG.name} • Delhi-NCR, India.`,
    statTotalProjects: adminSettings.statTotalProjects || '48+',
    statActiveClients: adminSettings.statActiveClients || '24+',
    statTeamMembers: adminSettings.statTeamMembers || '8+',
    statIndustriesServed: adminSettings.statIndustriesServed || '12+',
    statYearsExperience: adminSettings.statYearsExperience || '5+',
    headerBrandTextVisible:
      adminSettings.headerBrandTextVisible !== undefined
        ? adminSettings.headerBrandTextVisible
        : true,
    headerSubText:
      adminSettings.headerSubText !== undefined ? adminSettings.headerSubText : '48h Build Studio',
    headerSubTextVisible:
      adminSettings.headerSubTextVisible !== undefined
        ? adminSettings.headerSubTextVisible
        : true,
    headerCtaText: adminSettings.headerCtaText || 'Get 48h Demo',
    headerCtaLink: adminSettings.headerCtaLink || '/contact',
    headerCtaVisible:
      adminSettings.headerCtaVisible !== undefined ? adminSettings.headerCtaVisible : true,
    headerNavItems:
      Array.isArray(adminSettings.headerNavItems) && adminSettings.headerNavItems.length > 0
        ? adminSettings.headerNavItems
        : DEFAULT_HEADER_NAV_ITEMS,
    headerShowCrown:
      adminSettings.headerShowCrown !== undefined ? adminSettings.headerShowCrown : false,
    headerBlur: adminSettings.headerBlur !== undefined ? adminSettings.headerBlur : true,
    headerBgOpacity:
      adminSettings.headerBgOpacity !== undefined ? adminSettings.headerBgOpacity : 92,
  };
}

/**
 * Custom React Hook that automatically subscribes to admin website settings updates in real time.
 */
export function useLiveWebsiteSettings(): DynamicWebsiteSettings {
  const [settings, setSettings] = useState<DynamicWebsiteSettings>(getLiveWebsiteSettings);

  useEffect(() => {
    const handleUpdate = () => {
      setSettings(getLiveWebsiteSettings());
    };

    window.addEventListener('samaxon_website_settings_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('samaxon_website_settings_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return settings;
}
