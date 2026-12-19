# Tagaza UI design

Design source for Tagaza, the AI collections agent for Pakistani shopkeepers, tutors and academies. It looks like a paper *khata* register: cream paper, ink text, a vermilion pen for what is owed.

These files were exported from two Claude Design canvases:

| Folder | What it is | Live canvas |
| --- | --- | --- |
| `screens/` | The main design: 11 screens end to end, plus an overview flow | https://claude.ai/artifact/CThhWNHiYfEXtjs6eVXPLs |
| `prototype/` | The earlier clickable prototype and product blueprint (problem, flow, data, build plan) | https://claude.ai/artifact/NG3ctykaiM1cyZR3TihrUB |

Each `*.dc.html` file is one artboard. `canvas.json` in each folder lists the artboards, their titles and their positions on the canvas. The files load the canvas runtime (`./support.js`), so they render inside the Design canvas, not as standalone pages. Use them as the reference markup and copy for building the Next.js screens.

## Palette

| Role | Hex |
| --- | --- |
| Ink (primary text, rules) | `#1B1A2E` |
| Ink, secondary | `#4A4768` |
| Ink, deep surface | `#2C2A47` |
| Paper (background) | `#FBF6EA` |
| Paper, shaded | `#F2EADB` |
| Ruled line | `#CFC6B0` |
| Ruled line, strong | `#BDB190` |
| Vermilion (owed, primary action) | `#D2381F` |
| Vermilion, dark (hover, pressed) | `#B02A14` |
| Vermilion tint | `#F4C9C0` |
| Haldi highlight (warnings) | `#F6E2B0` on `#4A3200` |

Corners are square throughout.

## Fonts

- **Archivo** (variable width and weight): headings and UI text
- **IBM Plex Mono** (400, 500, 600): amounts, dates, ledger figures
- **Noto Naskh Arabic** (700): Urdu text

All three load from Google Fonts.

## Screens (`screens/`)

| # | File | Screen |
| --- | --- | --- |
| 00 | `Main.dc.html` | End to end flow (overview) |
| 01 | `Landing.dc.html` | Landing page |
| 02 | `Auth.dc.html` | Sign up / log in |
| 03 | `Onboard-type.dc.html` | Onboarding: business type |
| 04 | `Onboard-agent.dc.html` | Onboarding: how much freedom the agent gets |
| 05 | `Desk.dc.html` | Desk (home) |
| 06 | `QuickAdd.dc.html` | Quick-add bar and its states |
| 07 | `Register.dc.html` | Register (list of people) |
| 07b | `Register-states.dc.html` | Register: empty and plan-limit states |
| 08 | `Person.dc.html` | Person detail and ledger |
| 09a | `Agent-approve.dc.html` | Agent: messages waiting for your OK |
| 09b | `Agent-replies.dc.html` | Agent: replies from customers |
| 09c | `Agent-log.dc.html` | Agent: activity log |
| 10 | `Settings.dc.html` | Settings: agent and business |
| 11 | `Plans.dc.html` | Plans and usage |

## Prototype (`prototype/`)

| File | What it is |
| --- | --- |
| `Main.dc.html` | Clickable app prototype |
| `Plan.dc.html` | Product blueprint: problem, flow, data model, build plan |
