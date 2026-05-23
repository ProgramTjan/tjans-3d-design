# Tjans 3D Design

Eenvoudig kamers indelen voor binnenhuisarchitectuur — teken in 2D, bekijk direct in 3D.

## Starten

```bash
npm install
npm run dev
```

Open daarna `http://localhost:5173`.

## Wat werkt nu (v0.1)

- 2D grondplan met raster en snap-to-grid
- Muur-tool: klik start → klik eind
- Selectie-tool: muur selecteren en verwijderen
- Live 3D-weergave (orbit camera)
- NL / EN taalwissel

## Standalone app (later)

De app start als **webapp** (snel ontwikkelen, overal testen). Voor een **losse desktop-app** voegen we later [Tauri](https://tauri.app/) toe:

- Zelfde React-codebase, geen herschrijven
- Klein installatiebestand, geen browser-tab nodig
- Bestanden lokaal openen/opslaan via native dialogs

Web blijft handig voor updates en delen; Tauri geeft de “echte app”-ervaring voor hobby én pro.

## Structuur

```
src/
  components/
    editor/     # 2D grondplan (SVG)
    view3d/     # Three.js scene
    layout/     # Shell, toolbar
  store/        # Zustand state
  types/        # FloorPlan datamodel
  i18n/         # NL + EN vertalingen
```

## Roadmap

1. Deuren en ramen in muren
2. Project opslaan/laden (JSON)
3. Oppervlakte per kamer
4. Tauri desktop wrapper
5. Export (screenshot, PDF)

## Tech

- React + TypeScript + Vite
- React Three Fiber + Three.js
- Zustand
- i18next
