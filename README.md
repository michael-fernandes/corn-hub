# Cascade Corn

Volcano ski mountaineering trip planner for the PNW. Vite + React + TypeScript, no backend.

The page hits `api.weather.gov` directly from the browser, scores each volcano's published routes for corn-skiing potential on a given date, and works backwards from the corn window to recommend trailhead start times.

## Develop

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # static output in dist/
```

## Project layout

```
src/
  main.tsx              entry
  App.tsx               root component, owns state
  styles.css            design system (Fraunces + JetBrains Mono, topo aesthetic)
  volcanoes.ts          volcano + route registry
  lib/
    types.ts            shared types
    nws.ts              api.weather.gov fetch, hourly map, hourKey
    sun.ts              sunrise/sunset
    ascent.ts           climb-rate model with altitude falloff
    model.ts            corn model, peak corrections, scoring
    format.ts           fmtTime / fmtDate / windDirText
    analysis.ts         orchestration (fetch → analyze → score for every volcano)
  components/
    Header.tsx
    Controls.tsx
    StatusBar.tsx
    DebugPanel.tsx      in-page error log, mobile-friendly
    ResultsList.tsx
    VolcanoRow.tsx      accordion item
    RouteDetail.tsx     per-route plan + hourly table
    WindArrow.tsx
  hooks/
    useDebugLog.ts      window error/rejection traps + log state
```

## Deploy

Static output — drop `dist/` on Cloudflare Pages, Netlify, Vercel, GitHub Pages, etc.

## What this is not

- Not an avalanche forecast. Always check NWAC.us.
- Not a substitute for route research. Aspect/elevation pairs are sketches.
- Not real-time weather. NWS gridpoint is a forecast, not a nowcast.
