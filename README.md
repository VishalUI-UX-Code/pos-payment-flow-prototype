# POS Payment Flow Prototype

Clickable HTML/CSS/JS prototype of the **POS Payment Flow (Cart Items + Order Summary)** from the POS Works Figma file, in desktop (1440 × 1024) and mobile (390 × 844) versions.

- `public/desktop/`: Cart → Choose Payment Method → Cash Payment → Processing → Creating Receipt → Printing → Receipt Options
- `public/mobile/`: the same flow, plus a number keypad for Cash In

Each screen has its own URL hash (for example `#cash-800` or `#receipt-options`). Add `?capture=1` to render a screen at its exact Figma frame size with animations turned off.

## Run locally

```bash
cd public && python3 -m http.server 5173
```

Then open http://localhost:5173/.

## Deploy

Static assets on Cloudflare Workers:

```bash
npx wrangler deploy
```

Text rendering is tuned for SF Pro in Chrome on macOS.
