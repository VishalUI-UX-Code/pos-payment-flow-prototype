# XY POS Prototype

Clickable HTML/CSS/JS prototypes built 1:1 from the POS Works Figma file. The site opens on the desktop POS homepage. A floating settings button at the bottom left has two switches:

- **Version:** **Design** (the Figma colours) or **QA** (the POS change-environment flow re-coloured with the live POS dev app's colours). Add `?version=qa` or `?version=design` to any link to pick one.
- **Device:** **Desktop** or **Phone**. Both switches keep you on the current screen.

| Path | What it is |
|---|---|
| `/home/` | Desktop POS homepage. The ⇄ button opens the "Switch to" environment menu, and choosing Clienteling opens it in a new tab. |
| `/clienteling/` | The Clienteling new-tab page: an "Opening Clienteling" loader, then the Clienteling home (a 390px mobile UI centred on desktop). |
| `/phone/` | Phone POS app in an iPhone mockup: Home → ⇄ → Switch to sheet → Opening → Clienteling. |
| `/desktop/` | Desktop payment flow: Cart → Payment → Cash → loaders → Receipt Options. |
| `/mobile/` | Phone payment flow, in the same iPhone mockup. |
| `/all.html` | Links to every prototype. |

Each screen has its own hash, for example `/phone/#switch-env` or `/desktop/#cash-800`. Add `?capture=1` to render a screen at its exact Figma frame size, with no mockup, no animation and no settings button.

## Run locally

```bash
python3 -m http.server 5173 --directory public
```

## Deploy

Static assets on Cloudflare Workers:

```bash
npx wrangler deploy
```

Text rendering is tuned for SF Pro in Chrome on macOS. The Clienteling brand font (GA) is substituted with Jost.
