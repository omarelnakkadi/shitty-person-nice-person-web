export interface CoveredItem {
  id: string;
  title: string;
  description: string;
}

export interface ChapterItem {
  number: string;
  title: string;
  summary: string;
}

export interface ManuscriptQuote {
  id: string;
  chapter: string;
  headline: string;
  quote: string;
  section: string;
}

export interface AudiencePersona {
  id: string;
  title: string;
  description: string;
}

export interface AuthorBullet {
  lead: string;
  detail: string;
}

export interface PricingTier {
  id: 'ebook' | 'bundle';
  name: string;
  format: string;
  price: string;
  ctaLabel: string;
  guarantee: string;
  features: string[];
  highlighted?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ResourcePdfItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  count: string;
  href: string;
}

export const BOOK_META = {
  title: 'Shitty Person, Nice Person',
  author: 'Omar El Nakkadi',
  edition: 'First Edition · 6×9 Print & Digital',
  wordCount: '23,225',
  chaptersCount: '4',
  tacticsCount: '30+',
  totalRetailValue: '$86.95',
  shippingUS: '$9.95',
  shippingIntl: '$19.95',
  orderBumpPrice: '$7.00',
};

export const HERO_CONTENT = {
  headline: 'See the Punisher/Punished Script Before It Runs You.',
  subheadline:
    'A 23,225-word structural breakdown of how leverage manufactures “fine,” disguises punishment as care, and trains you to doubt your own eyes.',
  authorLine: 'Omar El Nakkadi — Author of Shitty Person, Nice Person',
  primaryCta: 'Get the Book Now',
  secondaryCta: 'Read Chapter 1 Free',
};

export const POSITIONING_INTRO = {
  heading: 'It was never about what was “wrong” with you.',
  body: 'In families, relationships, workplaces, and institutions, whoever holds leverage appoints themselves the standard of “fine.” Anyone outside that mold becomes a flaw to correct. Shitty Person, Nice Person strips away the moral theater and lays out the exact mechanics on paper—so you see every gear turning in real time.',
  stripLabel: 'INSIDE THE EDITION',
  stats: [
    { value: '23,225', label: 'Words' },
    { value: '4 Chapters', label: 'Interlocking Arc' },
    { value: '30+ Tactics', label: 'Mapped in Detail' },
    { value: '6×9 + Digital', label: 'Print, PDF & EPUB' },
  ],
};

export const WHATS_COVERED: CoveredItem[] = [
  {
    id: 'fine',
    title: 'The Manufactured “Fine”',
    description:
      'How whoever holds leverage defines “normal” and requires someone to stay “non-fine” as an escape hatch for blame.',
  },
  {
    id: 'distortion',
    title: 'Self-Distortion & Freeze',
    description:
      'How prolonged control rewires your threat radar until habituated self-protection looks like laziness or personal failure.',
  },
  {
    id: 'tactics',
    title: 'Compliance Disguised as Care',
    description:
      'The operating tactics—conditional approval, moving goalposts, escalation, and the Sunk-Cost Trap—used to extract obedience.',
  },
  {
    id: 'deflection',
    title: 'The Responsibility Deflection Engine',
    description:
      'How denial, minimization, epistemological control, and blame-shifting erase the original harm the second you push back.',
  },
  {
    id: 'cycle',
    title: 'Role Switching & The Self-Reinforcing Cycle',
    description:
      'How protest gets reframed as pathology, resistance is used as proof of guilt, and how to exit without becoming the next Punisher.',
  },
];

export const CHAPTER_SECTIONS: ChapterItem[] = [
  {
    number: 'Chapter 1',
    title: 'The Making of a Narrative',
    summary:
      'Dismantles the neat “innocent victim vs. bad villain” story. Breaks down The Manufactured “Fine,” Uncle Toms 2.0, Victimhood as a Weapon, The Reciprocal Cycle, and The Revolutionary’s Bind.',
  },
  {
    number: 'Chapter 2',
    title: 'The Punished',
    summary:
      'Maps the internal toll of staying in the Punished position—Self-Distortion Mechanisms, Missed Opportunities for Connection, and Flipping the Script to separate freeze from actual capability.',
  },
  {
    number: 'Chapter 3',
    title: "The Punisher's Tactics",
    summary:
      'A direct field inventory of how quiet obedience is framed as personal improvement—from conditional approval and verbal escalation (Expletives) to the Sunk-Cost Trap.',
  },
  {
    number: 'Chapter 4',
    title: "Wasn't Me (Parts I–V)",
    summary:
      'Exposes the 5-stage counter-attack deployed when you confront the dynamic: The Emergence of Resistance, Discrediting the Confrontation, Manufacturing the Aggressor (Role Switching), The Ultimatum, and The Self-Reinforcing Cycle.',
  },
];

export const MANUSCRIPT_QUOTES: ManuscriptQuote[] = [
  {
    id: 'q1',
    chapter: 'Chapter 01',
    headline: '“The Logic Remains”',
    quote:
      'This was never about what was “wrong” with the punished. It was about the power to define “wrongness.” Today it’s him, later it’s you. But never the person defining. The faces change. The logic remains.',
    section: 'The Making of a Narrative',
  },
  {
    id: 'q2',
    chapter: 'Chapter 01',
    headline: '“The Convenient Escape Hatch”',
    quote:
      'The system requires someone to remain “non-fine.” If everyone became acceptable, the punisher would lose their function—and blame could stand as directly attributable to the plan set up by the “fine” individuals.',
    section: 'The Manufactured “Fine”',
  },
  {
    id: 'q3',
    chapter: 'Chapter 02',
    headline: '“Not Laziness—Freeze”',
    quote:
      'Personal ineffectiveness is not laziness. The Punished stops moving because movement feels unsafe, futile, or forbidden.',
    section: 'The Punished · Flipping the Script',
  },
  {
    id: 'q4',
    chapter: 'Chapter 03',
    headline: '“Compliance as Improvement”',
    quote:
      'In the Punisher’s framework, compliance is treated as improvement. Punish them until they become fine.',
    section: "The Punisher's Tactics",
  },
  {
    id: 'q5',
    chapter: 'Chapter 04',
    headline: '“The Self-Reinforcing Loop”',
    quote:
      'The punishment produces the resistance. The resistance justifies the punishment. And the cycle continues.',
    section: "Wasn't Me · Part V",
  },
  {
    id: 'q6',
    chapter: 'Chapter 04',
    headline: '“Protest Turned Into Pathology”',
    quote:
      'Once the confrontation is discredited, your objection itself becomes the “real problem”—erasing the original harm before the conversation even starts.',
    section: 'The Responsibility Deflection Engine',
  },
];

export const WHO_SHOULD_READ: AudiencePersona[] = [
  {
    id: 'circular',
    title: 'People caught in circular arguments',
    description:
      'Anyone who walks out of “calm, reasonable” conversations feeling smaller, confused, or guilty for raising a legitimate boundary.',
  },
  {
    id: 'overexplainers',
    title: 'Burned-out over-explainers',
    description:
      'Readers who replay exchanges for hours, edit themselves to keep the peace, and wonder if their exhaustion means something is defective in them.',
  },
  {
    id: 'observers',
    title: 'Students of power dynamics',
    description:
      'Thinkers, writers, and readers looking for a sharp, jargon-free structural map of how control operates across families, relationships, and institutions.',
  },
];

export const AUTHOR_BIO = {
  heading: 'About the author: Omar El Nakkadi',
  intro:
    'Omar El Nakkadi writes direct, structural breakdowns of everyday power dynamics—stripping away moral theater and pop-psychology slogans to show how leverage actually operates.',
  bullets: [
    {
      lead: 'Zero Clinical Jargon:',
      detail:
        'Written in plain, sharp prose without recycled self-help clichés or diagnostic label-dropping.',
    },
    {
      lead: '30+ Mapped Behavioral Tactics:',
      detail:
        'Organizes the Punisher/Punished script into 4 interlocking chapters and a 5-part anatomy of resistance and deflection.',
    },
    {
      lead: 'Mechanics Over Moralizing:',
      detail:
        'Focuses on repeatable power structures—leverage, narrative control, and role switching—so patterns are unmistakable in real time.',
    },
    {
      lead: 'Built for Practical Clarity:',
      detail:
        'Designed as a concise 23,225-word reference you can read in a weekend and revisit whenever a circular confrontation begins.',
    },
  ] as AuthorBullet[],
};

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'ebook',
    name: 'eBook',
    format: 'PDF & EPUB · Instant Download',
    price: '$14.95',
    ctaLabel: 'Buy eBook Now',
    guarantee: '30-day money-back guarantee',
    features: [
      'Complete 23,225-word manuscript',
      'All 4 interlocking chapters (30+ tactics)',
      'Instant DRM-free PDF & EPUB access',
      'Reads on phone, tablet, Kindle, or laptop',
      'Chapter 4 Responsibility Deflection Cheat Sheet',
      'Digital edition only',
    ],
  },
  {
    id: 'bundle',
    name: 'Paperback + eBook',
    format: '6×9 First Edition Print + Instant Digital',
    price: '$24.95',
    ctaLabel: 'Buy Paperback + eBook',
    guarantee: '30-day “Keep the Book” guarantee',
    highlighted: true,
    features: [
      'Physical 6×9 First Edition trade paperback',
      'Instant PDF & EPUB access while it ships',
      'Chapter 4 Responsibility Deflection Cheat Sheet',
      '3-Step Exit & Self-Trust Field Guide',
      'Tracked US & international shipping',
      'Physical + complete digital bundle',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'about',
    question: 'What is Shitty Person, Nice Person actually about?',
    answer:
      'It is a structural breakdown of the Punisher/Punished dynamic—how whoever holds leverage defines what counts as “fine,” disguises punishment as care or improvement, and deploys responsibility deflection the moment you push back.',
  },
  {
    id: 'context',
    question: 'Does this apply to families, romantic relationships, or workplaces?',
    answer:
      'All three, plus institutions. Rather than focusing on a single setting, the book maps the underlying power logic and counter-moves that repeat across any asymmetrical dynamic.',
  },
  {
    id: 'length',
    question: 'How long is the book and what formats are included?',
    answer:
      'The First Edition manuscript is 23,225 words across 4 chapters. The eBook tier includes instant DRM-free PDF and EPUB files; the Paperback + eBook tier adds the physical 6×9 trade paperback plus both companion field guides.',
  },
  {
    id: 'sample',
    question: 'Can I read a sample before buying?',
    answer:
      'Yes. Click “Read Chapter 1 Free” anywhere on this page to read the opening of Chapter 1: The Making of a Narrative verbatim in your browser.',
  },
  {
    id: 'guarantee',
    question: 'How does the 30-day guarantee work?',
    answer:
      'Read the book cover to cover. If it does not give you sharper clarity on the Punisher/Punished script within 30 days, request a full refund—and keep the book.',
  },
];

export const MEDIA_RESOURCES: ResourcePdfItem[] = [
  {
    id: 'tv-1',
    tag: 'TV 1 · PDF',
    title: 'US Local TV — Named Staff & News Directors',
    description:
      'Named news directors, editors, and station staff with direct emails, markets, states, phones, and websites.',
    count: '653 contacts',
    href: '/resources/tv-1-named-staff-directors.pdf',
  },
  {
    id: 'tv-2',
    tag: 'TV 2 · PDF',
    title: 'US Local TV — Tips & Assignment Desks',
    description:
      'Local TV station newsrooms, tips inboxes, assignment desk emails, phone numbers, and contact pages.',
    count: '384 desks',
    href: '/resources/tv-2-tips-assignment-desks.pdf',
  },
  {
    id: 'digital-1',
    tag: 'Digital 1 · PDF',
    title: 'US Digital News — Named Staff & Editors',
    description:
      'Named publishers, editors, and reporters across US digital news outlets with direct emails and links.',
    count: '2,026 contacts',
    href: '/resources/digital-1-named-staff-directors.pdf',
  },
  {
    id: 'digital-2',
    tag: 'Digital 2 · PDF',
    title: 'US Digital News — Tips & Assignment Desks',
    description:
      'Editorial desks, tips emails, and newsroom contact pages across US digital news publications.',
    count: '1,135 desks',
    href: '/resources/digital-2-tips-assignment-desks.pdf',
  },
];

export const CHAPTER_ONE_EXCERPT = {
  chapterNumber: 'CHAPTER 01',
  title: 'The Making of a Narrative',
  paragraphs: [
    'People tend to see someone who has been abused and respond with immediate sympathy. It’s almost automatic. When someone has been mistreated, beaten down, or held back, usually the first move is to assume: If only they could escape that situation, they would finally be okay. The story feels simple: stop the abuse, and everything else will begin to heal. But that story is often too clean.',
    'The familiar narrative is that the abused is always innocent, and the abuser is simply destructive. Sometimes that stands as the case. But many dynamics are not that neatly divided, because power has a way of rewriting the roles.',
    'Certain groups appoint themselves as the arbiters of what is “fine.” They declare themselves the standard, the reference point for how everyone else should behave, think, and go about their life. Anyone outside that standard becomes an issue. A defect. A threat. Something to correct. The logic is presented as reformative, pertinent, and important.',
    'The system requires someone to remain “non-fine.” If everyone became acceptable, the punisher would lose their function. The machine would stop and blame could stand as directly attributable to the plan set up by the “fine” individuals. But with a convenient escape hatch, you can throw the blame somewhere else.',
    'This was never about what was “wrong” with the punished. It was about the power to define “wrongness.” Today it’s him, later it’s you. But never the person defining. The faces change. The logic remains.',
  ],
};
