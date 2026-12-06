export interface SiteContentData {
  brand: {
    name: string;
    tagline: string;
    logoUrl: string;
  };
  header: { links: Array<{ id: string; label: string; href: string }> };
  homePage: { cards: Array<{ id: string; title: string; description: string; href: string; icon: string }> };
  aboutPage: {
    eyebrow: string; title: string; subtitle: string; storyEyebrow: string; storyTitle: string; storyDescription: string;
    details: Array<{ id: string; label: string; value: string }>;
    processEyebrow: string; processTitle: string; processDescription: string;
    steps: Array<{ id: string; title: string; description: string; icon: string }>;
    ctaTitle: string; ctaDescription: string; ctaLabel: string; ctaHref: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2Prefix: string;
    titleHighlight: string;
    leadText: string;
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
    inquiryTypes: string[];
    interestCategories: string[];
  };
  footer: {
    links: Array<{ label: string; href: string }>;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  brand: {
    name: 'OCEAN TRIMS',
    tagline: 'APPAREL & TEXTILE ACCESSORIES',
    logoUrl: '',
  },
  header: {
    links: [
      { id: 'nav-home', label: 'Home', href: '/' },
      { id: 'nav-collection', label: 'Collection', href: '/productscategory' },
      { id: 'nav-contact', label: 'Contact', href: '/contact' },
    ],
  },
  homePage: {
    cards: [
      { id: 'home-about', title: 'About Us', description: 'Who we are and how we work', href: '/about', icon: 'about' },
      { id: 'home-collection', title: 'Product Catalogue', description: 'Browse our full range', href: '/productscategory', icon: 'catalogue' },
    ],
  },
  aboutPage: {
    eyebrow: 'Ocean Trims · Garment Accessories',
    title: 'About Ocean Trims',
    subtitle: 'Sourcing from China. Delivering the details your garment production needs.',
    storyEyebrow: 'Who we are',
    storyTitle: 'The right details, with a dependable path to your factory.',
    storyDescription: 'Ocean Trims supplies garment accessories for apparel manufacturers and sourcing teams. We help you find buttons, zippers, snaps, rivets and finishing details that fit your product and production needs, then coordinate sourcing and delivery from China to your factory.',
    details: [
      { id: 'about-focus', label: 'Product focus', value: 'Garment accessories' },
      { id: 'about-sourcing', label: 'Sourcing', value: 'China to your factory' },
      { id: 'about-range', label: 'Core range', value: 'Buttons, zippers & trims' },
      { id: 'about-support', label: 'Support', value: 'Samples and order guidance' },
    ],
    processEyebrow: 'A clear process',
    processTitle: 'How we work',
    processDescription: 'From the first product discussion through order preparation and delivery.',
    steps: [
      { id: 'process-source', title: 'Source', description: 'Find the right buttons, zippers and trims for your product.', icon: 'search' },
      { id: 'process-review', title: 'Review', description: 'Review materials, finishes and samples before production.', icon: 'check' },
      { id: 'process-prepare', title: 'Prepare', description: 'Confirm specifications and prepare your order for shipment.', icon: 'package' },
      { id: 'process-deliver', title: 'Deliver', description: 'Coordinate delivery from our China sourcing network to your factory.', icon: 'truck' },
    ],
    ctaTitle: 'Need a quote or product guidance?',
    ctaDescription: 'Tell us what your production needs and our team can help with the next step.',
    ctaLabel: 'Contact our team',
    ctaHref: '/contact',
  },
  hero: {
    eyebrow: 'About Ocean Trims • Export Garment Accessories',
    titleLine1: 'Your Trusted Partner for',
    titleLine2Prefix: 'Garment',
    titleHighlight: 'Accessories',
    leadText:
      'We source quality trims from China and deliver them right to your garment factory.',
    primaryCtaLabel: 'Explore catalog',
    primaryCtaHref: '/productscategory',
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
        href: '/productscategory?category=Brass+Buttons+%26+Fasteners',
      },
      {
        id: 'card-rivets',
        category: 'Rivets',
        title: 'Cap & Denim Rivets',
        image: '/images/products/metal-captype-rivets.jpg',
        href: '/productscategory?category=Brass+Buttons+%26+Fasteners',
      },
      {
        id: 'card-hardware',
        category: 'Hardware',
        title: 'Alloy Four-Hole & Pullers',
        image: '/images/products/metal-four-hole-alloy-button.jpg',
        href: '/productscategory?category=Metal+Alloy+Hardware',
      },
      {
        id: 'card-zippers',
        category: 'Zippers',
        title: 'Brushed Brass & YG Zippers',
        image: '/images/products/metalzipper-06.jpg',
        href: '/productscategory?category=Metal+Zippers',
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
        href: '/productscategory?category=Brass+Buttons+%26+Fasteners',
        tags: ['Antique Brass', 'Eye-Hole', 'Nickel-Free'],
      },
      {
        id: 'cat-zippers',
        badge: '13+ Styles',
        title: 'Metal & Vislon Zippers',
        description:
          'Smooth-glide #3 to #5 brass teeth, YG stone-wash zippers, and open-end Vislon closures with custom pullers.',
        href: '/productscategory?category=Metal+Zippers',
        tags: ['Brushed Brass', 'Two-Way Open', 'Auto-Lock'],
      },
      {
        id: 'cat-alloy',
        badge: '12+ Styles',
        title: 'Alloy Hardware & Badges',
        description:
          'Die-cast zinc alloy buckles, D-rings, cord stoppers, suspender clips, and custom embossed brand plates.',
        href: '/productscategory?category=Metal+Alloy+Hardware',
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
    email: 'nayeim@ocean-trims.com',
    turnaround: '7–10 business days',
    compliance: 'OEKO-TEX® & Nickel-Free',
    coverage: 'Global Apparel Exporters',
    browseEyebrow: 'Browse First?',
    browseText:
      'View all 37+ trim styles with product codes before requesting your physical sample card.',
    browseCtaLabel: 'Explore catalog',
    inquiryTypes: ['Custom Sample Kit Request', 'Custom Mold & Logo Embossing', 'Bulk Order / Quote', 'General Inquiry'],
    interestCategories: ['Brass Buttons & Fasteners', 'Metal & Vislon Zippers', 'Alloy Hardware & Badges', 'Custom Plating & Embossing'],
  },
  footer: {
    links: [
      { label: 'Collection', href: '/productscategory' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Staff portal', href: '/login' },
    ],
  },
};

export function mergeSiteContent(raw: unknown): SiteContentData {
  if (!raw || typeof raw !== 'object') return DEFAULT_SITE_CONTENT;
  const src = raw as Partial<SiteContentData>;
  const contactPage = { ...DEFAULT_SITE_CONTENT.contactPage, ...(src.contactPage || {}) };
  if (contactPage.email.trim().toLowerCase() === 'hrd@oceantrims.com') {
    contactPage.email = DEFAULT_SITE_CONTENT.contactPage.email;
  }
  return {
    brand: { ...DEFAULT_SITE_CONTENT.brand, ...(src.brand || {}) },
    header: {
      ...DEFAULT_SITE_CONTENT.header,
      ...(src.header || {}),
      links: Array.isArray(src.header?.links) ? src.header.links : DEFAULT_SITE_CONTENT.header.links,
    },
    homePage: {
      ...DEFAULT_SITE_CONTENT.homePage,
      ...(src.homePage || {}),
      cards: Array.isArray(src.homePage?.cards) ? src.homePage.cards : DEFAULT_SITE_CONTENT.homePage.cards,
    },
    aboutPage: {
      ...DEFAULT_SITE_CONTENT.aboutPage,
      ...(src.aboutPage || {}),
      details: Array.isArray(src.aboutPage?.details) ? src.aboutPage.details : DEFAULT_SITE_CONTENT.aboutPage.details,
      steps: Array.isArray(src.aboutPage?.steps) ? src.aboutPage.steps : DEFAULT_SITE_CONTENT.aboutPage.steps,
    },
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
    contactPage: {
      ...contactPage,
      inquiryTypes: Array.isArray(src.contactPage?.inquiryTypes) ? src.contactPage.inquiryTypes : DEFAULT_SITE_CONTENT.contactPage.inquiryTypes,
      interestCategories: Array.isArray(src.contactPage?.interestCategories) ? src.contactPage.interestCategories : DEFAULT_SITE_CONTENT.contactPage.interestCategories,
    },
    footer: {
      ...DEFAULT_SITE_CONTENT.footer,
      ...(src.footer || {}),
      links: Array.isArray(src.footer?.links) ? src.footer.links : DEFAULT_SITE_CONTENT.footer.links,
    },
  };
}
