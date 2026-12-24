import type {
  Customer,
  DevelopedItem,
  Feature,
  Invoice,
  JobItem,
  LogEntry,
  MediaItem,
  NavLinkItem,
  NewsItem,
  PartnerItem,
  PersonalNote,
  Pipeline,
  PipelineKind,
  PortalData,
  Project,
  TeamMember,
  TextBlock,
} from './portal.types';

function pipeline(
  title: string,
  statuses: string[],
  fields: string[],
  rows: [string, string, string, string, ...string[]][],
): Pipeline {
  return {
    title,
    statuses,
    fields,
    entries: rows.map((row, index) => ({
      id: index + 1,
      name: row[0],
      status: row[1],
      date: row[2],
      owner: row[3],
      fields: Object.fromEntries(
        fields.map((field, fieldIndex) => [field, row[4 + fieldIndex] ?? '']),
      ),
      notes: [],
    })),
  };
}

export function createSeedData(): PortalData {
  const team: TeamMember[] = [
    {
      id: 't1',
      name: 'Tibebu Tefer',
      title: 'Co-Founder & Lead Software Engineer',
      role: 'Co-Founder',
      email: 'tibebu@hibretcore.demo',
      phone: '+251 920 267 834',
      department: 'Engineering & Strategy',
      bio: "Co-leads Hibret's vision and client relationships, builds software end to end, and trains teams so they can run what we deliver.",
      photo: '/team/tibebu-tefer.jpg',
      website: true,
    },
    {
      id: 't2',
      name: 'Mequannt Gashew',
      title: 'Co-Founder & Full-Stack Developer',
      role: 'Co-Founder',
      email: 'mequannt@hibretcore.demo',
      phone: '+251 900 000 000',
      department: 'Full-Stack & Product Design',
      bio: 'Co-leads engineering and product design across our applications, keeping every system fast, intuitive and reliable on phone and desktop.',
      website: true,
    },
  ];

  const pipelines: Record<PipelineKind, Pipeline> = {
    stu: pipeline(
      'Students and interns',
      ['New', 'Contacted', 'Enrolled', 'Completed'],
      ['Type', 'Programme', 'City', 'Age group'],
      [
        ['Selam Tadesse', 'New', '12 Dec', '', 'Student', 'Basic computer skills', 'Addis Ababa', 'Teenager (parent registered)'],
        ['Dawit Haile', 'Contacted', '10 Dec', 'Mequannt Gashew', 'Intern', 'Internship', 'Bahir Dar', 'Young adult'],
        ['Hanna Bekele', 'Enrolled', '03 Dec', 'Mequannt Gashew', 'Student', 'Introduction to coding', 'Addis Ababa', 'Young adult'],
        ['Yonas Girma', 'New', '11 Dec', '', 'Student', 'Database design', 'Adama', 'Adult'],
        ['Meron Alemu', 'Completed', '20 Nov', 'Mequannt Gashew', 'Student', 'Using AI tools', 'Addis Ababa', 'Adult'],
        ['Biniam Kebede', 'Enrolled', '05 Dec', 'Mequannt Gashew', 'Intern', 'Internship', 'Addis Ababa', 'Young adult'],
      ],
    ),
    app: pipeline(
      'Join applications',
      ['New', 'Interview', 'Hired', 'Declined'],
      ['Area of interest', 'CV or portfolio'],
      [
        ['Rahel Mulugeta', 'New', '12 Dec', '', 'Software development', 'portfolio.example/rahel'],
        ['Elias Worku', 'Interview', '08 Dec', 'Tibebu Tefer', 'Database', 'github.example/elias'],
        ['Tigist Negash', 'New', '09 Dec', '', 'Design', 'behance.example/tigist'],
        ['Samuel Teka', 'Declined', '28 Nov', 'Mequannt Gashew', 'IT support', 'Not provided'],
      ],
    ),
    req: pipeline(
      'Organisation requests',
      ['New', 'Meeting set', 'Proposal sent', 'Won', 'Lost'],
      ['Type', 'Need', 'Contact', 'Budget'],
      [
        ['Blue Nile Insurance', 'Meeting set', '11 Dec', 'Tibebu Tefer', 'Develop a system', 'Claims tracking app', 'Contact: W. Assefa', 'Budget: to discuss'],
        ['Lalibela Pharmacy Group', 'New', '12 Dec', '', 'Develop a system', 'Stock and expiry alerts', 'Contact: S. Kidane', 'Budget: to discuss'],
        ['Hope Bridge NGO', 'Proposal sent', '04 Dec', 'Tibebu Tefer', 'Train our team', 'AI tools for 15 staff', 'Contact: M. Lemma', 'Budget: set'],
        ['Selam Primary School', 'New', '10 Dec', '', 'Train our team', 'Basic computer skills', 'Contact: A. Desta', 'Budget: small'],
        ['Tana Shop Chain', 'Won', '25 Nov', 'Mequannt Gashew', 'Develop a system', 'Online store and delivery', 'Contact: F. Bekele', 'Budget: set'],
      ],
    ),
  };

  const log: LogEntry[] = [
    { kind: 'stu', text: 'Selam Tadesse registered for Basic computer skills', at: '12 Dec' },
    { kind: 'req', text: 'Lalibela Pharmacy Group asked for a stock system', at: '12 Dec' },
    { kind: 'app', text: 'Rahel Mulugeta applied in Software development', at: '12 Dec' },
    { kind: 'site', text: 'Hero headline published', at: '10 Dec' },
    { kind: 'pay', text: 'INV-102 paid by Tana Shop Chain', at: '30 Nov' },
    { kind: 'prj', text: 'Online store moved to Testing', at: '05 Dec' },
  ];

  const texts: TextBlock[] = [
    {
      id: 'x5',
      section: 'header',
      title: 'Brand name',
      value: 'Hibret',
      published: 'Published 10 Dec',
    },
    {
      id: 'x6',
      section: 'header',
      title: 'Brand tagline',
      value: 'Software Solutions',
      published: 'Published 10 Dec',
    },
    {
      id: 'x7',
      section: 'header',
      title: 'Header CTA button',
      value: 'Start a project',
      published: 'Published 10 Dec',
    },
    {
      id: 'x8',
      section: 'hero',
      title: 'Hero status pill',
      value: 'Accepting new projects',
      published: 'Published 10 Dec',
    },
    {
      id: 'x1',
      section: 'hero',
      title: 'Hero headline',
      value: 'We build the software that runs your business.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x2',
      section: 'hero',
      title: 'Hero intro',
      value: 'Custom software, database systems and secure payment integrations, and training so your team can run them.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x3',
      section: 'hero',
      title: 'Announcement banner',
      value: 'Course registration for the next class is open.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x9',
      section: 'developed',
      title: 'Developed section heading',
      value: 'What we have developed',
      published: 'Published 10 Dec',
    },
    {
      id: 'x10',
      section: 'developed',
      title: 'Developed section body',
      value: 'Production-ready software built for real operations — from multi-variant inventory systems and cargo tracking to e-commerce applications and custom web development.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x11',
      section: 'services',
      title: 'Services section heading',
      value: 'What we build and support',
      published: 'Published 10 Dec',
    },
    {
      id: 'x12',
      section: 'services',
      title: 'Services section body',
      value: 'From custom business systems to practical training, everything is built to fit your team.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x13',
      section: 'vision',
      title: 'Vision section heading',
      value: 'Why we build',
      published: 'Published 10 Dec',
    },
    {
      id: 'x14',
      section: 'vision',
      title: 'Vision section body',
      value: 'Technology should work for everyone in Ethiopia — not only large companies in big cities.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x15',
      section: 'partners',
      title: 'Partners section heading',
      value: 'Our partners & organisations we build with',
      published: 'Published 10 Dec',
    },
    {
      id: 'x16',
      section: 'partners',
      title: 'Partners section body',
      value: 'We collaborate with technology providers, payment gateways, cargo networks and growing businesses to deliver reliable, integrated software across Ethiopia.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x17',
      section: 'partners',
      title: 'Partners CTA button',
      value: 'Become a partner',
      published: 'Published 10 Dec',
    },
    {
      id: 'x4',
      section: 'contact',
      title: 'Contact phone',
      value: '0920 267 834',
      published: 'Published 10 Dec',
    },
    {
      id: 'x18',
      section: 'contact',
      title: 'Contact email',
      value: 'tibe13d2144@gmail.com',
      published: 'Published 10 Dec',
    },
    {
      id: 'x19',
      section: 'footer',
      title: 'Footer tagline',
      value: 'Practical software, AI solutions and technology training built in Ethiopia.',
      published: 'Published 10 Dec',
    },
  ];

  const navLinks: NavLinkItem[] = [
    { id: 'n10', href: '#whats-new', label: "What's New", website: true },
    { id: 'n1', href: '#finder', label: 'Work', website: true },
    { id: 'n2', href: '#services', label: 'Services', website: true },
    { id: 'n3', href: '#planner', label: 'Planner', website: true },
    { id: 'n4', href: '#hope', label: 'Industries', website: true },
    { id: 'n5', href: '#vision', label: 'Vision', website: true },
    { id: 'n6', href: '#team', label: 'Team', website: true },
    { id: 'n7', href: '#join', label: 'Careers', website: true },
    { id: 'n8', href: '#academy', label: 'Academy', website: true },
    { id: 'n9', href: '#contact', label: 'Contact', website: true },
    { id: 'n11', href: '#partners', label: 'Partners', website: true },
  ];

  const whatsNew: NewsItem[] = [
    {
      id: 'nw1',
      title: 'Partner Portal & Live Chat Launched',
      category: 'New Release',
      summary:
        'Partners can now sign up, submit proposals with PDFs & images, track approval milestones, and chat live with our engineering team.',
      date: '24 Dec 2026',
      website: true,
    },
    {
      id: 'nw2',
      title: 'Multi-Warehouse & Pharmacy Inventory Suite',
      category: 'Product Update',
      summary:
        'Released new inventory variants supporting barcode POS sync, expiry-date alerts, and branch-to-branch stock transfers.',
      date: '20 Dec 2026',
      website: true,
    },
  ];

  const developed: DevelopedItem[] = [
    {
      id: 'd1',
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
      website: true,
    },
    {
      id: 'd2',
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
      website: true,
    },
    {
      id: 'd3',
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
      website: true,
    },
    {
      id: 'd4',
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
      website: true,
    },
  ];

  const partners: PartnerItem[] = [
    {
      id: 'p1',
      name: 'Cloud & Infrastructure Partners',
      category: 'Technology',
      description:
        'Reliable hosting, managed databases and high-availability deployment for mission-critical business systems.',
      icon: 'Database',
      highlights: ['99.9% uptime architecture', 'Automated backups & security'],
      website: true,
    },
    {
      id: 'p2',
      name: 'Payment & Fintech Integrators',
      category: 'Payments',
      description:
        'Seamless mobile money, bank transfer and online checkout integrations for e-commerce and billing.',
      icon: 'CreditCard',
      highlights: ['Instant payment verification', 'Automated invoice receipts'],
      website: true,
    },
    {
      id: 'p3',
      name: 'Logistics & Cargo Networks',
      category: 'Supply Chain',
      description:
        'Regional freight offices and fleet operators using our cargo tracking and dispatch workflows.',
      icon: 'Truck',
      highlights: ['Waybill & manifest sync', 'Live pickup notifications'],
      website: true,
    },
    {
      id: 'p4',
      name: 'Retail & Hospitality Alliances',
      category: 'Commerce',
      description:
        'Shops, supermarkets, cafés and hotels adopting our inventory, POS and QR ordering platforms.',
      icon: 'Store',
      highlights: ['Multi-branch stock control', 'Digital menu & table ordering'],
      website: true,
    },
  ];

  const jobs: JobItem[] = [
    {
      id: 'j1',
      title: 'Full-Stack Next.js & NestJS Developer',
      department: 'Software development',
      type: 'Full-time',
      location: 'Addis Ababa / Hybrid',
      description:
        'Build production inventory, cargo, e-commerce and ERP web applications with TypeScript, React, Next.js and PostgreSQL.',
      website: true,
    },
    {
      id: 'j2',
      title: 'UI/UX & Frontend Engineering Intern',
      department: 'Design',
      type: 'Internship',
      location: 'Addis Ababa',
      description:
        'Work alongside our co-founders to design clean, responsive interfaces for Ethiopian businesses and startups.',
      website: true,
    },
  ];

  const media: MediaItem[] = [
    { id: 'm1', name: 'Team photo', live: true },
    { id: 'm2', name: 'Academy class', live: true },
    { id: 'm3', name: 'New office', live: false },
  ];

  const features: Feature[] = [
    { id: 'f1', title: 'Software Development', description: 'Custom web, mobile and desktop applications built around how your business works.', website: true },
    { id: 'f2', title: 'IT Support', description: 'Helpdesk, monitoring, backups and preventive maintenance.', website: true },
    { id: 'f3', title: 'Database Integration', description: 'Core system connectors, data sync and reporting pipelines.', website: true },
    { id: 'f4', title: 'Payment Integration', description: 'Secure, tested integrations with local and international gateways.', website: true },
    { id: 'f5', title: 'Database Design', description: 'Well-modeled schemas and tuning that stay fast as data grows.', website: true },
    { id: 'f6', title: 'Short Training', description: 'Role-based workshops, hands-on labs and handover documents.', website: true },
    { id: 'f7', title: 'AI Chatbot Integration', description: 'Smart assistants that answer customers 24/7.', website: true },
    { id: 'f8', title: 'AI Training Service', description: 'Practical AI training for your team.', website: true },
  ];

  const customers: Customer[] = [
    { id: 'c1', name: 'Tana Shop Chain', sector: 'Retail', contact: 'F. Bekele', status: 'Active', website: true },
    { id: 'c2', name: 'Hope Bridge NGO', sector: 'NGO', contact: 'M. Lemma', status: 'Active', website: true },
    { id: 'c3', name: 'Selam Primary School', sector: 'Education', contact: 'A. Desta', status: 'Active', website: false },
    { id: 'c4', name: 'Blue Nile Insurance', sector: 'Insurance', contact: 'W. Assefa', status: 'Prospect', website: false },
    { id: 'c5', name: 'Lalibela Pharmacy Group', sector: 'Pharmacy', contact: 'S. Kidane', status: 'Prospect', website: false },
  ];

  const projects: Project[] = [
    { id: 1, name: 'Online store and delivery', customer: 'Tana Shop Chain', stage: 'Testing', progress: 85, due: '2026-12-28', owner: 'Mequannt Gashew', budget: 420000 },
    { id: 2, name: 'AI tools training for 15 staff', customer: 'Hope Bridge NGO', stage: 'Building', progress: 40, due: '2027-01-15', owner: 'Mequannt Gashew', budget: 90000 },
    { id: 3, name: 'School registration system', customer: 'Selam Primary School', stage: 'Planning', progress: 10, due: '2026-12-10', owner: 'Mequannt Gashew', budget: 150000 },
    { id: 4, name: 'Staff payment gateway', customer: 'Tana Shop Chain', stage: 'Delivered', progress: 100, due: '2026-11-30', owner: 'Tibebu Tefer', budget: 180000 },
  ];

  const invoices: Invoice[] = [
    { id: 1, number: 'INV-101', customer: 'Tana Shop Chain', description: 'Online store, first part', amount: 210000, due: '2026-12-05', paid: false },
    { id: 2, number: 'INV-102', customer: 'Tana Shop Chain', description: 'Staff payment gateway', amount: 180000, due: '2026-11-30', paid: true },
    { id: 3, number: 'INV-103', customer: 'Hope Bridge NGO', description: 'AI tools training', amount: 45000, due: '2026-12-20', paid: false },
    { id: 4, number: 'INV-104', customer: 'Selam Primary School', description: 'Registration system deposit', amount: 30000, due: '2026-12-10', paid: false },
    { id: 5, number: 'INV-105', customer: 'Tana Shop Chain', description: 'Online store, final part', amount: 210000, due: '2027-01-10', paid: false },
  ];

  const notebook: PersonalNote[] = [
    {
      id: 'seed-meq-1',
      ownerEmail: 'mequannt@hibretcore.demo',
      ownerName: 'Mequannt Gashew',
      title: 'Daily Operations & Client Follow-Up',
      content:
        'Review today’s active builds, follow up with Tana Shop Chain on UAT, and confirm Selam Primary School schedule.',
      planType: 'Daily',
      targetDate: '2026-12-24',
      priority: 'High',
      color: 'blue',
      tasks: [
        { label: 'Morning standup & task check with Tibebu', done: true },
        { label: 'Follow up with Tana Shop Chain on delivery module', done: false },
        { label: 'Review incoming partner proposals & chat', done: false },
      ],
      pinned: true,
      createdAt: '2026-12-24T08:00:00.000Z',
      updatedAt: '2026-12-24T08:00:00.000Z',
    },
    {
      id: 'seed-meq-2',
      ownerEmail: 'mequannt@hibretcore.demo',
      ownerName: 'Mequannt Gashew',
      title: 'Weekly Team Delivery & Training Plan',
      content:
        'Weekly roadmap across client projects, Hope Bridge AI training prep, and Supabase live deployment verification.',
      planType: 'Weekly',
      targetDate: '2026-12-28',
      priority: 'Normal',
      color: 'emerald',
      tasks: [
        { label: 'Finalize AI training slides for Hope Bridge NGO', done: true },
        { label: 'Test full production backup & database health', done: true },
        { label: 'Send weekly progress sheet to 2 active clients', done: false },
      ],
      pinned: false,
      createdAt: '2026-12-24T08:10:00.000Z',
      updatedAt: '2026-12-24T08:10:00.000Z',
    },
    {
      id: 'seed-meq-3',
      ownerEmail: 'mequannt@hibretcore.demo',
      ownerName: 'Mequannt Gashew',
      title: 'Idea: Retail + Cargo + E-Commerce Bundle',
      content:
        'Package our Inventory, Cargo Tracking, and Online Storefront as a unified B2B growth suite for Ethiopian retail chains.',
      planType: 'Idea / Memo',
      targetDate: '2026-12-30',
      priority: 'Normal',
      color: 'purple',
      tasks: [
        { label: 'Draft 1-page pricing & integration checklist', done: false },
        { label: 'Prepare 3-minute live demo walkthrough', done: false },
      ],
      pinned: false,
      createdAt: '2026-12-24T08:20:00.000Z',
      updatedAt: '2026-12-24T08:20:00.000Z',
    },
    {
      id: 'seed-tib-1',
      ownerEmail: 'tibebu@hibretcore.demo',
      ownerName: 'Tibebu Tefer',
      title: 'Daily Engineering & Architecture Focus',
      content:
        'Verify API performance, Supabase Postgres pooler stability, and review frontend UI polish.',
      planType: 'Daily',
      targetDate: '2026-12-24',
      priority: 'High',
      color: 'blue',
      tasks: [
        { label: 'Check backend /api/health & Supabase connection', done: true },
        { label: 'Review new customer requirements & design specs', done: false },
        { label: 'Deploy latest portal & website updates', done: false },
      ],
      pinned: true,
      createdAt: '2026-12-24T08:00:00.000Z',
      updatedAt: '2026-12-24T08:00:00.000Z',
    },
    {
      id: 'seed-tib-2',
      ownerEmail: 'tibebu@hibretcore.demo',
      ownerName: 'Tibebu Tefer',
      title: 'Weekly Engineering & Partner Integrations',
      content:
        'Coordinate sprint milestones, partner API onboarding, and automated testing across modules.',
      planType: 'Weekly',
      targetDate: '2026-12-28',
      priority: 'Normal',
      color: 'emerald',
      tasks: [
        { label: 'Sync with Mequannt on weekly client priorities', done: true },
        { label: 'Finalize payment gateway webhook verification', done: false },
        { label: 'Onboard new intern on Next.js & NestJS standards', done: false },
      ],
      pinned: false,
      createdAt: '2026-12-24T08:10:00.000Z',
      updatedAt: '2026-12-24T08:10:00.000Z',
    },
    {
      id: 'seed-tib-3',
      ownerEmail: 'tibebu@hibretcore.demo',
      ownerName: 'Tibebu Tefer',
      title: 'Idea: AI Document Analyzer v2 for Partners',
      content:
        'Enhance partner onboarding with automatic technical scope estimation and timeline generation from uploaded PDFs.',
      planType: 'Idea / Memo',
      targetDate: '2026-12-30',
      priority: 'Normal',
      color: 'amber',
      tasks: [
        { label: 'Collect sample partner PDFs for accuracy testing', done: true },
        { label: 'Add cost-range estimator template', done: false },
      ],
      pinned: false,
      createdAt: '2026-12-24T08:20:00.000Z',
      updatedAt: '2026-12-24T08:20:00.000Z',
    },
  ];

  return {
    team,
    pipelines,
    log,
    texts,
    navLinks,
    developed,
    partners,
    whatsNew,
    jobs,
    media,
    features,
    customers,
    projects,
    invoices,
    notebook,
    counters: { pipeline: 0, project: 4, invoice: 5 },
  };
}
