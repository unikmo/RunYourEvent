import { mkdir, writeFile, cp } from 'node:fs/promises';
import { resolve } from 'node:path';
import { renderRedesign } from '../redesigned.mjs';
import { renderLegal, legalPaths } from '../legal.mjs';
import { robotsTxt, sitemapXml } from '../seo.mjs';

const target = resolve(process.argv[2] || './public-site');
const origin = process.env.SITE_ORIGIN || 'https://runyourevent.com';
await mkdir(target, { recursive: true });
await cp(new URL('../public/assets/', import.meta.url), resolve(target, 'assets'), {recursive:true});
await cp(new URL('../public/assets/favicon.svg', import.meta.url), resolve(target,'favicon.svg'));
await cp(new URL('../public/.htaccess', import.meta.url), resolve(target,'.htaccess'));
await mkdir(resolve(target,'de'),{recursive:true});
for (const [lang, file] of [['en', 'index.html'], ['de', 'de.html']]) {
  const html = renderRedesign(lang);
  if (html.includes('hello@') || html.includes('mailto:')) throw new Error('Public email remained in fallback homepage');
  await writeFile(resolve(target, file), html, 'utf8');
  if(lang==='de') await writeFile(resolve(target,'de','index.html'),html,'utf8');
}
for (const kind of ['imprint','privacy','terms']) {
  for (const lang of ['en','de']) {
    const html = renderLegal(kind, lang);
    const rel = legalPaths[kind][lang].replace(/^\//,'') + '.html';
    await writeFile(resolve(target, rel), html, 'utf8');
  }
}
await writeFile(resolve(target,'robots.txt'), robotsTxt(), 'utf8');
await writeFile(resolve(target,'sitemap.xml'), sitemapXml(origin), 'utf8');
await mkdir(resolve(target,'data'),{recursive:true});
await writeFile(resolve(target,'data','.htaccess'), 'Require all denied\n', 'utf8');
