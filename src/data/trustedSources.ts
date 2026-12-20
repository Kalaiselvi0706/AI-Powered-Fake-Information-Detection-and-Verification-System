import type { TrustedSource } from '../types';

export const TRUSTED_SOURCES: TrustedSource[] = [
  {
    id: 'src-google-fc',
    name: 'Google Fact Check Explorer',
    monogram: 'G',
    monogramTone: 'blue',
    category: 'fact-checking',
    categoryLabel: 'Fact Checking',
    description:
      'Searchable index of fact-checked claims published by independent fact-checking organizations worldwide.',
    url: 'https://toolbox.google.com/factcheck/explorer',
  },
  {
    id: 'src-snopes',
    name: 'Snopes',
    monogram: 'S',
    monogramTone: 'lavender',
    category: 'fact-checking',
    categoryLabel: 'Fact Checking',
    description:
      'Long-running reference site investigating viral rumors, urban legends, manipulated media, and public claims.',
    url: 'https://www.snopes.com',
  },
  {
    id: 'src-factcheck-org',
    name: 'FactCheck.org',
    monogram: 'FC',
    monogramTone: 'blue',
    category: 'fact-checking',
    categoryLabel: 'Fact Checking',
    description:
      'Nonpartisan, nonprofit project of the Annenberg Public Policy Center reviewing public policy and scientific claims.',
    url: 'https://www.factcheck.org',
  },
  {
    id: 'src-boom-live',
    name: 'BOOM Live',
    monogram: 'BL',
    monogramTone: 'lavender',
    category: 'fact-checking',
    categoryLabel: 'Fact Checking',
    description:
      'Independent digital journalism initiative verifying viral social media claims, images, and videos across South Asia.',
    url: 'https://www.boomlive.in',
  },
  {
    id: 'src-alt-news',
    name: 'Alt News',
    monogram: 'AN',
    monogramTone: 'blue',
    category: 'fact-checking',
    categoryLabel: 'Fact Checking',
    description:
      'Non-profit fact-checking organization debunking misinformation, doctored visuals, and misleading narratives.',
    url: 'https://www.altnews.in',
  },
  {
    id: 'src-reuters-fc',
    name: 'Reuters Fact Check',
    monogram: 'R',
    monogramTone: 'lavender',
    category: 'news',
    categoryLabel: 'News Organizations',
    description:
      'Dedicated verification desk examining viral global news claims, altered imagery, and manipulated video.',
    url: 'https://www.reuters.com/fact-check',
  },
  {
    id: 'src-who',
    name: 'World Health Organization',
    monogram: 'WHO',
    monogramTone: 'blue',
    category: 'science',
    categoryLabel: 'Research & Science',
    description:
      'Primary international public health research bulletins, epidemiological datasets, and clinical guidance.',
    url: 'https://www.who.int',
  },
  {
    id: 'src-pib',
    name: 'PIB Fact Check',
    monogram: 'PIB',
    monogramTone: 'lavender',
    category: 'government',
    categoryLabel: 'Government Sources',
    description:
      'Official government communication portal publishing primary policy releases and clarifying public circulars.',
    url: 'https://pib.gov.in',
  },
  {
    id: 'src-ap-fc',
    name: 'AP Fact Check',
    monogram: 'AP',
    monogramTone: 'blue',
    category: 'news',
    categoryLabel: 'News Organizations',
    description:
      'Independent news agency verification reporting on breaking events, public figures, and viral claims.',
    url: 'https://apnews.com/hub/ap-fact-check',
  },
];
