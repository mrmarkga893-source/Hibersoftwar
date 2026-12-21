import type {
  Customer,
  Feature,
  Invoice,
  LogEntry,
  MediaItem,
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
      title: 'Software Engineer',
      role: 'Admin',
      email: 'tibebu@hibretcore.demo',
      website: true,
    },
    {
      id: 't2',
      name: 'Mequannt Gashew',
      title: 'Full-Stack Developer',
      role: 'Trainer',
      email: 'mequannt@hibretcore.demo',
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
      id: 'x1',
      title: 'Hero headline',
      value: 'We build the software that runs your business.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x2',
      title: 'Hero intro',
      value: 'Custom software, database systems and secure payment integrations, and training so your team can run them.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x3',
      title: 'Announcement banner',
      value: 'Course registration for the next class is open.',
      published: 'Published 10 Dec',
    },
    {
      id: 'x4',
      title: 'Contact phone',
      value: '0920 267 834',
      published: 'Published 10 Dec',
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

  return {
    team,
    pipelines,
    log,
    texts,
    media,
    features,
    customers,
    projects,
    invoices,
    counters: { pipeline: 0, project: 4, invoice: 5 },
  };
}
