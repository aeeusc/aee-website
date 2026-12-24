// npm run build:preview -> dist-preview, for aeeusc.com/preview only.
// noindex, routes on the #, and shows the marked placeholder slots. Copy the
// result into /preview on the gh-pages branch; the main site is not touched.
import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'

process.env.VITE_PREVIEW = '1'
process.env.VITE_SHOW_PLACEHOLDERS = '1'
await build({ base: '/preview/', build: { outDir: 'dist-preview', emptyOutDir: true } })

const HEAD = `<meta name="robots" content="noindex, nofollow">
<script>
/* Preview build only: this copy routes on the #, so in-page links
   (#news, #board, #teams) would be read as pages. Turn them into a
   scroll on the homepage instead, however they arrive. */
(function () {
  function fix() {
    var m = location.hash.match(/^#([A-Za-z][\\w-]*)$/);
    if (!m) return;
    var id = m[1];
    history.replaceState(null, '', location.pathname + '#/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    var tries = 0;
    (function scroll() {
      var el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else if (tries++ < 20) setTimeout(scroll, 150);
    })();
  }
  window.addEventListener('hashchange', fix);
  fix();
})();
</script>`
const file = 'dist-preview/index.html'
const html = await readFile(file, 'utf8')
await writeFile(file, html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${HEAD}`))
