// Verified scholarship deadline calendar — the linkable reference table.
//
// Editorial rules (do not weaken):
// - Every row is copied from a guide in src/content/guides.js whose facts
//   were checked against the official source on the `checked` date.
// - `deadline` is an ISO calendar date ONLY when the provider has confirmed
//   that closing date for that intake. Announced-but-unconfirmed dates,
//   recurring annual windows and "check the current call" routes keep
//   `deadline: null` and explain themselves in `note` — never guess a date
//   to fill the table, and never reuse a previous cycle's date.
// - Fee / English columns state only what the checked guide states;
//   anything else says to check the official notice.
export const deadlineCalendarRows = [
  {
    id: 'kaist-fall-2027',
    programme: 'KAIST international undergraduate — regular admission, Fall 2027',
    country: 'South Korea',
    opens: null,
    deadline: '2027-01-14',
    deadlineLabel: '14 January 2027, 18:00 Korea time (14:00 Pakistan time)',
    note: 'Accepting applications as of 26 December 2026. Scholarship is considered within the admission application when the funding option is selected; check the recommendation submission timetable before paying the fee.',
    fee: 'Admission application fee required — check current instructions',
    english: 'Check the programme requirements in the application guide',
    checked: '2026-12-26',
    source: {
      label: 'KAIST international undergraduate 2027 timeline',
      url: 'https://admission.kaist.ac.kr/intl-undergraduate/application/ApplicationGuide/ApplicationTimeline',
    },
    guide: 'south-korea',
  },
  {
    id: 'hungary-tempus-2027',
    programme: 'Stipendium Hungaricum 2027/28 — Tempus (Hungarian) portal',
    country: 'Hungary',
    opens: null,
    deadline: '2027-02-01',
    deadlineLabel: '1 February 2027, 14:00 CET (18:00 Pakistan time)',
    note: 'Extended from 15 January 2027. The 2027/28 call is open as of 28 December 2026; the application portal stays open while the main programme website is unavailable 23 December 2026 to 4 January 2027.',
    fee: 'Free — online application and admission examinations are free',
    english: 'Set per programme; evidence of previous education in the programme language may be accepted where the institution allows it',
    checked: '2026-12-28',
    source: {
      label: 'Tempus Public Foundation — deadline extended to 1 February 2027',
      url: 'https://en.tka.hu/application-deadline-extended-to-1-february-2027-important-updates-for-applicants',
    },
    guide: 'hungary',
  },
  {
    id: 'hungary-hec-2027',
    programme: 'Stipendium Hungaricum 2027/28 — HEC portal (Pakistan sending partner)',
    country: 'Hungary',
    opens: null,
    deadline: null,
    deadlineLabel: 'Not yet confirmed on the HEC website',
    note: 'HEC announced an extension to 1 February 2027 at 16:00 Pakistan time through official HEC channels, but the HEC programme web pages checked on 28 December 2026 still showed the previous cycle. Pakistani applicants must submit on both portals — confirm the HEC time on the current HEC notice and submit by the earlier of the two times.',
    fee: 'Hungarian application is free; check the HEC notice for any national steps',
    english: 'Set per programme (see Tempus row)',
    checked: '2026-12-28',
    source: {
      label: 'HEC Stipendium Hungaricum programme page — confirm the current national notice',
      url: 'https://www.hec.gov.pk/english/scholarshipsgrants/lao/SHSP/Pages/default.aspx',
    },
    guide: 'hungary',
  },
  {
    id: 'turkiye-ytb-isdb-2027',
    programme: 'Türkiye Scholarships — YTB–IsDB joint programme 2027',
    country: 'Türkiye',
    opens: '2027-01-10',
    deadline: '2027-02-20',
    deadlineLabel: '20 February 2027 (window opens 10 January 2027; confirm the closing time on the official announcement)',
    note: 'A distinct competition inside the official portal with its own eligible-country and subject list; joint-programme terms can differ from the general programme.',
    fee: 'No application charge via the official portal; check the joint announcement for its terms',
    english: 'Programme language decides — English-taught programmes can still require language proof',
    checked: '2026-12-26',
    source: {
      label: '2027 YTB–IsDB joint scholarship announcement',
      url: 'https://www.turkiyeburslari.gov.tr/announcements/ytb-islamic-development-bank-isdb-joint-scholarship-program-2027-applicaiton-period-128',
    },
    guide: 'turkiye',
  },
  {
    id: 'turkiye-general-2027',
    programme: 'Türkiye Scholarships — general competition 2027',
    country: 'Türkiye',
    opens: null,
    deadline: null,
    deadlineLabel: '2027 intake announcement not yet released (checked 26 December 2026)',
    note: 'The official annual calendar lists 10 January to 20 February each year. Treat that as a planning window only until the separate 2027 intake announcement confirms it — it does not mean applications are open.',
    fee: 'Free to apply through the official online system',
    english: 'Programme language decides — English-taught programmes can still require language proof',
    checked: '2026-12-26',
    source: {
      label: 'Türkiye Scholarships official annual application calendar',
      url: 'https://www.turkiyeburslari.gov.tr/calendar/',
    },
    guide: 'turkiye',
  },
  {
    id: 'fulbright-pakistan',
    programme: 'Fulbright Pakistan — master’s and PhD (USEFP)',
    country: 'United States',
    opens: null,
    deadline: null,
    deadlineLabel: 'Check the current USEFP call',
    note: 'The guide checked on 27 December 2026 does not state a closing date. Confirm the intake year and closing date on the USEFP page before booking the GRE General.',
    fee: 'Check the current USEFP call',
    english: 'See USEFP eligibility; GRE General preparation applies',
    checked: '2026-12-27',
    source: {
      label: 'USEFP Fulbright Degree Program',
      url: 'https://www.usefp.org/scholarships/fulbright-degree.cfm',
    },
    guide: 'fulbright-pakistan',
  },
  {
    id: 'gks-pakistan-2027',
    programme: 'Global Korea Scholarship (GKS) undergraduate 2027 — Pakistan embassy track',
    country: 'South Korea',
    opens: null,
    deadline: '2026-09-30',
    deadlineLabel: '30 September 2026 (embassy window 15–30 September 2026) — closed',
    note: 'The Pakistani embassy submission window for the 2027 cycle has ended. University-track institutions set their own procedures and deadlines; do not assume a 2027 listing remains open.',
    fee: 'Check the official notice',
    english: 'Route typically includes a Korean-language training period; check the latest award schedule',
    checked: '2026-12-26',
    source: {
      label: 'Korean embassy in Pakistan — GKS 2027 undergraduate notice',
      url: 'https://www.mofa.go.kr/pk-en/brd/m_3150/view.do?seq=762182',
    },
    guide: 'south-korea',
  },
  {
    id: 'mext-pakistan-2027',
    programme: 'Japan MEXT undergraduate 2027 — Embassy of Japan in Pakistan route',
    country: 'Japan',
    opens: null,
    deadline: '2026-06-05',
    deadlineLabel: '5 June 2026 — closed',
    note: 'The 2027 undergraduate application in Pakistan is closed. Monitor the embassy for the next dated call rather than assuming the next deadline is identical.',
    fee: 'No application fee — the embassy states it charges none and has no representatives in Pakistan',
    english: 'Candidates should generally be willing to study in Japanese; check the programme language',
    checked: '2026-12-26',
    source: {
      label: 'Embassy of Japan in Pakistan — 2027 closed notice',
      url: 'https://www.pk.emb-japan.go.jp/itpr_en/MEXT_Undergrad_Scholarship.html',
    },
    guide: 'japan',
  },
];

export const deadlineCalendarCitation =
  '[Scholarship deadline calendar 2027 — verified closing dates](https://fullyfundedhub.com/guides/deadline-calendar) by FullyFundedHub';
