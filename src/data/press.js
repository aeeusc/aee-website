// src/data/press.js
//
// Everything written or filmed about AEE, in one list (2026-12-17). The
// homepage Press section shows it newest first, and each team page shows
// the items tagged with its key, so a new article is one entry here and
// appears in both places.
//
// FIELDS
//   date     YYYY-MM-DD, the day it was published. Sorting uses this.
//   outlet   who published it
//   title    the headline, as published
//   href     link to it
//   team     optional: a team `key` from teams.js (or an array of keys)
//   img      optional: a photo for the card, in public/press/. Without
//            one, the card uses the team's own photo, if it has one.
//   youtube  optional: a YouTube video id. Makes it a video: the card
//            shows `img`, or YouTube's thumbnail, and plays when clicked.

export const PRESS = [
  // Restored 2026-12-22 at Kev's request (it was held back 2026-12-17).
  {
    date: '2026-10-07',
    outlet: 'YouTube',
    title: 'Calcarion: STEP Prize Phase 1 introduction',
    href: 'https://www.youtube.com/watch?v=RqNzIfIsV9Y',
    youtube: 'RqNzIfIsV9Y',
    img: '/images/step-cover.webp', // shown instead of YouTube's thumbnail
    team: 'step',
  },
  {
    date: '2025-10-12',
    outlet: 'Viterbi Voices: The Podcast',
    title: "Meet AEE: Founding USC's Association of Energy Engineers",
    href: 'https://plinkhq.com/i/1038566476/e/1000731462635',
    img: '/photos/general-meeting-group.jpg',
  },
  {
    date: '2026-10-14',
    outlet: 'National Laboratory of the Rockies',
    title: 'Student teams begin plans to repurpose and recycle energy technologies',
    href: 'https://www.nlr.gov/news/detail/program/2026/student-teams-begin-plans-to-repurpose-and-recycle-energy-technologies',
    team: 'trex',
    img: '/press/nlr-trex-competition.webp', // NLR's own T-ReX competition graphic, supplied by Kev 2026-12-23
  },
  {
    date: '2026-07-17',
    outlet: 'National Laboratory of the Rockies',
    title: 'Water power winners emerge as collegiate competitions surge',
    href: 'https://www.nlr.gov/news/detail/program/2026/water-power-winners-emerge-as-collegiate-competitions-surge',
    img: '/press/water-power-winners.jpg', // AEE's own photo, not the article's
    team: ['marine', 'hydro'],
  },
  {
    date: '2026-05-21',
    outlet: 'U.S. Department of Energy',
    title: 'DOE announces the winners of the 2026 Marine Energy Collegiate Competition',
    href: 'https://www.energy.gov/cmei/water/articles/does-hydropower-and-hydrokinetic-office-announces-winners-2026-marine-energy',
    img: '/press/doe-mecc-winners.jpg', // AEE's own photo, not the article's
    team: 'marine',
  },
  {
    date: '2026-04-29',
    outlet: 'U.S. Department of Energy',
    title: 'DOE announces the winners of the 2026 Hydropower Collegiate Competition',
    href: 'https://www.energy.gov/cmei/water/articles/does-hydropower-and-hydrokinetic-office-announces-winners-2026-hydropower',
    img: '/press/doe-hcc-winners.jpg', // AEE's own photo, not the article's
    team: 'hydro',
  },
  {
    date: '2026-02-24',
    outlet: 'USC Today',
    title: 'USC and LA Metro announce winners of the inaugural Shade Zone Design Competition',
    href: 'https://today.usc.edu/usc-and-l-a-metro-announce-winners-of-the-inaugural-shade-zone-design-competition/',
    img: '/press/shadela-usc-today.jpg', // AEE's own photo, not the article's
    team: 'shade',
  },
  {
    date: '2026-02-24',
    outlet: 'Bustler',
    title: 'ShadeLA design contest winners envision a cooler Los Angeles',
    href: 'https://bustler.net/news/10841/shadela-design-contest-winners-envision-a-cooler-los-angeles-literally',
    img: '/press/shadela-usc-today.jpg', // AEE's own photo, not the article's
    team: 'shade',
  },
];

// The STEP Phase 1 intro video (youtube RqNzIfIsV9Y) was taken off
// 2026-12-17 until the team confirms it can be shown publicly. To put it
// back: { date: '2026-10-07', outlet: 'YouTube', title: 'Calcarion: STEP
// Prize Phase 1 introduction', href: 'https://www.youtube.com/watch?v=RqNzIfIsV9Y',
// youtube: 'RqNzIfIsV9Y', team: 'step' }.

function teamsOf(item) {
  if (!item.team) return [];
  return Array.isArray(item.team) ? item.team : [item.team];
}

// Newest first. Ties keep the order above.
export function pressNewestFirst(list = PRESS) {
  return list
    .map((item, i) => ({ item, i }))
    .sort((a, b) => (b.item.date.localeCompare(a.item.date)) || (a.i - b.i))
    .map(({ item }) => item);
}

export function pressForTeam(key) {
  return pressNewestFirst(PRESS.filter((p) => teamsOf(p).includes(key)));
}

export function pressTeams(item) {
  return teamsOf(item);
}

// "May 21, 2026". Parsed as a local date so it never shows the day before.
export function formatPressDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
