export const hungaryTutorial = {
  title: 'Stipendium Hungaricum application walkthrough',
  video: 'https://www.youtube.com/playlist?list=PLLs7QHC2TiRiCJhjBJ5a8PAaZS7WoCqLU',
  pdf: 'https://apply.stipendiumhungaricum.hu/contents/content/14-application-guide-stipendium-hungaricum',
  note: 'The Hungarian portal links to this video series. The steps below follow the 2027/28 written guide. Pakistani applicants should check HEC nomination and submission requirements separately.',
  steps: [
    'Sign in or register with a personal email. Use one account and review the consent forms (pp. 5–7).',
    'Under Priorities, rank up to two eligible programmes in your preferred order (pp. 8–9).',
    'Complete Profile, Contacts, Education and Languages using your official records (pp. 10–17).',
    'Fill in the remaining sections, including motivation and any requested references (pp. 18–21).',
    'Upload the required certificates, transcript, identity and language evidence. Check extra requirements for your degree (pp. 22–29).',
    'Open the checklist, resolve any blocked tasks and select Submit. Saving a draft does not submit it (pp. 30–31).',
  ],
};

export function tutorialForListing(row) {
  return /\bstipendium\s+hungaricum\b/i.test(row.title || '') && !/diaspora|bilateral|summer course/i.test(row.title)
    ? hungaryTutorial : null;
}
