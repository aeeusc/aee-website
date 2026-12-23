// scripts/prerender.mjs — run by `npm run build` after `vite build`.
//
// Why (board meeting 2026-12-17): the site is a client-rendered React app, so
// the HTML Google downloaded for every page was the same empty shell with one
// title and one description. This renders each public page to real HTML at
// build time and writes it into dist/, with its own <title>, description,
// canonical link and structured data. React still starts in the browser and
// takes over as before.
//
// Pages are written as dist/about.html, dist/teams/wind.html and so on.
// GitHub Pages serves /about from about.html with no redirect, so the URLs
// do not change. Account pages (login, portal, ...) are left alone: they
// are not meant to be indexed and still load through 404.html.
//
// Adding a public page: add it to PAGES below and it lands in the sitemap too.

import { build } from 'vite'
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrOut = join(root, 'node_modules/.prerender')
const SITE = 'https://aeeusc.com'

await build({
  root,
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.jsx', outDir: ssrOut, emptyOutDir: true, copyPublicDir: false },
})
const { render, TEAMS, BOARD, POLICY_SITE } = await import(pathToFileURL(join(ssrOut, 'entry-server.js')).href)

const ORG_NAME = 'Association of Energy Engineers at USC'

const PAGES = [
  {
    path: '/',
    title: 'AEE at USC | Association of Energy Engineers',
    description: 'AEE at USC is the student hub for energy at the University of Southern California: nationally competing DOE design teams, the AEE Policy Consortium, speakers, and industry partners.',
    priority: '1.0',
  },
  {
    path: '/about',
    title: 'About | AEE at USC',
    description: 'What AEE at USC is: design teams that build, the AEE Policy Consortium, and industry access for students of every major at USC Viterbi.',
    priority: '0.8',
  },
  ...TEAMS.map((t) => ({
    path: `/teams/${t.slug}`,
    title: `${t.title} | AEE at USC`,
    description: `${t.tagline}. ${t.national ? 'A national U.S. Department of Energy competition team' : 'A campus and local project team'} at AEE, USC.`,
    priority: '0.7',
  })),
  {
    path: '/interest',
    title: 'Join AEE | AEE at USC',
    description: 'Join AEE at USC. Open to all majors, no experience needed.',
    priority: '0.6',
  },
  {
    path: '/contact',
    title: 'Contact | AEE at USC',
    description: 'Contact AEE at USC about partnerships, sponsorship, speaking, or press.',
    priority: '0.5',
  },
  { path: '/privacy', title: 'Privacy Policy | AEE at USC', description: 'How aeeusc.com handles your data.', priority: '0.2' },
  { path: '/terms', title: 'Terms | AEE at USC', description: 'Terms of use for aeeusc.com.', priority: '0.2' },
]

// Structured data for the homepage: the organization, its board, and who
// funds it. Google uses this, along with LinkedIn, press and other sites
// that say the same things, to decide whether to show a knowledge panel.
// It cannot be switched on from here.
function homeJsonLd() {
  const org = {
    '@type': 'Organization',
    '@id': `${SITE}/#org`,
    name: ORG_NAME,
    alternateName: ['AEE at USC', 'AEE USC', 'AEE'],
    url: `${SITE}/`,
    logo: `${SITE}/icon-512.png`,
    image: `${SITE}/og-card.png`,
    description: PAGES[0].description,
    foundingDate: '2024',
    sameAs: [
      'https://www.instagram.com/aeeusc',
      'https://www.linkedin.com/company/association-of-energy-engineers-usc/',
    ],
    parentOrganization: { '@type': 'CollegeOrUniversity', name: 'University of Southern California', url: 'https://www.usc.edu/' },
    funder: [
      { '@type': 'GovernmentOrganization', name: 'U.S. Department of Energy', url: 'https://www.energy.gov/' },
      { '@type': 'Organization', name: 'National Laboratory of the Rockies', url: 'https://www.nlr.gov/' },
      { '@type': 'Organization', name: 'The Metropolitan Water District of Southern California', url: 'https://www.mwdh2o.com/' },
    ],
    subOrganization: [
      { '@type': 'Organization', name: 'AEE Policy Consortium', url: POLICY_SITE },
    ],
    member: BOARD.map((b) => ({
      '@type': 'OrganizationRole',
      roleName: b.r,
      member: {
        '@type': 'Person',
        name: b.n,
        jobTitle: `${b.r}, ${ORG_NAME}`,
        sameAs: [b.li, b.ig].filter(Boolean),
      },
    })),
  }
  return { '@context': 'https://schema.org', '@graph': [org, { '@type': 'WebSite', url: `${SITE}/`, name: 'AEE at USC', publisher: { '@id': `${SITE}/#org` } }] }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function setHead(html, page) {
  const url = `${SITE}${page.path === '/' ? '/' : page.path}`
  const swaps = [
    [/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`],
    [/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(page.description)}$2`],
    [/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`],
    [/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(page.title)}$2`],
    [/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(page.description)}$2`],
    [/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`],
    [/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(page.title)}$2`],
    [/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${esc(page.description)}$2`],
  ]
  for (const [re, to] of swaps) {
    if (!re.test(html)) throw new Error(`prerender: head tag not found for ${re}`)
    html = html.replace(re, to)
  }
  return html
}

const template = await readFile(join(dist, 'index.html'), 'utf8')
if (!template.includes('<div id="root"></div>')) throw new Error('prerender: <div id="root"></div> not found in dist/index.html')

for (const page of PAGES) {
  let html = setHead(template, page)
  if (page.path === '/') {
    // Replaces the smaller Organization block written by hand in index.html.
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">${JSON.stringify(homeJsonLd()).replace(/</g, '\\u003c')}</script>`)
  }
  html = html.replace('<div id="root"></div>', `<div id="root">${render(page.path)}</div>`)
  const file = page.path === '/' ? join(dist, 'index.html') : join(dist, `${page.path.slice(1)}.html`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}

// The sitemap now comes from PAGES, so a new team is listed without anyone
// editing it by hand.
const today = new Date().toISOString().slice(0, 10)
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`).join('\n')}
</urlset>
`)

await rm(ssrOut, { recursive: true, force: true })
console.log(`prerender: ${PAGES.length} pages written, sitemap updated`)
