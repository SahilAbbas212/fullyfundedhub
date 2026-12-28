// Single source of truth for static-page <title>/meta description.
// Consumed by BOTH the prerenderer (scripts/pages.js) and the React
// page components, so initial HTML and the hydrated head cannot drift
// (previously /blog, /about, /contact, /faq and legal pages disagreed).
export const staticPageMetadata = {
  '/blog': {
    title: 'Study Abroad Blog — SOP Tips, Visa Guidance & Application Advice',
    description: 'Free guides on writing a winning SOP, navigating visa applications, and meeting scholarship deadlines — practical advice from FullyFundedHub.',
  },
  '/about': {
    title: 'About FullyFundedHub — Our review process',
    description: 'FullyFundedHub started as a personal spreadsheet after one too many dead links and expired deadlines. See how editorial review works.',
  },
  '/contact': {
    title: 'Contact Us — FullyFundedHub',
    description: "Have a question, found an error, or know about a scholarship we're missing? Reach out or submit an opportunity for our team to verify.",
  },
  '/faq': {
    title: 'FAQ — Is FullyFundedHub Free? How Verification Works',
    description: 'Is FullyFundedHub really free? How do you verify listings? Can I submit an opportunity? Answers to the questions students ask most.',
  },
  '/privacy': {
    title: 'Privacy Policy — FullyFundedHub',
    description: 'How FullyFundedHub collects, uses, and protects your data.',
  },
  '/terms': {
    title: 'Terms & Conditions — FullyFundedHub',
    description: 'The terms governing your use of FullyFundedHub.',
  },
  '/disclaimer': {
    title: 'Disclaimer — FullyFundedHub',
    description: 'Important information about the accuracy of opportunity listings on FullyFundedHub.',
  },
  '/cookie-policy': {
    title: 'Cookie Policy — FullyFundedHub',
    description: 'How FullyFundedHub uses cookies and similar technologies.',
  },
  '/advertising': {
    title: 'Advertising and partnerships — FullyFundedHub',
    description: 'How FullyFundedHub separates editorial decisions from paid placements and handles optional measurement.',
  },
  '/editorial-policy': {
    title: 'Editorial policy — FullyFundedHub',
    description: 'How scholarship leads are checked, what review dates mean and how to request a correction.',
  },
};
