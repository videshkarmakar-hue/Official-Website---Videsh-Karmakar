#!/usr/bin/env node
/**
 * Builds a static, shareable page for every app in the catalog:
 *   dist/apps/<slug>.html
 *
 * Link-preview crawlers (WhatsApp, Telegram, Discord, X, Slack, iMessage)
 * do not run JavaScript, so each app needs its own HTML document with its
 * own Open Graph title, description and image. The page itself loads the
 * normal SPA bundle; the app resolves the path and opens that slot.
 *
 * Run automatically from `npm run build`; also supports `--manifest` which
 * writes the app list used to render the per-app preview images.
 */
import {readFile, writeFile, mkdir, rm, access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const SITE_URL = (process.env.SITE_URL || 'https://videshkarmakarlive.vercel.app').replace(/\/$/, '');

export const slugify = (name, fallbackId = 'app') => {
  const base = String(name ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || fallbackId;
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const exists = async (file) => {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
};

const loadApps = async () => {
  const outfile = path.join(root, '.tmp-portfolio-data.mjs');
  await build({
    entryPoints: [path.join(root, 'src/data/portfolioData.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'silent',
  });
  const module = await import(`${pathToFileURL(outfile).href}?v=${Date.now()}`);
  await rm(outfile, {force: true});
  const apps = module.PORTFOLIO_DATA?.developedApps ?? module.developedApps ?? [];
  return apps.filter((app) => app && app.appName);
};

const setMeta = (html, attr, key, value) => {
  const pattern = new RegExp(
    `<meta\\s+${attr}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']\\s+content=["'][\\s\\S]*?["']\\s*/?>`,
    'g'
  );
  return html.replace(pattern, `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`);
};

const pageTitle = (app) => {
  const platform = String(app.category ?? '').split('·')[0].trim();
  return platform ? `${app.appName} — ${platform} App by Videsh Karmakar` : `${app.appName} — Videsh Karmakar`;
};

const pageDescription = (app) => {
  const parts = [app.tagline, String(app.description ?? '').replace(/\s+/g, ' ')]
    .map((part) => (part ? String(part).trim() : ''))
    .filter(Boolean);
  let text = parts.join(' — ');
  if (text.length > 200) text = `${text.slice(0, 197).trimEnd()}…`;
  return text || `${app.appName} by Videsh Karmakar.`;
};

const apps = await loadApps();

if (process.argv.includes('--manifest')) {
  const manifest = apps.map((app) => ({
    slug: slugify(app.appName, app.id),
    appName: app.appName,
    category: app.category,
    tagline: app.tagline ?? '',
    description: String(app.description ?? '').replace(/\s+/g, ' ').trim(),
  }));
  await writeFile(path.join(root, '.tmp-apps.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`wrote .tmp-apps.json (${manifest.length} apps)`);
  process.exit(0);
}

const template = await readFile(path.join(distDir, 'index.html'), 'utf8');
const outDir = path.join(distDir, 'apps');
await mkdir(outDir, {recursive: true});

const written = [];
for (const app of apps) {
  const slug = slugify(app.appName, app.id);
  const title = pageTitle(app);
  const description = pageDescription(app);
  const url = `${SITE_URL}/apps/${slug}`;
  const imagePath = `/og/apps/${slug}.jpg`;
  const hasImage = await exists(path.join(root, 'public', imagePath));
  const image = `${SITE_URL}${hasImage ? imagePath : '/og-image.jpg?v=3'}`;

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${escapeHtml(url)}" />`
  );
  html = setMeta(html, 'name', 'description', description);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', description);
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'property', 'og:image', image);
  html = setMeta(html, 'property', 'og:image:secure_url', image);
  html = setMeta(html, 'property', 'og:image:alt', title);
  html = setMeta(html, 'property', 'og:image:type', 'image/jpeg');
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', description);
  html = setMeta(html, 'name', 'twitter:image', image);
  html = setMeta(html, 'name', 'twitter:image:alt', title);

  await writeFile(path.join(outDir, `${slug}.html`), html, 'utf8');
  written.push(`${slug}${hasImage ? '' : ' (site image)'}`);
}

console.log(`generated ${written.length} app pages: ${written.join(', ')}`);
