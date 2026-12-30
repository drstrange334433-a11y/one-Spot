export type CategorySlug = 'links' | 'pdf' | 'image' | 'text' | 'utilities' | 'ai';

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  description: string;
  icon: string;
  color: string;
  tint: string;
  darkTint: string;
  darkColor: string;
}

export interface ToolMeta {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: CategorySlug;
  route: string;
  icon: string;
  mode: 'local' | 'server' | 'ai';
  keywords: string[];
  featured?: boolean;
  requiresAuth?: boolean;
}

export const SUPPORT_EMAIL = 'support@onespottools.app';
export const APP_NAME = 'OneSpot Tools';

export const RESERVED_CODES = new Set([
  'tools',
  'tool',
  'search',
  'category',
  'categories',
  'login',
  'signin',
  'signup',
  'register',
  'reset-password',
  'dashboard',
  'account',
  'admin',
  'api',
  'report',
  'contact',
  'about',
  'privacy',
  'terms',
  'legal',
  'assets',
  'public',
  'static',
  'images',
  'img',
  'health',
  'robots.txt',
  'sitemap.xml',
  'favicon.ico',
]);

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: 'links',
    name: 'Links',
    description: 'Shorten URLs, generate custom QR codes, and build WhatsApp and social profile links.',
    icon: 'link',
    color: '#4F46E5',
    tint: '#EEF2FF',
    darkColor: '#A5B4FC',
    darkTint: 'rgba(79, 70, 229, 0.2)',
  },
  {
    slug: 'pdf',
    name: 'PDF',
    description: 'Merge, split, compress, rotate, and convert PDFs right inside your browser.',
    icon: 'picture_as_pdf',
    color: '#DC2626',
    tint: '#FEF2F2',
    darkColor: '#FCA5A5',
    darkTint: 'rgba(220, 38, 38, 0.2)',
  },
  {
    slug: 'image',
    name: 'Image',
    description: 'Remove backgrounds, prepare printable passport photos, and share images as URLs.',
    icon: 'image',
    color: '#16A34A',
    tint: '#F0FDF4',
    darkColor: '#86EFAC',
    darkTint: 'rgba(22, 163, 74, 0.2)',
  },
  {
    slug: 'text',
    name: 'Text',
    description: 'Count words, transform text casing, and validate or format JSON cleanly.',
    icon: 'text_fields',
    color: '#D97706',
    tint: '#FFFBEB',
    darkColor: '#FCD34D',
    darkTint: 'rgba(217, 119, 6, 0.2)',
  },
  {
    slug: 'utilities',
    name: 'Utilities',
    description: 'Convert everyday units, generate strong passwords, and calculate BMI.',
    icon: 'build',
    color: '#0891B2',
    tint: '#ECFEFF',
    darkColor: '#67E8F9',
    darkTint: 'rgba(8, 145, 178, 0.2)',
  },
  {
    slug: 'ai',
    name: 'AI',
    description: 'Summarize long text, translate passages, and fix grammar with optional deep reasoning.',
    icon: 'auto_awesome',
    color: '#7C3AED',
    tint: '#F5F3FF',
    darkColor: '#C4B5FD',
    darkTint: 'rgba(124, 58, 237, 0.2)',
  },
];

export const TOOLS: ToolMeta[] = [
  // Links (3)
  {
    slug: 'link-shortener',
    name: 'Link Shortener',
    shortDescription: 'Create clean short links with optional password, expiry, and click stats.',
    description: 'Shorten long URLs into memorable links with custom aliases, optional password protection, expiry dates, and instant QR codes.',
    category: 'links',
    route: '/tools/link-shortener',
    icon: 'link',
    mode: 'server',
    keywords: ['url', 'short', 'shorten', 'alias', 'redirect', 'clicks', 'analytics', 'bitly'],
    featured: true,
  },
  {
    slug: 'qr-code',
    name: 'QR Code Generator',
    shortDescription: 'Create crisp PNG or SVG QR codes with colors and an optional center logo.',
    description: 'Generate downloadable PNG and SVG QR codes for any link, text, email, or phone number with custom colors and error correction.',
    category: 'links',
    route: '/tools/qr-code',
    icon: 'qr_code_2',
    mode: 'local',
    keywords: ['qr', 'barcode', 'scan', 'png', 'svg', 'logo', 'code'],
    featured: true,
  },
  {
    slug: 'whatsapp-link',
    name: 'WhatsApp Link Generator',
    shortDescription: 'Build a direct click-to-chat link and QR code with a pre-filled message.',
    description: 'Create shareable wa.me links with country code, phone number, optional starter message, and an instant scannable QR code.',
    category: 'links',
    route: '/tools/whatsapp-link',
    icon: 'chat',
    mode: 'local',
    keywords: ['whatsapp', 'wa.me', 'chat', 'phone', 'message', 'click to chat'],
  },

  {
    slug: 'social-link-builder',
    name: 'Social Link Builder',
    shortDescription: 'Build and shorten branded Instagram, Messenger, Facebook, TikTok, YouTube, Telegram and LinkedIn links.',
    description: 'Create a clean profile or chat URL for your social account, choose a memorable OneSpot alias, and shorten it in one flow.',
    category: 'links',
    route: '/tools/social-link-builder',
    icon: 'share',
    mode: 'local',
    keywords: ['instagram', 'messenger', 'facebook', 'tiktok', 'youtube', 'telegram', 'linkedin', 'social', 'profile', 'short link'],
    featured: true,
  },

  // PDF (6)
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    shortDescription: 'Combine multiple PDF documents in your preferred order.',
    description: 'Upload two or more PDF files, reorder them with one click, and merge them privately inside your browser.',
    category: 'pdf',
    route: '/tools/merge-pdf',
    icon: 'call_merge',
    mode: 'local',
    keywords: ['combine', 'join', 'pdf', 'documents', 'append'],
    featured: true,
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    shortDescription: 'Extract selected pages or split a PDF into a focused document.',
    description: 'Select specific page ranges (for example 1-3, 5) to extract into a brand-new PDF without uploading your file.',
    category: 'pdf',
    route: '/tools/split-pdf',
    icon: 'call_split',
    mode: 'local',
    keywords: ['extract', 'pages', 'separate', 'cut', 'pdf'],
  },
  {
    slug: 'compress-pdf',
    name: 'Compress PDF',
    shortDescription: 'Shrink PDF file size for email attachments and upload portals.',
    description: 'Re-encode PDF pages at your chosen quality level to reduce file size right in your browser.',
    category: 'pdf',
    route: '/tools/compress-pdf',
    icon: 'compress',
    mode: 'local',
    keywords: ['shrink', 'reduce', 'size', 'optimize', 'small', 'pdf'],
  },
  {
    slug: 'rotate-pdf',
    name: 'Rotate PDF',
    shortDescription: 'Fix sideways or upside-down PDF pages permanently.',
    description: 'Rotate every page or selected pages by 90, 180, or 270 degrees and save a corrected PDF.',
    category: 'pdf',
    route: '/tools/rotate-pdf',
    icon: 'rotate_right',
    mode: 'local',
    keywords: ['turn', 'orientation', 'landscape', 'portrait', 'pdf'],
  },
  {
    slug: 'images-to-pdf',
    name: 'Images to PDF',
    shortDescription: 'Turn JPG and PNG scans or photos into a single PDF document.',
    description: 'Arrange multiple images, choose page size and margin, and export a neat PDF ready for sharing or printing.',
    category: 'pdf',
    route: '/tools/images-to-pdf',
    icon: 'photo_library',
    mode: 'local',
    keywords: ['jpg to pdf', 'png to pdf', 'scan', 'photos', 'convert', 'pdf'],
  },
  {
    slug: 'pdf-to-images',
    name: 'PDF to Images',
    shortDescription: 'Export every PDF page as a crisp PNG or JPG image.',
    description: 'Render PDF pages at high resolution inside your browser and download individual pages as PNG or JPG.',
    category: 'pdf',
    route: '/tools/pdf-to-images',
    icon: 'collections',
    mode: 'local',
    keywords: ['pdf to png', 'pdf to jpg', 'render', 'export', 'pages', 'image'],
  },

  // Image (3)
  {
    slug: 'background-remover',
    name: 'Background Remover',
    shortDescription: 'Cut out solid or uneven photo backgrounds with instant before/after preview.',
    description: 'Remove backgrounds locally using edge-aware flood fill and color tolerance controls, then export a transparent PNG or tinted backdrop.',
    category: 'image',
    route: '/tools/background-remover',
    icon: 'auto_fix_high',
    mode: 'local',
    keywords: ['bg', 'transparent', 'cutout', 'png', 'remove background', 'photo'],
    featured: true,
  },
  {
    slug: 'passport-photo',
    name: 'Passport Photo Maker',
    shortDescription: 'Crop ID photos with face guides and export a 300 DPI printable 4x6 sheet.',
    description: 'Frame your portrait to passport or visa dimensions (35x45 mm, 2x2 in, or custom), swap background color, and download a single photo or 4x6 print sheet.',
    category: 'image',
    route: '/tools/passport-photo',
    icon: 'badge',
    mode: 'local',
    keywords: ['id', 'visa', 'headshot', 'print', 'sheet', '35x45', '2x2', 'photo'],
  },
  {
    slug: 'image-to-url',
    name: 'Image to URL',
    shortDescription: 'Upload an image (up to 5 MB) to get a shareable link with expiry.',
    description: 'Sign in to host JPG, PNG, or WebP images securely and receive a clean URL with automatic expiration after 1, 7, or 30 days.',
    category: 'image',
    route: '/tools/image-to-url',
    icon: 'cloud_upload',
    mode: 'server',
    keywords: ['host', 'upload', 'link', 'share', 'cdn', 'image link'],
    requiresAuth: true,
  },

  // Text (3)
  {
    slug: 'word-counter',
    name: 'Word Counter',
    shortDescription: 'Live word, character, sentence counts, reading time, and quick casing.',
    description: 'Paste or type text to see real-time counts, paragraphs, reading time, speaking time, and one-click case conversion.',
    category: 'text',
    route: '/tools/word-counter',
    icon: 'notes',
    mode: 'local',
    keywords: ['characters', 'words', 'sentences', 'reading time', 'count', 'essay'],
    featured: true,
  },
  {
    slug: 'case-converter',
    name: 'Case Converter',
    shortDescription: 'Switch between UPPERCASE, lowercase, Title Case, Sentence case, and more.',
    description: 'Convert text formatting cleanly between uppercase, lowercase, title case, sentence case, camelCase, and kebab-case.',
    category: 'text',
    route: '/tools/case-converter',
    icon: 'text_fields',
    mode: 'local',
    keywords: ['uppercase', 'lowercase', 'title case', 'camelcase', 'kebab', 'snake'],
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    shortDescription: 'Beautify, minify, and validate JSON payloads with clear error locations.',
    description: 'Paste raw JSON to pretty-print with 2 or 4 spaces, minify for production, or spot exact syntax issues.',
    category: 'text',
    route: '/tools/json-formatter',
    icon: 'data_object',
    mode: 'local',
    keywords: ['beautify', 'pretty', 'minify', 'validate', 'parse', 'json', 'api'],
  },

  // Utilities (3)
  {
    slug: 'unit-converter',
    name: 'Unit Converter',
    shortDescription: 'Convert length, weight, temperature, and digital storage instantly.',
    description: 'Accurate everyday conversions across metric, imperial, Celsius/Fahrenheit/Kelvin, and bytes through terabytes.',
    category: 'utilities',
    route: '/tools/unit-converter',
    icon: 'straighten',
    mode: 'local',
    keywords: ['length', 'weight', 'temperature', 'celsius', 'fahrenheit', 'bytes', 'convert'],
  },
  {
    slug: 'password-generator',
    name: 'Password Generator',
    shortDescription: 'Generate cryptographically strong passwords with instant strength feedback.',
    description: 'Create random passwords using browser-secure randomness with custom length, character sets, and entropy strength scoring.',
    category: 'utilities',
    route: '/tools/password-generator',
    icon: 'password',
    mode: 'local',
    keywords: ['random', 'secure', 'secret', 'passphrase', 'strength', 'key'],
  },
  {
    slug: 'bmi-calculator',
    name: 'BMI Calculator',
    shortDescription: 'Calculate Body Mass Index using metric or imperial measurements.',
    description: 'Enter your height and weight in metric (cm/kg) or imperial (ft-in/lbs) to compute BMI and healthy weight range.',
    category: 'utilities',
    route: '/tools/bmi-calculator',
    icon: 'monitor_weight',
    mode: 'local',
    keywords: ['health', 'weight', 'height', 'index', 'metric', 'imperial', 'calculator'],
  },

  // AI (3)
  {
    slug: 'ai-summarizer',
    name: 'AI Summarizer',
    shortDescription: 'Distill long articles, notes, and emails into crisp summaries or bullet points.',
    description: 'Summarize up to 8,000 characters in short, medium, or bullet-point formats with optional high-thinking analysis.',
    category: 'ai',
    route: '/tools/ai-summarizer',
    icon: 'summarize',
    mode: 'ai',
    keywords: ['summary', 'tldr', 'bullets', 'condense', 'notes', 'ai'],
    featured: true,
  },
  {
    slug: 'ai-translator',
    name: 'AI Translator',
    shortDescription: 'Translate text clearly across major world languages with natural tone.',
    description: 'Translate passages accurately into Spanish, French, German, Hindi, Japanese, Arabic, Portuguese, Chinese, Korean, and more.',
    category: 'ai',
    route: '/tools/ai-translator',
    icon: 'translate',
    mode: 'ai',
    keywords: ['translate', 'language', 'spanish', 'french', 'hindi', 'japanese', 'ai'],
  },
  {
    slug: 'grammar-fix',
    name: 'Grammar Fix',
    shortDescription: 'Polish spelling, punctuation, clarity, and tone without losing your voice.',
    description: 'Proofread emails, essays, and drafts with selectable tone (neutral, professional, casual, concise) and change notes.',
    category: 'ai',
    route: '/tools/grammar-fix',
    icon: 'spellcheck',
    mode: 'ai',
    keywords: ['proofread', 'spelling', 'rewrite', 'polish', 'editor', 'english', 'ai'],
  },
];

export const TOOL_BY_SLUG = new Map(TOOLS.map((t) => [t.slug, t]));
export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function getToolsByCategory(slug: string): ToolMeta[] {
  return TOOLS.filter((t) => t.category === slug);
}

export function searchTools(query: string, enabledMap?: Record<string, boolean>): ToolMeta[] {
  const q = query.trim().toLowerCase();
  const base = enabledMap ? TOOLS.filter((t) => enabledMap[t.slug] !== false) : TOOLS;
  if (!q) return base;
  return base.filter((t) => {
    const haystack = [t.name, t.shortDescription, t.category, ...t.keywords].join(' ').toLowerCase();
    return q.split(/\s+/).every((part) => haystack.includes(part));
  });
}
