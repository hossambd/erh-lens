/**
 * The guided tour: a short walk through the app's argument.
 * Each stop is just a URL, so the tour drives the same views a reader would
 * open by hand, and any stop can be linked to.
 */
import { studies } from './data';
import { pairSummaries } from './differences';
import { floatRefs } from './papermap';
import { href } from './router.svelte';

export interface TourStop {
  hash: string;
  title: string;
  body: string;
  /** What the reader can try at this stop. */
  hint?: string;
}

const [sheathVsPettersen] = pairSummaries(studies);
const n = sheathVsPettersen.counts;
const statements = studies.flatMap((s) => s.items);
const citing = statements.filter((i) => floatRefs(i).length).length;

export const STOPS: TourStop[] = [
  {
    hash: href('overview'),
    title: 'One hypothesis, three verdicts',
    body: 'The enemy release hypothesis says invaders succeed partly because they leave their enemies behind. Of three freshwater studies that test it, one finds partial support, one none and one support.',
    hint: 'Switch between the 2012 and 2024 wording of the hypothesis.',
  },
  {
    hash: href('compare', 'H'),
    title: 'Each paper words the hypothesis differently',
    body: 'Read the H row across. Sheath states a causal claim about establishment. Pettersen states only that parasite species are lost. Deng cites the 2024 “reduced pressure” wording.',
    hint: 'Hover a card to light up its counterparts in the other studies.',
  },
  {
    hash: href('compare', 'E', 'sheath2015.e.retained'),
    title: 'Every statement opens on its page',
    body: `This is Sheath’s key result, highlighted where it is printed. All ${statements.length} statements open this way, and a script checks every quote against its source.`,
    hint: 'Press ← or → to move between passages.',
  },
  {
    hash: href('compare', 'map'),
    title: 'Where each statement sits in its paper',
    body: `The same statements, arranged by section. Most wordings of the hypothesis sit in abstracts and introductions, but Pettersen reword theirs in the discussion. ${citing} statements rest on a table or figure.`,
    hint: 'Click a table or figure to open it on its page.',
  },
  {
    hash: href('lens', 'Q124288505'),
    title: 'Judge the studies under one definition',
    body: 'Under “fewer enemy species than at home”, Pettersen is not supported, because its introduced minnows kept all four parasite species.',
    hint: 'Each card lists the results that count under this definition.',
  },
  {
    hash: href('lens', 'Q122204692'),
    title: 'Change the definition, and a verdict changes',
    body: 'Under the 2024 wording, “reduced enemy pressure”, Pettersen’s lower worm load counts as release. Its verdict moves from not supported to mixed. The data are the same; the meaning is not.',
    hint: 'Scroll down to see all seven definitions at once.',
  },
  {
    hash: href('differences', 'sheath2015+pettersen2016'),
    title: 'Meaning or measurement?',
    body: `Every difference between two studies is classed by kind. Sheath and Pettersen differ on ${n.meaning} dimensions of meaning, ${n.measurement} of measurement and ${n.context} of context.`,
    hint: 'Pick another pair, or hide a kind with the filter.',
  },
  {
    hash: href('sheet', 'HA-I'),
    title: 'Where the studies sit among 248 expert-coded tests',
    body: 'All three test the same sub-hypothesis, home vs away × infestation. Experts found support in 60% of such tests, and these three still disagree. None of them reaches the performance column, where support is rare.',
    hint: 'Click any other cell to list its freshwater tests.',
  },
];

export const tour = $state({ active: false, stop: 0 });

function show(i: number, replace = false) {
  tour.stop = i;
  if (replace) location.replace(STOPS[i].hash);
  else location.hash = STOPS[i].hash;
}

/**
 * Start at the first stop. A tour started from a ?tour=1 link replaces that
 * history entry, so that Back leaves the app and does not start the tour again.
 */
export function startTour(fromLink = false) {
  tour.active = true;
  show(0, fromLink);
  window.scrollTo({ top: 0 });
}

// Keep the card in step with the page when the reader uses Back or Forward during the tour.
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    if (!tour.active) return;
    const i = STOPS.findIndex((s) => s.hash === location.hash);
    if (i >= 0) tour.stop = i;
  });
}

export function nextStop() {
  if (tour.stop < STOPS.length - 1) show(tour.stop + 1);
  else endTour();
}

export function previousStop() {
  if (tour.stop > 0) show(tour.stop - 1);
}

export function goToStop(i: number) {
  show(i);
}

export function endTour() {
  tour.active = false;
}
