## Einreichung für den FancyEngine Store

- [ ] **Typ:** Widget / Layout (zutreffendes stehen lassen)
- [ ] **ID / Ordnername:** `widgets/<id>/` oder `layouts/<id>/`
- [ ] **Beschreibung:** Kurz erklären, was das Widget oder Layout bietet.

### Checkliste
- [ ] Ordnername entspricht der `id` im Manifest (`kleinbuchstaben-und-bindestriche`)
- [ ] Keine ausführbaren Dateien (`.exe`, `.dll`, `.bat`, `.ps1`, …)
- [ ] `node scripts/validate.mjs` lokal ohne Fehler ausgeführt (optional – läuft auch automatisch im PR)
- [ ] `catalog.json` wird nach dem Merge automatisch aktualisiert
