const canonicalPaths=['/','/imprint','/impressum','/privacy','/datenschutz','/terms','/agb','/de/'];

export function robotsTxt(){
 return [
  'User-agent: *',
  'Allow: /$',
  'Allow: /imprint',
  'Allow: /impressum',
  'Allow: /privacy',
  'Allow: /datenschutz',
  'Allow: /terms',
  'Allow: /agb',
  'Allow: /assets/',
  'Allow: /sitemap.xml',
  'Disallow: /admin/',
  'Disallow: /api/',
  'Disallow: /data/',
  'Disallow: /',
  '',
 ].join('\n');
}

export function sitemapXml(siteOrigin){
 const origin=new URL(siteOrigin).origin;
 const urls=canonicalPaths.map(path=>`  <url><loc>${origin}${path}</loc></url>`).join('\n');
 return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
