import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { render } from '../content.mjs';

const target = resolve(process.argv[2] || './public-site');
const operator = { name: 'PlanetHike OÜ', address: 'Järvevana tee 9, 11314 Tallinn, Estonia', contact: 'hello@runyourevent.com' };
await mkdir(target, { recursive: true });
for (const [lang, file] of [['en', 'index.html'], ['de', 'de.html']]) {
  const text = lang === 'de' ? 'Schreib uns eine E-Mail' : 'Email us about your project';
  const html = render(lang, 'corporate', '', operator).replace(
    /<form method="post" action="\/enquiry">[\s\S]*?<\/form>/,
    `<p><a class="button" href="mailto:hello@runyourevent.com">${text}</a></p>`,
  );
  if (html.includes('<form method="post"')) throw new Error('Public enquiry form was not replaced');
  await writeFile(resolve(target, file), html, 'utf8');
}
