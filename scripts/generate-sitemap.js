import fs from 'fs';
import path from 'path';

function generateSitemap() {
  const postsDir = path.join(process.cwd(), 'src/content/posts');
  let slugs = [];
  if (fs.existsSync(postsDir)) {
    slugs = fs.readdirSync(postsDir).filter(f => fs.statSync(path.join(postsDir, f)).isDirectory());
  }

  const today = new Date().toISOString().split('T')[0];

  let urls = `  <url>\n    <loc>https://jonahyian.github.io/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;

  const tabs = ['blog', 'projects', 'resume', 'contact'];
  tabs.forEach(tab => {
    urls += `  <url>\n    <loc>https://jonahyian.github.io/#/${tab}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  });

  slugs.forEach(slug => {
    urls += `  <url>\n    <loc>https://jonahyian.github.io/#/blog/${slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
  });

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`;

  const publicDir = path.join(process.cwd(), 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
  console.log(`[Sitemap] Generated public/sitemap.xml with ${1 + tabs.length + slugs.length} URLs`);
}

generateSitemap();
