// src/data/policy.js
//
// The AEE Policy Consortium band on the homepage. Reworked 2026-12-17 after
// the board meeting: the section is always shown, it is bigger than the
// other sections, and every link in it goes to the consortium's own site
// (uscpolicy.com). This site lists the consortium; it does not duplicate it.
//
// POLICY_TEAMS fields (optional; cards appear once there is at least one)
//   key      stable id
//   name     the team's name
//   focus    one sentence: what it works on, in the team's words
//   img      optional photo in public/policy/, landscape
//   href     optional: the team's page on uscpolicy.com

export const POLICY_NAME = 'AEE Policy Consortium';
export const POLICY_SITE = 'https://uscpolicy.com';

export const POLICY_DIRECTOR = {
  name: 'Ellis Fertig',
  title: 'Policy Consortium Director',
  email: 'efertig@usc.edu',
};

export const POLICY_INTRO =
  'Student-run energy and infrastructure policy at USC, with policy teams, speakers, and the Policy Consortium summit.';

// The summit's tracks, as listed on uscpolicy.com (September 2026).
export const POLICY_TRACKS = [
  'Energy Policy',
  'Infrastructure Investment',
  'AI & National Competitiveness',
  'Climate & Resilience',
  'Industrial Policy & Manufacturing',
  'Cities & Transportation',
];

// Speakers AEE has brought to USC (list from the 2026-12-17 board meeting).
// `img` is optional: a square photo in public/speakers/, cleared for use.
export const SPEAKERS = [
  // Portraits are cropped from AEE's own event photos (Drive, 2026-12-18).
  // Moniz's portrait was supplied by Kev (2026-12-18); Tanaka's is cropped
  // from AEE's speaker graphic.
  { name: 'Tom Steyer', href: 'https://en.wikipedia.org/wiki/Tom_Steyer', role: 'Climate activist, business leader, philanthropist', img: '/speakers/steyer-portrait.jpg', event: 'Oct 12, 2026' },
  { name: 'Ernest Moniz', href: 'https://www.energy.gov/contributors/dr-ernest-moniz', role: '13th U.S. Secretary of Energy', img: '/speakers/moniz-portrait.jpg', event: 'Nov 16, 2026' },
  // No photo until Jainam sends a headshot; the card shows initials.
  { name: 'Anil Sardana', href: 'https://www.adanienergysolutions.com/about-us/board-of-directors/anil-sardana', role: 'Managing Director, Adani Power and Adani Energy Solutions', event: 'Oct 19, 2026' },
  { name: 'Nobuo Tanaka', href: 'https://en.wikipedia.org/wiki/Nobuo_Tanaka', role: 'Former Executive Director, International Energy Agency', img: '/speakers/tanaka-portrait.jpg', event: 'Nov 9, 2026' },
  { name: 'Claudine Schneider', href: 'https://history.house.gov/People/Listing/S/SCHNEIDER,-Claudine-(S000136)/', role: 'Former U.S. Representative, Rhode Island', img: '/speakers/schneider-portrait.jpg', event: 'Oct 5, 2026' },
];

export const POLICY_TEAMS = [];

// Shown under the Policy band until POLICY_TEAMS has entries (2026-12-22),
// so the section has real photos instead of placeholder team cards.
export const POLICY_PHOTOS = [
  { src: '/photos/policy-panel.webp', caption: 'AEE policy panel', pos: '50% 45%' },
  { src: '/photos/steyer-fireside.webp', caption: 'Fireside chat with Tom Steyer', pos: '50% 72%' },
];
