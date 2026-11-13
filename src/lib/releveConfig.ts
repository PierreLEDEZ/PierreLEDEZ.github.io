import type { Lang } from '../i18n/types';
import { t, localePath } from '../i18n/utils';
import { timeline } from '../data/timeline';

/**
 * Everything the client scripts (src/scripts/releve/) need in the page's
 * language: section addresses, career steps, place names and a few labels.
 * Written once per page as JSON by the Releve layout, read by main.js.
 *
 * Section keys are the French ids used by the scripts and by releve.css
 * (`data-sec` on <body>).
 */
export function releveConfig(lang: Lang) {
  const steps = timeline[lang].map((s) => ({
    id: s.id,
    k: s.kind === 'exp' ? 'exp' : 'for',
    a: s.start,
    b: s.end,
    up: s.raised,
    date: s.date,
    title: s.title,
    org: `${s.org}, ${s.place}`,
    short: s.short,
    desc: s.desc,
  }));

  const near = (city: string) => `${city}, ${t(lang, 'map.nearBrest')}`;
  const places: Record<string, { name: string; city: string }> = {
    siradel: { name: 'Siradel', city: 'Rennes' },
    cerv: { name: 'CERV', city: near('Plouzané') },
    orange: { name: 'Orange', city: 'Lannion' },
    imeon: { name: 'Imeon Energy', city: 'Brest' },
    ubo: { name: lang === 'fr' ? 'UBO, faculté des sciences' : 'UBO, Faculty of Science', city: 'Brest' },
    sher: { name: 'Université de Sherbrooke', city: 'Sherbrooke, Québec' },
    enib: { name: 'ENIB', city: near('Plouzané') },
    moi: { name: t(lang, 'map.me'), city: 'Rennes' },
  };

  return {
    lang,
    routes: {
      accueil: localePath(lang, 'home'),
      competences: localePath(lang, 'skills'),
      projets: localePath(lang, 'projects'),
      experiences: localePath(lang, 'experience'),
      parcours: localePath(lang, 'career'),
      contact: localePath(lang, 'contact'),
    },
    steps,
    places,
    ui: {
      trackExp: t(lang, 'career.trackExp'),
      trackEdu: t(lang, 'career.trackEdu'),
      kindExp: t(lang, 'career.kindExp'),
      kindEdu: t(lang, 'career.kindEdu'),
      detail: t(lang, 'career.detail'),
      brittany: t(lang, 'map.brittany'),
      zoomIn: t(lang, 'map.zoomIn'),
      zoomOut: t(lang, 'map.zoomOut'),
      filterOne: t(lang, 'projects.filterOne'),
      filterMany: t(lang, 'projects.filterMany'),
      showAll: t(lang, 'projects.showAll'),
      // map labels that differ between languages (keys are the French labels of carte.js)
      towns:
        lang === 'fr'
          ? {}
          : { 'Océan Atlantique': t(lang, 'map.atlantic'), Bretagne: t(lang, 'map.brittany'), 'Brest centre': 'Brest city centre', 'Lannion centre': 'Lannion town centre', 'Sherbrooke centre': 'Downtown Sherbrooke' },
    },
  };
}
