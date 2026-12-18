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
  'Student-run energy and infrastructure policy at USC: policy teams, speakers, and the Policy Consortium summit.';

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
  { name: 'Ernest Moniz', role: 'Former U.S. Secretary of Energy' },
  { name: 'Nobuo Tanaka', role: 'Former Executive Director, International Energy Agency' },
  { name: 'Claudine Schneider', role: 'Former U.S. Representative, Rhode Island' },
];

export const POLICY_TEAMS = [];
