# Strømpris – reell timepris

Statisk, gratis nettside som viser reell timepris på strøm som trappegraf, med valgfri spotpris og vær.

## Kom i gang
```bash
npm install
npm run sync      # henter priser og vær til public/data (trenger nett)
npm run dev
npm test          # vitest
npm run typecheck
npm run build
```

## Drift (0 kr)
- `.github/workflows/sync-prices.yml` henter data kl. 13:20 norsk tid året rundt og committer til `public/data`.
- `.github/workflows/deploy.yml` bygger og publiserer til GitHub Pages (Settings → Pages → Source: GitHub Actions).

## Satser
Alle satser ligger i `src/config/powerConfig.ts`. Verifiser dem mot offisielle kilder (Skatteetaten, NVE, Regjeringen) ved årsskifte.
Spesielt: Norgespris er satt til 0,40 kr/kWh **eks. mva** i henhold til spesifikasjonen, så med mva blir den 0,50 kr/kWh.
