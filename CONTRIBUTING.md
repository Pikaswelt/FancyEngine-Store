# Eigene Widgets & Layouts per Pull Request einreichen

Jedes Widget und jedes Layout in diesem Repository erscheint nach dem Merge in `main` **automatisch** im **Store**-Tab von FancyEngine.

## 1. Eigenes Widget einreichen (`widgets/<id>/`)

Lege einen Ordner `widgets/<meine-id>/` an (`id` nur Kleinbuchstaben `a-z`, Ziffern `0-9` und `-`) mit:

1. `widget.json`:
```json
{
  "id": "mein-widget",
  "name": "Mein Widget",
  "version": "1.0.0",
  "kind": "web",
  "entry": "index.html",
  "width": 300,
  "height": 180,
  "interactive": true,
  "author": "DeinName",
  "description": "Kurze Beschreibung deines Widgets.",
  "tags": ["community", "tool"]
}
```
2. `index.html` (plus optionale `.css` / `.js` / Bilddateien im selben Ordner, Gesamtgröße max. 2 MB).

### Verfügbare Theme-Variablen in Web-Widgets
FancyEngine injiziert automatisch die aktuellen Design-Einstellungen als CSS-Variablen in dein Widget:
- `--fe-accent` – aktuelle Akzentfarbe (z. B. `#38C6F4`)
- `--fe-font` – eingestellte Schriftart
- `--fe-text` – gewählte Widget-Schriftfarbe
- `--fe-bg` – gewählte Widget-Hintergrundfarbe (inkl. Deckkraft)
- `--fe-bg-opacity` – Hintergrund-Deckkraft (`0` bis `1`)

## 2. Eigenes Layout einreichen (`layouts/<id>/`)

Tipp: In FancyEngine kannst du im **Store**-Tab direkt auf **„Eigenes Layout exportieren“** klicken – FancyEngine erzeugt dir einen fertigen Ordner mit `layout.json` und aktuellem Wallpaper!

Alternativ manuell unter `layouts/<mein-layout>/`:
1. `layout.json` mit `id`, `name`, `version`, `author`, `description`, `theme`, `widgets`, `requiredWidgets` und optional `preview` + `wallpaper` (`{ "file": "wallpaper.png" }` oder `{ "url": "https://..." }`, max. 16 MB).
2. Alle verwendeten optionalen Store-Widgets (z. B. `"media"`, `"countdown"`, `"discord"`, `"pomodoro"`) in `requiredWidgets` aufführen – FancyEngine lädt sie beim Anwenden automatisch mit herunter.

## 3. Prüfen & Pull Request öffnen

```bash
node scripts/validate.mjs
```

Danach Pull Request auf `main` öffnen. Die GitHub Action prüft dein Paket automatisch; nach dem Merge aktualisiert sich `catalog.json` vollautomatisch.
