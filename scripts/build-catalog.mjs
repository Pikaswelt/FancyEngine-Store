import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');

// Erst streng validieren
execFileSync(process.execPath, [path.join(import.meta.dirname, 'validate.mjs')], { stdio: 'inherit' });

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function walkFiles(dir, base = dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith('.')) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full, base));
    else if (ent.isFile()) out.push(path.relative(base, full).replaceAll('\\', '/'));
  }
  return out.sort();
}

function collectFiles(prefix, dir) {
  return walkFiles(dir).map(rel => {
    const full = path.join(dir, rel);
    return {
      path: `${prefix}/${rel}`,
      relative: rel,
      size: fs.statSync(full).size,
      sha256: sha256File(full),
    };
  });
}

const widgets = [];
const widgetsDir = path.join(root, 'widgets');
if (fs.existsSync(widgetsDir)) {
  for (const ent of fs.readdirSync(widgetsDir, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const dir = path.join(widgetsDir, ent.name);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'widget.json'), 'utf8'));
    const prefix = `widgets/${ent.name}`;
    widgets.push({
      id: manifest.id,
      name: manifest.name,
      version: manifest.version || '1.0.0',
      kind: manifest.kind,
      nativeKey: manifest.nativeKey || null,
      entry: manifest.entry || null,
      width: manifest.width || 300,
      height: manifest.height || 180,
      interactive: manifest.interactive !== false,
      official: Boolean(manifest.official),
      author: manifest.author || 'Community',
      description: manifest.description || '',
      glyph: manifest.glyph || '\uE74C',
      tags: Array.isArray(manifest.tags) ? manifest.tags : [],
      preview: manifest.preview ? `${prefix}/${manifest.preview}` : null,
      manifest: `${prefix}/widget.json`,
      files: collectFiles(prefix, dir),
    });
  }
}
widgets.sort((a, b) => Number(b.official) - Number(a.official) || a.name.localeCompare(b.name, 'de'));

const layouts = [];
const layoutsDir = path.join(root, 'layouts');
if (fs.existsSync(layoutsDir)) {
  for (const ent of fs.readdirSync(layoutsDir, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const dir = path.join(layoutsDir, ent.name);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'layout.json'), 'utf8'));
    const prefix = `layouts/${ent.name}`;
    layouts.push({
      id: manifest.id,
      name: manifest.name,
      version: manifest.version || '1.0.0',
      official: Boolean(manifest.official),
      author: manifest.author || 'Community',
      description: manifest.description || '',
      tags: Array.isArray(manifest.tags) ? manifest.tags : [],
      preview: manifest.preview ? `${prefix}/${manifest.preview}` : null,
      requiredWidgets: Array.isArray(manifest.requiredWidgets) ? manifest.requiredWidgets : [],
      hasWallpaper: Boolean(manifest.wallpaper && (manifest.wallpaper.file || manifest.wallpaper.url)),
      accent: manifest.theme?.accent || '#38C6F4',
      manifest: `${prefix}/layout.json`,
      files: collectFiles(prefix, dir),
    });
  }
}
layouts.sort((a, b) => Number(b.official) - Number(a.official) || a.name.localeCompare(b.name, 'de'));

const catalog = {
  schemaVersion: 1,
  updated: new Date().toISOString(),
  repo: 'Pikaswelt/FancyEngine-Store',
  widgets,
  layouts,
};

fs.writeFileSync(path.join(root, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
console.log(`catalog.json erzeugt: ${widgets.length} Widgets, ${layouts.length} Layouts.`);
