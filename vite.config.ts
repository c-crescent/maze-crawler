import { defineConfig, type Plugin } from 'vite';

/** Puts the script and styles inside index.html, so the built game is one file that opens anywhere. */
function oneFile(): Plugin {
  return {
    name: 'one-file',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const html = bundle['index.html'];
      if (!html || html.type !== 'asset') return;
      let page = String(html.source);
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type === 'chunk') {
          page = page.replace(new RegExp(`<script[^>]*src="[^"]*${name}"[^>]*></script>`), '');
          page = page.replace('</body>', () => `<script type="module">${file.code.replace(/<\/script/g, '<\\/script')}</script></body>`);
          delete bundle[name];
        } else if (name.endsWith('.css')) {
          page = page.replace(new RegExp(`<link[^>]*href="[^"]*${name}"[^>]*>`), () => `<style>${String(file.source)}</style>`);
          delete bundle[name];
        }
      }
      html.source = page;
    },
  };
}

export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 100_000 }, // the fonts go inside the one file too
  plugins: [oneFile()],
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
});
