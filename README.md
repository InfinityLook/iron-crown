# Iron Crown (Medieval Grand Strategy PWA)

Kompletní startovní kostra PWA hry **Iron Crown** připravená pro **GitHub Pages** a následné zabalení do **Google Play (TWA)**.

## Jak spustit lokálně
Protože hra používá ES moduly (`type="module"`) a `fetch()` pro JSON soubory, spusť ji přes lokální HTTP server (např. VS Code Live Server nebo `python -m http.server 8000`).

## Nasazení na GitHub Pages
1. Nahraj obsah složky `iron-crown/` do svého GitHub repozitáře.
2. V **Settings → Pages** zapni GitHub Pages pro hlavní větev.
3. Pro TWA na Google Play doplň ikony do `assets/icons/` a svůj SHA-256 otisk do `.well-known/assetlinks.json`.
