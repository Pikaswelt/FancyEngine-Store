import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const ID_RE = /^[a-z0-9][a-z0-9-]{1,40}$/;
const NATIVE_KEYS = new Set(['media', 'countdown', 'discord']);
const DEFAULT_WIDGET_KEYS = new Set(['dock', 'system', 'calendar', 'label', 'clock', 'visualizer', 'weather']);
const BANNED_EXT = new Set(['.exe', '.dll', '.bat', '.cmd', '.ps1', '.msi', '.vbs', '.scr', '.com', '.pif', '.sh', '.jar']);
const WALLPAPER_EXT = new Set(['.jpg', '.jpeg', '.png', '.bmp', '.webp', '.gif', '.mp4', '.webm']);
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.bmp', '.webp', '.gif']);

const errors = [];
function fail(msg) { errors.push(msg); }

function walkFiles(dir, base = dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith('.')) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full, base));
    else if (ent.isFile()) out.push(path.relative(base, full).replaceAll('\\', '/'));
  }
  return out;
}

function isSafeRel(rel) {
  if (!rel || typeof rel !== 'string') return false;
  if (rel.startsWith('/') || rel.startsWith('\\') || rel.includes('..') || rel.includes(':')) return false;
  return true;
}

const widgetIds = new Set();
const widgetsDir = path.join(root, 'widgets');
if (fs.existsSync(widgetsDir)) {
  for (const ent of fs.readdirSync(widgetsDir, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const dir = path.join(widgetsDir, ent.name);
    const manifestPath = path.join(dir, 'widget.json');
    if (!fs.existsSync(manifestPath)) {
      fail(`widgets/${ent.name}: widget.json fehlt`);
      continue;
    }
    let m;
    try { m = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); }
    catch (e) { fail(`widgets/${ent.name}/widget.json: ungültiges JSON (${e.message})`); continue; }

    if (!ID_RE.test(m.id || '')) fail(`widgets/${ent.name}: ungültige id "${m.id}"`);
    if (m.id !== ent.name) fail(`widgets/${ent.name}: id "${m.id}" muss Ordnername entsprechen`);
    if (!m.name || typeof m.name !== 'string') fail(`widgets/${ent.name}: name fehlt`);
    if (!m.version || typeof m.version !== 'string') fail(`widgets/${ent.name}: version fehlt`);
    if (!m.description || typeof m.description !== 'string') fail(`widgets/${ent.name}: description fehlt`);
    if (!m.author || typeof m.author !== 'string') fail(`widgets/${ent.name}: author fehlt`);

    const files = walkFiles(dir);
    let totalBytes = 0;
    for (const rel of files) {
      const ext = path.extname(rel).toLowerCase();
      if (BANNED_EXT.has(ext)) fail(`widgets/${ent.name}/${rel}: Dateityp ${ext} ist nicht erlaubt`);
      totalBytes += fs.statSync(path.join(dir, rel)).size;
    }
    if (totalBytes > 2 * 1024 * 1024) fail(`widgets/${ent.name}: Gesamtgröße ${(totalBytes / 1024 / 1024).toFixed(2)} MB überschreitet Limit (2 MB)`);

    if (m.kind === 'native') {
      if (!NATIVE_KEYS.has(m.nativeKey)) fail(`widgets/${ent.name}: unbekannter nativeKey "${m.nativeKey}"`);
    } else if (m.kind === 'web') {
      const entry = m.entry || 'index.html';
      if (!isSafeRel(entry) || !fs.existsSync(path.join(dir, entry)))
        fail(`widgets/${ent.name}: entry "${entry}" fehlt oder ungültig`);
      if (m.width != null && (typeof m.width !== 'number' || m.width < 120 || m.width > 1200))
        fail(`widgets/${ent.name}: width muss zwischen 120 und 1200 liegen`);
      if (m.height != null && (typeof m.height !== 'number' || m.height < 80 || m.height > 1200))
        fail(`widgets/${ent.name}: height muss zwischen 80 und 1200 liegen`);
    } else {
      fail(`widgets/${ent.name}: kind muss "web" oder "native" sein`);
    }

    if (m.preview) {
      if (!isSafeRel(m.preview) || !fs.existsSync(path.join(dir, m.preview)))
        fail(`widgets/${ent.name}: preview "${m.preview}" fehlt`);
      else if (!IMAGE_EXT.has(path.extname(m.preview).toLowerCase()))
        fail(`widgets/${ent.name}: preview muss ein Bild sein`);
    }

    widgetIds.add(m.id);
  }
}

const layoutsDir = path.join(root, 'layouts');
if (fs.existsSync(layoutsDir)) {
  for (const ent of fs.readdirSync(layoutsDir, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const dir = path.join(layoutsDir, ent.name);
    const manifestPath = path.join(dir, 'layout.json');
    if (!fs.existsSync(manifestPath)) {
      fail(`layouts/${ent.name}: layout.json fehlt`);
      continue;
    }
    let m;
    try { m = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); }
    catch (e) { fail(`layouts/${ent.name}/layout.json: ungültiges JSON (${e.message})`); continue; }

    if (!ID_RE.test(m.id || '')) fail(`layouts/${ent.name}: ungültige id "${m.id}"`);
    if (m.id !== ent.name) fail(`layouts/${ent.name}: id "${m.id}" muss Ordnername entsprechen`);
    if (!m.name || typeof m.name !== 'string') fail(`layouts/${ent.name}: name fehlt`);
    if (!m.version || typeof m.version !== 'string') fail(`layouts/${ent.name}: version fehlt`);
    if (!m.description || typeof m.description !== 'string') fail(`layouts/${ent.name}: description fehlt`);
    if (!m.author || typeof m.author !== 'string') fail(`layouts/${ent.name}: author fehlt`);
    if (!m.widgets || typeof m.widgets !== 'object') fail(`layouts/${ent.name}: widgets-Objekt fehlt`);

    const files = walkFiles(dir);
    let totalBytes = 0;
    for (const rel of files) {
      const ext = path.extname(rel).toLowerCase();
      if (BANNED_EXT.has(ext)) fail(`layouts/${ent.name}/${rel}: Dateityp ${ext} ist nicht erlaubt`);
      totalBytes += fs.statSync(path.join(dir, rel)).size;
    }
    if (totalBytes > 16 * 1024 * 1024) fail(`layouts/${ent.name}: Gesamtgröße ${(totalBytes / 1024 / 1024).toFixed(2)} MB überschreitet Limit (16 MB)`);

    if (m.preview) {
      if (!isSafeRel(m.preview) || !fs.existsSync(path.join(dir, m.preview)))
        fail(`layouts/${ent.name}: preview "${m.preview}" fehlt`);
      else if (!IMAGE_EXT.has(path.extname(m.preview).toLowerCase()))
        fail(`layouts/${ent.name}: preview muss ein Bild sein`);
    }

    if (m.wallpaper) {
      if (m.wallpaper.file) {
        if (!isSafeRel(m.wallpaper.file) || !fs.existsSync(path.join(dir, m.wallpaper.file)))
          fail(`layouts/${ent.name}: wallpaper.file "${m.wallpaper.file}" fehlt`);
        else if (!WALLPAPER_EXT.has(path.extname(m.wallpaper.file).toLowerCase()))
          fail(`layouts/${ent.name}: wallpaper.file hat nicht erlaubte Endung`);
      } else if (m.wallpaper.url) {
        if (typeof m.wallpaper.url !== 'string' || !m.wallpaper.url.startsWith('https://'))
          fail(`layouts/${ent.name}: wallpaper.url muss mit https:// beginnen`);
      }
    }

    const reqWidgets = Array.isArray(m.requiredWidgets) ? m.requiredWidgets : [];
    for (const reqId of reqWidgets) {
      if (!widgetIds.has(reqId)) fail(`layouts/${ent.name}: requiredWidget "${reqId}" existiert nicht in widgets/`);
    }

    for (const wKey of Object.keys(m.widgets || {})) {
      if (DEFAULT_WIDGET_KEYS.has(wKey)) continue;
      if (NATIVE_KEYS.has(wKey)) {
        if (!reqWidgets.includes(wKey))
          fail(`layouts/${ent.name}: Widget "${wKey}" muss in requiredWidgets eingetragen sein`);
        continue;
      }
      if (wKey.startsWith('store:')) {
        const sid = wKey.slice('store:'.length);
        if (!reqWidgets.includes(sid))
          fail(`layouts/${ent.name}: Store-Widget "${wKey}" muss "${sid}" in requiredWidgets eintragen`);
        continue;
      }
      fail(`layouts/${ent.name}: unbekannter Widget-Schlüssel "${wKey}"`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Validierung fehlgeschlagen (${errors.length} Fehler):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`Validierung erfolgreich: ${widgetIds.size} Widgets, ${fs.existsSync(layoutsDir) ? fs.readdirSync(layoutsDir, { withFileTypes: true }).filter(d => d.isDirectory()).length : 0} Layouts.`);
