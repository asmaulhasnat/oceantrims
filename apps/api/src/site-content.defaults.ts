export interface SiteContentData {
  brand: {
    name: string;
    tagline: string;
    logoUrl: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2Prefix: string;
    titleHighlight: string;
    leadText: string;
    subText: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    stats: Array<{ value: string; label: string }>;
    featuredEyebrow: string;
    featuredLinkLabel: string;
    featuredCards: Array<{
      id: string;
      category: string;
      title: string;
      image: string;
      href: string;
    }>;
  };
  categoriesSection: {
    eyebrow: string;
    titlePrefix: string;
    titleHighlight: string;
    titleSuffix: string;
    subtitle: string;
    items: Array<{
      id: string;
      badge: string;
      title: string;
      description: string;
      href: string;
      tags: string[];
    }>;
  };
  bespokeBanner: {
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
  };
  contactPage: {
    eyebrow: string;
    titlePrefix: string;
    titleHighlight: string;
    titleSuffix: string;
    subtitle: string;
    deskEyebrow: string;
    deskTitle: string;
    email: string;
    turnaround: string;
    compliance: string;
    coverage: string;
    browseEyebrow: string;
    browseText: string;
    browseCtaLabel: string;
  };
  footer: {
    copyrightText: string;
    links: Array<{ label: string; href: string }>;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  brand: {
    name: 'OCEAN TRIMS',
    tagline: 'APPAREL & TEXTILE ACCESSORIES',
    logoUrl: '',
  },
  hero: {
    eyebrow: 'About Ocean Trims • Export Garment Accessories',
    titleLine1: 'Small details.',
    titleLine2Prefix: 'Lasting',
    titleHighlight: 'impressions.',
    leadText:
      'Ocean Trims is a dedicated manufacturer and export partner for precision-crafted buttons, denim rivets, metal & Vislon zippers, and custom alloy hardware.',
    subText:
      'Trusted by global apparel brands and buying houses for consistent plating, nickel-free safety, and rapid custom sample development.',
    primaryCtaLabel: 'Explore catalog',
    primaryCtaHref: '/products',
    secondaryCtaLabel: 'Request sample kit',
    secondaryCtaHref: '/contact?topic=sample-kit',
    stats: [
      { value: '37+', label: 'Trim Styles' },
      { value: 'OEKO-TEX', label: 'Export Compliant' },
      { value: '7–10 Days', label: 'Custom Samples' },
    ],
    featuredEyebrow: '01 / Featured Products',
    featuredLinkLabel: 'View all',
    featuredCards: [
      {
        id: 'card-buttons',
        category: 'Buttons',
        title: 'Brass Quality Button',
        image: '/images/products/metal-brass-quality-button.jpg',
        href: '/products?category=Brass+Buttons+%26+Fasteners',
      },
      {
        id: 'card-rivets',
        category: 'Rivets',
        title: 'Cap & Denim Rivets',
        image: '/images/products/metal-captype-rivets.jpg',
        href: '/products?category=Brass+Buttons+%26+Fasteners',
      },
      {
        id: 'card-hardware',
        category: 'Hardware',
        title: 'Alloy Four-Hole & Pullers',
        image: '/images/products/metal-four-hole-alloy-button.jpg',
        href: '/products?category=Metal+Alloy+Hardware',
      },
      {
        id: 'card-zippers',
        category: 'Zippers',
        title: 'Brushed Brass & YG Zippers',
        image: '/images/products/metalzipper-06.jpg',
        href: '/products?category=Metal+Zippers',
      },
    ],
  },
  categoriesSection: {
    eyebrow: '02 / Trim Categories',
    titlePrefix: 'Your next',
    titleHighlight: 'detail',
    titleSuffix: 'starts here.',
    subtitle:
      'From heavy-duty denim hardware to delicate shirting finishes, explore export-ready trims built to global compliance standards.',
    items: [
      {
        id: 'cat-brass',
        badge: '12+ Styles',
        title: 'Brass Buttons & Fasteners',
        description:
          'Tack jeans buttons, spring & prong snaps, cap rivets, and eyelets engineered for denim and outerwear.',
        href: '/products?category=Brass+Buttons+%26+Fasteners',
        tags: ['Antique Brass', 'Eye-Hole', 'Nickel-Free'],
      },
      {
        id: 'cat-zippers',
        badge: '13+ Styles',
        title: 'Metal & Vislon Zippers',
        description:
          'Smooth-glide #3 to #5 brass teeth, YG stone-wash zippers, and open-end Vislon closures with custom pullers.',
        href: '/products?category=Metal+Zippers',
        tags: ['Brushed Brass', 'Two-Way Open', 'Auto-Lock'],
      },
      {
        id: 'cat-alloy',
        badge: '12+ Styles',
        title: 'Alloy Hardware & Badges',
        description:
          'Die-cast zinc alloy buckles, D-rings, cord stoppers, suspender clips, and custom embossed brand plates.',
        href: '/products?category=Metal+Alloy+Hardware',
        tags: ['Zinc Alloy', 'Electroplated', 'Custom Mold'],
      },
    ],
  },
  bespokeBanner: {
    eyebrow: 'Bespoke Manufacturing',
    title: 'Need a custom mold, plating finish, or embossed brand logo?',
    description:
      'We produce custom sample cards in 7–10 business days with full OEKO-TEX® compliance.',
    ctaLabel: 'Request sample kit',
    ctaHref: '/contact?topic=sample-kit',
  },
  contactPage: {
    eyebrow: 'Contact & Sample Desk',
    titlePrefix: 'Request a',
    titleHighlight: 'sample kit',
    titleSuffix: 'or custom quote.',
    subtitle:
      'Connect with the Ocean Trims sourcing and engineering desk for custom sample cards, logo embossing molds, or export bulk pricing.',
    deskEyebrow: 'Direct Desk',
    deskTitle: 'Ocean Trims Merchandising',
    email: 'hrd@oceantrims.com',
    turnaround: '7–10 business days',
    compliance: 'OEKO-TEX® & Nickel-Free',
    coverage: 'Global Apparel Exporters',
    browseEyebrow: 'Browse First?',
    browseText:
      'View all 37+ trim styles with product codes before requesting your physical sample card.',
    browseCtaLabel: 'Explore catalog',
  },
  footer: {
    copyrightText: 'OCEAN TRIMS — Export-grade garment accessories.',
    links: [
      { label: 'Collection', href: '/products' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Staff portal', href: '/login' },
    ],
  },
};

export function mergeSiteContent(raw: unknown): SiteContentData {
  if (!raw || typeof raw !== 'object') return DEFAULT_SITE_CONTENT;
  const src = raw as Partial<SiteContentData>;
  return {
    brand: { ...DEFAULT_SITE_CONTENT.brand, ...(src.brand || {}) },
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      ...(src.hero || {}),
      stats: Array.isArray(src.hero?.stats) ? src.hero.stats : DEFAULT_SITE_CONTENT.hero.stats,
      featuredCards: Array.isArray(src.hero?.featuredCards)
        ? src.hero.featuredCards
        : DEFAULT_SITE_CONTENT.hero.featuredCards,
    },
    categoriesSection: {
      ...DEFAULT_SITE_CONTENT.categoriesSection,
      ...(src.categoriesSection || {}),
      items: Array.isArray(src.categoriesSection?.items)
        ? src.categoriesSection.items
        : DEFAULT_SITE_CONTENT.categoriesSection.items,
    },
    bespokeBanner: { ...DEFAULT_SITE_CONTENT.bespokeBanner, ...(src.bespokeBanner || {}) },
    contactPage: { ...DEFAULT_SITE_CONTENT.contactPage, ...(src.contactPage || {}) },
    footer: {
      ...DEFAULT_SITE_CONTENT.footer,
      ...(src.footer || {}),
      links: Array.isArray(src.footer?.links) ? src.footer.links : DEFAULT_SITE_CONTENT.footer.links,
    },
  };
}
