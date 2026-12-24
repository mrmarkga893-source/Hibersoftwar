export const CONTACT_EMAIL = 'tibe13d2144@gmail.com';
export const CONTACT_PHONE_DISPLAY = '0920 267 834';
export const CONTACT_PHONE_HREF = 'tel:+251920267834';

export const NAV_LINKS = [
  { href: '#whats-new', label: "What's New" },
  { href: '#finder', label: 'Work' },
  { href: '#services', label: 'Services' },
  { href: '#planner', label: 'Planner' },
  { href: '#hope', label: 'Industries' },
  { href: '#vision', label: 'Vision' },
  { href: '#team', label: 'Team' },
  { href: '#join', label: 'Careers' },
  { href: '#academy', label: 'Academy' },
  { href: '#contact', label: 'Contact' },
  { href: '#partners', label: 'Partners' },
];

export const HERO_STATS = [
  { value: '11', label: 'Systems built' },
  { value: '24/7', label: 'Support' },
  { value: '8', label: 'Services' },
];

export const VISION_TOP = [
  {
    tone: 'v1',
    icon: 'Eye',
    title: 'Our vision',
    text: 'An Ethiopia where every community, in cities and rural areas alike, can use technology and AI to learn, work and grow.',
  },
  {
    tone: 'v2',
    icon: 'Target',
    title: 'Our mission',
    text: 'To build practical, affordable software and AI solutions that automate manual work, and to teach people of all ages the skills to use and create them.',
  },
];

export const VISION_PILLARS = [
  {
    tone: 'v1',
    icon: 'Users',
    title: 'Reach every community',
    text: 'Design for local needs, simple enough for first-time users, and bring training to learners across the country.',
  },
  {
    tone: 'v2',
    icon: 'Bot',
    title: 'Put AI to useful work',
    text: 'Use AI to answer questions, support decisions and serve customers, with care for privacy and human oversight.',
  },
  {
    tone: 'v3',
    icon: 'GraduationCap',
    title: 'Grow local talent',
    text: 'Turn learners into builders through courses, internships and real projects.',
  },
];

export const AUTOMATION_ROWS = [
  { before: 'Paper records', after: 'Searchable database' },
  { before: 'Queuing to pay', after: 'Mobile payments' },
  { before: 'Hand-written reports', after: 'Live dashboards' },
  { before: 'Repeated questions', after: 'AI assistant' },
];

export interface PlannerTopic {
  name: string;
  icon: string;
  pattern: string;
  project: string;
}

export const PLANNER_TOPICS: PlannerTopic[] = [
  {
    name: 'Digital menu & QR ordering',
    icon: 'QrCode',
    pattern: 'menu|qr|restaurant|cafe|coffee|food|order|table|kitchen',
    project: 'Digital Menu & QR Ordering',
  },
  {
    name: 'Restaurant & hotel systems',
    icon: 'UtensilsCrossed',
    pattern: 'restaurant|hotel|room|booking|reservation|guest|reception|housekeep',
    project: 'Restaurant Management System',
  },
  {
    name: 'ERP & customization',
    icon: 'Layers',
    pattern: 'erp|account|finance|hr|payroll|purchase|inventory|stock|warehouse',
    project: 'Full ERP System & Customization',
  },
  {
    name: 'Cargo & logistics',
    icon: 'Truck',
    pattern: 'cargo|logistic|delivery|shipment|fleet|track|freight|dispatch|driver',
    project: 'Cargo Management System',
  },
  {
    name: 'E-commerce & websites',
    icon: 'Globe',
    pattern: 'shop|store|ecommerce|e-commerce|website|site|online|catalog',
    project: 'E-commerce Store',
  },
  {
    name: 'Schedule & chat apps',
    icon: 'CalendarDays',
    pattern: 'schedule|appointment|shift|calendar|chat|message|team|staff',
    project: 'Schedule Management System',
  },
];

export interface BuildLayer {
  label: string;
  desc: string;
}

export interface Build {
  name: string;
  tag: string;
  color: string;
  thickness: number;
  layers: BuildLayer[];
}

export const BUILDS: Build[] = [
  {
    name: 'Digital Menu & QR Ordering',
    tag: 'Restaurant',
    color: '#b7f000',
    thickness: 110,
    layers: [
      { label: 'QR table menu', desc: 'Guests scan a code at the table and open the menu.' },
      { label: 'Order screen', desc: 'Guests pick items, add notes and send the order.' },
      { label: 'Kitchen display', desc: 'Orders appear for the kitchen as they arrive.' },
      { label: 'Realtime order API', desc: 'Sends each order from the table to the kitchen.' },
    ],
  },
  {
    name: 'Full ERP System',
    tag: 'ERP',
    color: '#14d4f4',
    thickness: 135,
    layers: [
      { label: 'Finance & accounting', desc: 'Tracks payments, expenses and daily reports.' },
      { label: 'Inventory & stock', desc: 'Shows stock levels and low-stock alerts.' },
      { label: 'HR & payroll', desc: 'Manages staff records, leave and salaries.' },
      { label: 'Reports dashboard', desc: 'Gives managers one clear view of the business.' },
    ],
  },
  {
    name: 'Cargo & Logistics System',
    tag: 'Logistics',
    color: '#a78bfa',
    thickness: 90,
    layers: [
      { label: 'Shipment tracking', desc: 'Every cargo item gets a tracking number.' },
      { label: 'Dispatch board', desc: 'Assigns loads, drivers and vehicles.' },
      { label: 'Driver mobile app', desc: 'Drivers update status and share location.' },
      { label: 'Live route map', desc: 'Customers and staff see where a load is.' },
    ],
  },
  {
    name: 'Chat App',
    tag: 'Messaging',
    color: '#ffb020',
    thickness: 70,
    layers: [
      { label: 'Web & mobile client', desc: 'A clean inbox for customers and staff.' },
      { label: 'Realtime server', desc: 'Delivers messages the moment they are sent.' },
      { label: 'Message history store', desc: 'Keeps conversations safe and searchable.' },
      { label: 'Push notifications', desc: 'Alerts users when a new message arrives.' },
    ],
  },
];

export interface Project {
  id: string;
  category: string;
  title: string;
  description: string;
  stack: string[];
  client: string;
  icon: string;
  thumb: string;
  year: string;
}

export const PROJECT_CATEGORIES = [
  'All',
  'Restaurant & Hotel',
  'ERP & Inventory',
  'Cargo & Logistics',
  'E-commerce & Web',
  'Team Tools',
];

export const PROJECT_TECHS = [
  'Next.js',
  'React',
  'Node.js',
  'NestJS',
  'PostgreSQL',
  'REST API',
  'QR Code',
  'TypeScript',
];

export const PROJECTS: Project[] = [
  {
    id: 'digital-menu-qr',
    category: 'Restaurant & Hotel',
    title: 'Digital Menu & QR Ordering',
    description:
      'Scan a QR code at the table, browse a photo menu and send the order straight to the kitchen.',
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'QR Code'],
    client: 'Restaurants & cafés',
    icon: 'QrCode',
    thumb: 'g0',
    year: '2026',
  },
  {
    id: 'restaurant-system',
    category: 'Restaurant & Hotel',
    title: 'Restaurant Management System',
    description:
      'Tables, kitchen orders, recipes, stock and daily sales reports in one place.',
    stack: [
      'Next.js',
      'Node.js',
      'Express',
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'REST API',
    ],
    client: 'Restaurants',
    icon: 'UtensilsCrossed',
    thumb: 'g1',
    year: '2026',
  },
  {
    id: 'hotel-system',
    category: 'Restaurant & Hotel',
    title: 'Hotel Management System',
    description:
      'Room bookings, check-in and check-out, housekeeping, billing and guest history.',
    stack: ['Next.js', 'NestJS', 'PostgreSQL'],
    client: 'Hotels & guest houses',
    icon: 'Hotel',
    thumb: 'g2',
    year: '2026',
  },
  {
    id: 'erp-system',
    category: 'ERP & Inventory',
    title: 'Full ERP System & Customization',
    description:
      'Finance, purchasing, stock, HR and reports in one ERP that is shaped around your workflow.',
    stack: [
      'Next.js',
      'Node.js',
      'Express',
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'REST API',
    ],
    client: 'Growing businesses',
    icon: 'Layers',
    thumb: 'g3',
    year: '2026',
  },
  {
    id: 'inventory-system',
    category: 'ERP & Inventory',
    title: 'Inventory Management System',
    description:
      'Track stock in and out, suppliers, purchase orders and low-stock alerts.',
    stack: ['Next.js', 'Node.js', 'PostgreSQL'],
    client: 'Shops & warehouses',
    icon: 'Package',
    thumb: 'g0',
    year: '2025',
  },
  {
    id: 'warehouse-inventory',
    category: 'ERP & Inventory',
    title: 'Multi-Warehouse & Wholesale Inventory',
    description:
      'Manage multiple branches, stock transfers, batch numbers and supplier ledgers in real time.',
    stack: [
      'Next.js',
      'Node.js',
      'Express',
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'REST API',
    ],
    client: 'Distributors & wholesalers',
    icon: 'Layers',
    thumb: 'g1',
    year: '2026',
  },
  {
    id: 'retail-pharmacy-inventory',
    category: 'ERP & Inventory',
    title: 'Retail & Pharmacy Stock System',
    description:
      'Fast barcode lookup, expiry-date tracking, daily POS sales and automatic reorder alerts.',
    stack: ['Next.js', 'React', 'PostgreSQL', 'TypeScript'],
    client: 'Pharmacies & supermarkets',
    icon: 'Pill',
    thumb: 'g2',
    year: '2026',
  },
  {
    id: 'cargo-system',
    category: 'Cargo & Logistics',
    title: 'Cargo Management System',
    description:
      'Register cargo, print receipts, track shipments and manage pickup and delivery.',
    stack: ['Next.js', 'NestJS', 'PostgreSQL'],
    client: 'Cargo offices',
    icon: 'Truck',
    thumb: 'g1',
    year: '2025',
  },
  {
    id: 'logistics-system',
    category: 'Cargo & Logistics',
    title: 'Logistics Management System',
    description:
      'Fleet, drivers, dispatch, delivery routes and live delivery status.',
    stack: ['Next.js', 'Node.js', 'PostgreSQL', 'REST API'],
    client: 'Logistics firms',
    icon: 'MapPinned',
    thumb: 'g2',
    year: '2026',
  },
  {
    id: 'ecommerce-store',
    category: 'E-commerce & Web',
    title: 'E-commerce Store',
    description:
      'A fast online shop with product catalog, cart, orders and online payment.',
    stack: [
      'Next.js',
      'React',
      'Node.js',
      'Express',
      'TypeScript',
      'Tailwind CSS',
      'PostgreSQL',
      'Payment Gateway',
      'REST API',
    ],
    client: 'Shops & brands',
    icon: 'ShoppingCart',
    thumb: 'g3',
    year: '2026',
  },
  {
    id: 'business-website',
    category: 'E-commerce & Web',
    title: 'Business Website Development',
    description:
      'Modern, fast and responsive websites that present your brand and bring in customers.',
    stack: ['Next.js', 'React', 'TypeScript'],
    client: 'Small businesses',
    icon: 'Globe',
    thumb: 'g0',
    year: '2026',
  },
  {
    id: 'schedule-system',
    category: 'Team Tools',
    title: 'Schedule Management System',
    description:
      'Plan shifts, appointments and bookings, with reminders for staff and customers.',
    stack: ['Next.js', 'NestJS', 'PostgreSQL'],
    client: 'Clinics, salons & schools',
    icon: 'CalendarDays',
    thumb: 'g1',
    year: '2025',
  },
  {
    id: 'chat-app',
    category: 'Team Tools',
    title: 'Chat App',
    description:
      'Realtime chat for teams and customers, with groups, message history and notifications.',
    stack: ['Next.js', 'Node.js', 'PostgreSQL', 'REST API'],
    client: 'Teams & support desks',
    icon: 'MessageCircle',
    thumb: 'g2',
    year: '2026',
  },
];

export const SERVICES = [
  {
    icon: 'QrCode',
    title: 'Digital Menu & QR Ordering',
    text: 'A photo menu on a QR code. Guests scan, browse and order from the table, and orders reach the kitchen at once.',
  },
  {
    icon: 'UtensilsCrossed',
    title: 'Restaurant & Hotel Systems',
    text: 'Tables, kitchen orders, rooms, bookings, check-in and billing built for daily hospitality work.',
  },
  {
    icon: 'Layers',
    title: 'Full ERP & Customization',
    text: 'Finance, stock, purchasing, HR and reports in one system, customised to fit your workflow.',
  },
  {
    icon: 'Truck',
    title: 'Cargo & Logistics Systems',
    text: 'Cargo registration, fleet dispatch, driver updates and live delivery tracking from pickup to drop-off.',
  },
  {
    icon: 'Globe',
    title: 'E-commerce & Websites',
    text: 'Online stores and modern business websites that are fast, responsive and ready to take orders.',
  },
  {
    icon: 'Package',
    title: 'Inventory Management',
    text: 'Stock in and out, suppliers, purchase orders and low-stock alerts to keep your shelves full.',
  },
  {
    icon: 'CalendarDays',
    title: 'Schedule Management',
    text: 'Shifts, appointments, bookings and reminders for teams, clinics, salons and schools.',
  },
  {
    icon: 'MessageCircle',
    title: 'Chat Apps & AI Assistant',
    text: 'Realtime chat for customers and staff, with an AI assistant that answers common questions 24/7.',
    ai: true,
  },
];

export interface DevelopedSolution {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  image?: string;
  demoUrl?: string;
  highlights: string[];
  stack: string[];
  categoryFilter: string;
}

export const DEVELOPED_SOLUTIONS: DevelopedSolution[] = [
  {
    id: 'inventory-systems',
    badge: 'Multiple Variants',
    title: 'Different Inventory Systems',
    subtitle:
      'Tailored stock control built for retail shops, multi-branch warehouses, pharmacies and restaurants.',
    icon: 'Package',
    accent: '#2f5bff',
    highlights: [
      'Retail & Supermarket POS Inventory with barcode & daily sales sync',
      'Multi-Warehouse Stock Transfers, batch tracking & supplier orders',
      'Pharmacy & Food Expiry Alerts with automated low-stock thresholds',
      'ERP-Connected Purchasing, valuation reports & audit history',
    ],
    stack: [
      'Next.js',
      'Node.js',
      'Express',
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'REST API',
    ],
    categoryFilter: 'ERP & Inventory',
  },
  {
    id: 'cargo-management',
    badge: 'End-to-End Logistics',
    title: 'Cargo Management System',
    subtitle:
      'Complete shipment lifecycle from cargo registration and waybill printing to live delivery tracking.',
    icon: 'Truck',
    accent: '#078930',
    highlights: [
      'Instant Cargo Registration with printable receipts & tracking codes',
      'Dispatch Board for assigning vehicles, drivers and route schedules',
      'Real-Time Shipment Status from warehouse intake to customer pickup',
      'Branch-to-Branch Manifests, freight billing & delivery confirmation',
    ],
    stack: [
      'Next.js',
      'Node.js',
      'Express',
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'WebSockets',
      'Docker',
    ],
    categoryFilter: 'Cargo & Logistics',
  },
  {
    id: 'ecommerce-app',
    badge: 'Online Commerce',
    title: 'E-commerce Application',
    subtitle:
      'High-converting online storefronts with smart catalogs, cart checkout and local payment integration.',
    icon: 'ShoppingCart',
    accent: '#0d9488',
    highlights: [
      'Responsive Product Catalog with categories, search & item variants',
      'Smooth Shopping Cart, promo codes & streamlined guest/member checkout',
      'Online & Mobile Payment Gateway integration with order receipts',
      'Merchant Admin Dashboard for inventory, orders & delivery status',
    ],
    stack: [
      'Next.js',
      'React',
      'Node.js',
      'Express',
      'TypeScript',
      'Tailwind CSS',
      'PostgreSQL',
      'Payment Gateway',
      'REST API',
    ],
    categoryFilter: 'E-commerce & Web',
  },
  {
    id: 'web-development',
    badge: 'Custom Web Platforms',
    title: 'Web Development',
    subtitle:
      'Fast, modern and SEO-ready business websites and custom web portals engineered for growth.',
    icon: 'Globe',
    accent: '#7c3aed',
    highlights: [
      'Modern Corporate & Brand Websites designed for mobile and desktop',
      'Custom Client & Admin Portals with role-based access control',
      'High-Speed Architecture with clean UI/UX and accessibility',
      'API, CRM & Payment Integrations tailored to your workflow',
    ],
    stack: [
      'Next.js',
      'React',
      'Node.js',
      'Express',
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'Docker',
      'GraphQL & REST',
    ],
    categoryFilter: 'E-commerce & Web',
  },
];

export interface JobListing {
  id: string;
  title: string;
  department: string;
  type: string;
  location: string;
  description: string;
}

export const DEFAULT_JOBS: JobListing[] = [
  {
    id: 'j1',
    title: 'Full-Stack Next.js & NestJS Developer',
    department: 'Software development',
    type: 'Full-time',
    location: 'Addis Ababa / Hybrid',
    description:
      'Build production inventory, cargo, e-commerce and ERP web applications with TypeScript, React, Next.js and PostgreSQL.',
  },
  {
    id: 'j2',
    title: 'UI/UX & Frontend Engineering Intern',
    department: 'Design',
    type: 'Internship',
    location: 'Addis Ababa',
    description:
      'Work alongside our co-founders to design clean, responsive interfaces for Ethiopian businesses and startups.',
  },
];

export interface NewsPost {
  id: string;
  title: string;
  category: string;
  summary: string;
  image?: string;
  linkUrl?: string;
  date: string;
}

export const WHATS_NEW_DEFAULT: NewsPost[] = [
  {
    id: 'nw1',
    title: 'Partner Portal & Live Chat Launched',
    category: 'New Release',
    summary:
      'Partners can now sign up, submit proposals with PDFs & images, track approval milestones, and chat live with our engineering team.',
    linkUrl: '/partner',
    date: '24 Dec 2026',
  },
  {
    id: 'nw2',
    title: 'Multi-Warehouse & Pharmacy Inventory Suite',
    category: 'Product Update',
    summary:
      'Released new inventory variants supporting barcode POS sync, expiry-date alerts, and branch-to-branch stock transfers.',
    linkUrl: '#developed',
    date: '20 Dec 2026',
  },
];

export interface StrategicPartner {
  name: string;
  category: string;
  description: string;
  icon: string;
  highlights: string[];
}

export const STRATEGIC_PARTNERS: StrategicPartner[] = [
  {
    name: 'Cloud & Infrastructure Partners',
    category: 'Technology',
    description:
      'Reliable hosting, managed databases and high-availability deployment for mission-critical business systems.',
    icon: 'Database',
    highlights: ['99.9% uptime architecture', 'Automated backups & security'],
  },
  {
    name: 'Payment & Fintech Integrators',
    category: 'Payments',
    description:
      'Seamless mobile money, bank transfer and online checkout integrations for e-commerce and billing.',
    icon: 'CreditCard',
    highlights: ['Instant payment verification', 'Automated invoice receipts'],
  },
  {
    name: 'Logistics & Cargo Networks',
    category: 'Supply Chain',
    description:
      'Regional freight offices and fleet operators using our cargo tracking and dispatch workflows.',
    icon: 'Truck',
    highlights: ['Waybill & manifest sync', 'Live pickup notifications'],
  },
  {
    name: 'Retail & Hospitality Alliances',
    category: 'Commerce',
    description:
      'Shops, supermarkets, cafés and hotels adopting our inventory, POS and QR ordering platforms.',
    icon: 'Store',
    highlights: ['Multi-branch stock control', 'Digital menu & table ordering'],
  },
];

export interface Partner {
  name: string;
  desc: string;
  icon: string;
}

export const PARTNER_ROWS: Partner[][] = [
  [
    { name: 'Restaurants & cafés', desc: 'Digital menu and QR ordering', icon: 'UtensilsCrossed' },
    { name: 'Hotels & guest houses', desc: 'Bookings, rooms and billing', icon: 'Hotel' },
    { name: 'Cargo & logistics', desc: 'Tracking and dispatch', icon: 'Truck' },
  ],
  [
    { name: 'Shops & e-commerce', desc: 'Online stores and stock', icon: 'Store' },
    { name: 'Offices & teams', desc: 'ERP, scheduling and chat', icon: 'Building2' },
    { name: 'Schools & clinics', desc: 'Scheduling and records', icon: 'School' },
  ],
];

export const HOPE_CARDS = [
  {
    icon: 'Landmark',
    title: 'Banks',
    text: 'Commercial Bank of Ethiopia, Awash Bank, Dashen Bank, Bank of Abyssinia, Bunna Bank',
  },
  {
    icon: 'ShieldCheck',
    title: 'Insurance',
    text: 'Ethiopian Insurance Corporation, Nile Insurance, Nyala Insurance, Awash Insurance, United Insurance',
  },
  {
    icon: 'Pill',
    title: 'Pharmacy and health supply',
    text: 'Kenema Pharmacy, Ethiopian Pharmaceutical Supply Service',
  },
  {
    icon: 'HandHeart',
    title: 'NGOs and charities',
    text: 'Ethiopian Red Cross Society, World Vision Ethiopia, Save the Children, Mekedonia',
  },
  {
    icon: 'School',
    title: 'Schools and universities',
    text: 'Addis Ababa University, Nazareth School, School of Tomorrow',
  },
  {
    icon: 'Store',
    title: 'Shops',
    text: 'Shoa Supermarket, Queen’s Supermarket',
  },
];

export const STATS = [
  { value: '11', label: 'Systems built' },
  { value: '6', label: 'Industries served' },
  { value: '8', label: 'Services' },
  { value: '24/7', label: 'Support coverage' },
];

export interface TeamMember {
  name: string;
  founder: string;
  role: string;
  skills: string[];
  text: string;
  initials?: string;
  image?: string;
}

export const TEAM: TeamMember[] = [
  {
    name: 'Tibebu Tefer',
    founder: 'Co-Founder',
    role: 'Co-Founder & Lead Software Engineer',
    skills: ['Full-stack development', 'Software engineering', 'Team training'],
    text: "Co-leads Hibret's vision and client relationships, builds software end to end, and trains teams so they can run what we deliver.",
    image: '/team/tibebu-tefer.jpg',
  },
  {
    name: 'Mequannt Gashew',
    founder: 'Co-Founder',
    role: 'Co-Founder & Full-Stack Developer',
    skills: ['Front end', 'Back end', 'UI design'],
    text: 'Co-leads engineering and product design across our applications, keeping every system fast, intuitive and reliable on phone and desktop.',
    initials: 'MG',
  },
];

export const PROCESS_STEPS = [
  { title: 'Discover', text: 'We learn your goals, users and current systems.' },
  { title: 'Design', text: 'We plan the architecture, database and user experience.' },
  { title: 'Build', text: 'We develop in short cycles and share progress often.' },
  { title: 'Launch', text: 'We test, deploy and train your team.' },
  { title: 'Support', text: 'We monitor, maintain and keep improving.' },
];

export interface Course {
  name: string;
  level: string;
  icon: string;
  modules: string[];
}

export const COURSE_LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const COURSES: Course[] = [
  {
    name: 'Basic software engineering',
    level: 'Beginner',
    icon: 'CodeXml',
    modules: [
      'How programs work',
      'Writing clean code',
      'Version control with Git',
      'A small web app',
    ],
  },
  {
    name: 'Database design',
    level: 'Beginner',
    icon: 'Database',
    modules: [
      'Tables and relationships',
      'SQL queries',
      'Normalisation',
      'Design a real database',
    ],
  },
  {
    name: 'Payment gateway integration',
    level: 'Intermediate',
    icon: 'CreditCard',
    modules: [
      'Payment flows',
      'APIs and callbacks',
      'Security basics',
      'Test a sandbox payment',
    ],
  },
  {
    name: 'AI-powered system development',
    level: 'Advanced',
    icon: 'BrainCircuit',
    modules: [
      'Planning AI features',
      'Working with AI models',
      'Data and safety',
      'Build an assistant',
    ],
  },
  {
    name: 'AI integration short course',
    level: 'Intermediate',
    icon: 'Bot',
    modules: [
      'Prompt writing',
      'Calling an AI API',
      'Adding chat to an app',
      'Cost and privacy',
    ],
  },
  {
    name: 'API management with WSO2',
    level: 'Advanced',
    icon: 'Workflow',
    modules: [
      'API design',
      'WSO2 API Manager',
      'Identity and security',
      'Micro Integrator basics',
    ],
  },
];

export type FormFieldType = 'text' | 'email' | 'tel' | 'url' | 'textarea' | 'select';

export interface FormField {
  key: string;
  label: string;
  type: FormFieldType;
  required?: boolean;
  options?: string[];
  full?: boolean;
}

export interface JoinTab {
  id: 'contact' | 'career' | 'learning';
  label: string;
  icon: string;
  intro: string;
  fields: FormField[];
}

export const JOIN_TABS: JoinTab[] = [
  {
    id: 'contact',
    label: 'Contact us',
    icon: 'Mail',
    intro: 'We would love to hear about your project or question.',
    fields: [
      { key: 'name', label: 'Your name', type: 'text', required: true },
      { key: 'email', label: 'Your email', type: 'email', required: true },
      { key: 'subject', label: 'Subject', type: 'text' },
      { key: 'phone', label: 'Phone', type: 'tel' },
      { key: 'message', label: 'Message', type: 'textarea', required: true, full: true },
    ],
  },
  {
    id: 'career',
    label: 'Join our team',
    icon: 'Briefcase',
    intro:
      'Tell us your skills and interests. Attach your CV to the email before you send it.',
    fields: [
      { key: 'name', label: 'Full name', type: 'text', required: true },
      { key: 'email', label: 'Your email', type: 'email', required: true },
      { key: 'phone', label: 'Phone', type: 'tel', required: true },
      {
        key: 'interest',
        label: 'Area of interest',
        type: 'select',
        required: true,
        options: [
          'Software development',
          'Restaurant & hotel systems',
          'ERP & customization',
          'Cargo & logistics',
          'E-commerce & websites',
          'Design',
          'Training',
        ],
      },
      { key: 'portfolio', label: 'Link to CV or portfolio', type: 'url' },
      {
        key: 'message',
        label: 'Why do you want to join us?',
        type: 'textarea',
        required: true,
        full: true,
      },
    ],
  },
  {
    id: 'learning',
    label: 'Learn with us',
    icon: 'GraduationCap',
    intro:
      'Basic technology lessons and internships for children, young people and adults across Ethiopia, with skills that help in school and work. For anyone under 18, a parent or guardian must fill in this form with their own contact details.',
    fields: [
      {
        key: 'name',
        label: 'Your name (parent or guardian if under 18)',
        type: 'text',
        required: true,
      },
      { key: 'email', label: 'Your email', type: 'email', required: true },
      { key: 'phone', label: 'Phone', type: 'tel', required: true },
      { key: 'city', label: 'City or town', type: 'text', required: true },
      {
        key: 'ageGroup',
        label: 'Learner age group',
        type: 'select',
        required: true,
        options: [
          'Child (under 13)',
          'Teenager (13 to 17)',
          'Young adult (18 to 25)',
          'Adult (26 and over)',
        ],
      },
      {
        key: 'programme',
        label: 'Programme',
        type: 'select',
        required: true,
        options: [
          'Basic computer skills',
          'Internet and online safety',
          'Office tools for work',
          'Introduction to coding',
          'Using AI tools',
          'Basic software engineering',
          'Database design',
          'Payment gateway integration',
          'AI-powered system development',
          'AI integration short course',
          'API management with WSO2',
          'Internship (18 and over)',
        ],
      },
      {
        key: 'message',
        label: 'What would you like to learn?',
        type: 'textarea',
        full: true,
      },
    ],
  },
];

export const SOCIAL_LINKS = [
  { name: 'YouTube', icon: 'Youtube', url: '' },
  { name: 'Facebook', icon: 'Facebook', url: '' },
  { name: 'Telegram', icon: 'Send', url: '' },
];
