import { guides, guidePath } from '../src/content/guides.js';
export const pages = [
  [
    '/',
    'Fully Funded Scholarships & Study Abroad | FullyFundedHub',
    'Find fully funded and partial scholarships, compare tuition and living costs, check official eligibility and deadlines, and plan your study abroad applications.',
  ],
  [
    '/opportunities',
    'All Scholarships & Internships — FullyFundedHub',
    'Compare funding and deadlines by country, degree level and field of study.',
  ],
  [
    '/blog',
    'Study Abroad Blog — FullyFundedHub',
    'Read practical advice about scholarships, application essays, interviews, funding and visas.',
  ],
  [
    '/about',
    'About FullyFundedHub',
    'Meet the student project behind the directory and learn how its editorial reviews work.',
  ],
  [
    '/contact',
    'Contact FullyFundedHub',
    'Report a correction, submit an opportunity or ask the team a question.',
  ],
  [
    '/faq',
    'Scholarship questions — FullyFundedHub',
    'Learn how to use the directory, save opportunities and check eligibility.',
  ],
  [
    '/privacy',
    'Privacy policy — FullyFundedHub',
    'Learn how accounts, local plans, optional measurement and personal information are handled.',
  ],
  [
    '/terms',
    'Terms of use — FullyFundedHub',
    'Read the terms for accounts, free discovery tools and external provider links.',
  ],
  [
    '/disclaimer',
    'Scholarship disclaimer — FullyFundedHub',
    'Understand the limits of directory information and why official award terms take precedence.',
  ],
  [
    '/cookie-policy',
    'Cookies and browser storage — FullyFundedHub',
    'Manage local preferences and learn about session storage and optional measurement.',
  ],
  [
    '/advertising',
    'Advertising and partnerships — FullyFundedHub',
    'Understand advertising labels, editorial independence and optional measurement choices.',
  ],
  [
    '/editorial-policy',
    'Editorial policy — FullyFundedHub',
    'How leads are checked, what a review date means and how to request a correction.',
  ],
  [
    '/guides',
    'Scholarship field guides — FullyFundedHub',
    'Choose a destination, check eligibility and compare the true cost of funding an international degree.',
  ],
  ...guides.map((g) => [
    guidePath(g.slug),
    g.title + ' — FullyFundedHub',
    g.intro,
  ]),
];
