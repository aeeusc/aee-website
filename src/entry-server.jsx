/* eslint-disable react-refresh/only-export-components -- build-time entry, never hot-reloaded */
// Build-time prerender entry (added 2026-12-17 for search engines).
//
// The site is a client-rendered React app, so the HTML file Google downloads
// used to be an empty <div id="root">. scripts/prerender.mjs builds this file
// for Node, renders each public page to HTML once, and writes it into dist/.
// The browser then starts React as before and draws over it. Nothing here
// runs on a server; GitHub Pages still serves static files.
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { AppRoutes } from './App.jsx'

export { TEAMS } from './data/teams'
export { BOARD } from './pages/Home'
export { POLICY_SITE } from './data/policy'

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <AppRoutes />
    </StaticRouter>,
  )
}
