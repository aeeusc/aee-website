// src/data/policy.js
//
// The Policy Consortium section on the homepage (added 2026-12-17). The
// section stays hidden until POLICY_TEAMS has at least one team, so the
// homepage never shows an empty heading.
//
// FIELDS (per team)
//   key      stable id
//   name     the team's name
//   focus    one or two sentences: what it works on. The team's own words.
//   lead     optional: { name, email }
//   img      optional: a photo in public/policy/, landscape
//   links    optional: [{ label, href }] — a paper, a comment letter, a talk

export const POLICY_DIRECTOR = {
  name: 'Ellis Fertig',
  title: 'Policy Consortium Director',
  email: 'efertig@usc.edu',
};

// One line under the section heading. The consortium's own words go here.
export const POLICY_INTRO = '';

export const POLICY_TEAMS = [];
