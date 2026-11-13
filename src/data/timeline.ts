import type { Lang } from '../i18n/types';

/**
 * One step of the career page, drawn on the map and on the two-track time rail.
 * `id` is the key of the place on the map (see src/scripts/releve/carte.js) and
 * of the matching block on the experience page.
 */
export interface TimelineEntry {
  id: string;
  /** Which track of the rail: professional experience or education. */
  kind: 'exp' | 'edu';
  /** Start and end as decimal years; no `end` means "until today". */
  start: number;
  end?: number;
  date: string;
  title: string;
  org: string;
  place: string;
  /** Label on the rail. */
  short: string;
  /** Current position only: when it started, shown on the home panel. */
  since?: string;
  desc?: string;
  /** Drawn above the bar it overlaps on the rail (Sherbrooke, during ENIB). */
  raised?: boolean;
}

export const timeline: Record<Lang, TimelineEntry[]> = {
  en: [
    {
      id: 'siradel', kind: 'exp', start: 2022.08,
      date: 'Feb. 2022 — Present', since: 'Jul. 2025',
      title: 'Software Development Tech Lead', org: 'Siradel', place: 'Rennes', short: 'Siradel',
      desc: 'Tech lead since July 2025, after three and a half years as a software development engineer. GIS solutions, telecom dashboards, AI-powered urban planning analysis platform, skills management.',
    },
    {
      id: 'cerv', kind: 'exp', start: 2021.08, end: 2021.58,
      date: 'Feb. — Jul. 2021',
      title: 'Research Engineer, internship', org: 'CERV', place: 'Plouzané', short: 'CERV',
      desc: 'Real-time human activity recognition. Multi-AlexNet + motion-to-RGB encoding.',
    },
    {
      id: 'ubo', kind: 'edu', start: 2020.67, end: 2021.58,
      date: '2020 — 2021',
      title: 'MSc Computer Science — SIIA', org: 'UBO', place: 'Brest', short: 'UBO',
    },
    {
      id: 'orange', kind: 'exp', start: 2020.08, end: 2020.58,
      date: 'Feb. — Jul. 2020',
      title: 'Software Development Engineer, internship', org: 'Orange', place: 'Lannion', short: 'Orange',
      desc: 'Partner simulator for Orange Money: payment service use cases, GitLab CI pipelines to test and deploy the simulator on OpenShift.',
    },
    {
      id: 'sher', kind: 'edu', start: 2019.62, end: 2019.98, raised: true,
      date: '2019',
      title: 'Cybersecurity Diploma', org: 'Université de Sherbrooke', place: 'Québec', short: 'Sherbrooke',
    },
    {
      id: 'imeon', kind: 'exp', start: 2019.08, end: 2019.58,
      date: 'Feb. — Jul. 2019',
      title: 'Assistant Engineer, internship', org: 'Imeon Energy', place: 'Brest', short: 'Imeon Energy',
      desc: 'Blockchain-based accounting of energy flows between solar inverters, protocol to drive a virtual power plant, control dashboard.',
    },
    {
      id: 'enib', kind: 'edu', start: 2015.67, end: 2020.58,
      date: '2015 — 2020',
      title: 'General Engineer, Computer Science Major', org: 'ENIB', place: 'Brest', short: 'ENIB',
    },
  ],
  fr: [
    {
      id: 'siradel', kind: 'exp', start: 2022.08,
      date: 'Fév. 2022 — Présent', since: 'juil. 2025',
      title: 'Leader technique développement logiciel', org: 'Siradel', place: 'Rennes', short: 'Siradel',
      desc: "Leader technique depuis juillet 2025, après trois ans et demi comme ingénieur développement logiciel. Solutions SIG, dashboards télécoms, plateforme IA d'analyse de PLU, gestion des compétences.",
    },
    {
      id: 'cerv', kind: 'exp', start: 2021.08, end: 2021.58,
      date: 'Fév. — Juil. 2021',
      title: 'Ingénieur de recherche, stage', org: 'CERV', place: 'Plouzané', short: 'CERV',
      desc: "Reconnaissance d'activités humaines temps réel. Multi-AlexNet + encodage motion-to-RGB.",
    },
    {
      id: 'ubo', kind: 'edu', start: 2020.67, end: 2021.58,
      date: '2020 — 2021',
      title: 'Master Informatique SIIA', org: 'UBO', place: 'Brest', short: 'UBO',
    },
    {
      id: 'orange', kind: 'exp', start: 2020.08, end: 2020.58,
      date: 'Fév. — Juil. 2020',
      title: 'Ingénieur développement logiciel, stage', org: 'Orange', place: 'Lannion', short: 'Orange',
      desc: "Simulateur de partenaires pour Orange Money : cas d'usage des services de paiement, pipelines GitLab CI pour tester et déployer le simulateur sur OpenShift.",
    },
    {
      id: 'sher', kind: 'edu', start: 2019.62, end: 2019.98, raised: true,
      date: '2019',
      title: 'Diplôme Cybersécurité', org: 'Université de Sherbrooke', place: 'Québec', short: 'Sherbrooke',
    },
    {
      id: 'imeon', kind: 'exp', start: 2019.08, end: 2019.58,
      date: 'Fév. — Juil. 2019',
      title: 'Assistant ingénieur, stage', org: 'Imeon Energy', place: 'Brest', short: 'Imeon Energy',
      desc: "Comptabilisation des flux d'énergie entre onduleurs solaires avec une blockchain, protocole pour piloter une centrale virtuelle, tableau de bord de pilotage.",
    },
    {
      id: 'enib', kind: 'edu', start: 2015.67, end: 2020.58,
      date: '2015 — 2020',
      title: 'Ingénieur Généraliste, Spé. Informatique', org: 'ENIB', place: 'Brest', short: 'ENIB',
    },
  ],
};
