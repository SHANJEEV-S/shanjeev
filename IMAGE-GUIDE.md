# Image Replacement Guide

Every visual on the site is a file you can swap without touching layout code.
Keep the **same filename** (or update the `src` in the listed page) and the **same aspect ratio** so crops stay correct.

> Every project now uses real screens. The placeholder mockups have been removed.
> Product screens show sample data only — replace people's names, addresses and real customer names before adding new ones.

## Your portrait

| File | Ratio | Used on |
|---|---|---|
| `assets/images/shanjeev-portrait-cutout.webp` | 1000×1122, **transparent background** | Home hero (full blend: no box, cobalt glow, bottom fades out). Keep the crop at chest height. |
| `assets/images/shanjeev-portrait-cutout.png` | Same, full quality | Master copy for LinkedIn, resume etc. Local only (git-ignored, not published). |
| `assets/images/shanjeev-portrait.webp` | 4:5 (960×1200) | About hero |
| `assets/images/shanjeev-portrait-square.webp` | 1:1 | Spare crop (not currently used) |

If the portrait file is ever missing, a striped placeholder appears automatically.

## Project covers — 4:3 (1600×1200)

| File | Project | Used on |
|---|---|---|
| `assets/images/assetiq-installation/cover.webp` | 01 AssetiQ 3.0 | Home, Work, case-study hero |
| `assets/images/assetiq-ecosystem/cover.webp` | 02 AssetiQ Ecosystem | Home, Work, case-study hero |
| `assets/images/friction/cover.webp` | 03 Friction | Home, Work, case-study hero |
| `assets/images/matrix/cover.webp` | 04 Matrix | Home, Work, case-study hero |

Covers are shown at 4:3 on the home page and cropped to 16:10 on case-study heroes. Keep key content centred.

## Mobile screens — AssetiQ 3.0 Installation (430×884, phone frame included)

Used in `projects/assetiq-installation.html` → *Key screens*. Replace with Figma exports at the same ratio (a frame is optional).

| File | Screen |
|---|---|

## Desktop screens — 16:10 (1600×1000)

| File | Page | Section |
|---|---|---|

Real screenshots can be `.webp`, `.png` or `.jpg`. Just change the extension in the `src`.
Prefer WebP at roughly 1600px wide for performance.

## Other

| File | Purpose |
|---|---|
| `assets/images/og-image.png` (1200×630) | Social share image |
| `assets/icons/favicon.svg` | Favicon (adapts to light/dark) |
| `assets/icons/apple-touch-icon.png` | iOS home-screen icon |

## AssetiQ 3.0 — real prototype screens

`assets/images/assetiq-installation/` holds real screens from the AssetiQ Install prototype (captured at 393×852, 2×, WebP), used on the Home card, Work page and case study.

| File | Screen |
|---|---|
| `cover.webp` | Cover (1600×1200): Home, Verify readings, Configure channels on phones |
| `01-home.webp` … `08-submitted.webp` | Core flow: Home, Jobs, Scan device, Install hardware, Configure channels, Verify readings, Sign off, Submitted |
| `09-job-rejected.webp` … `12-alerts.webp` | States and recovery: Job sent back, Enter IMEI, Site ready, Alerts |

Captured from local copies with sample data, with test buttons, placeholder text, real-looking addresses and the partner logo removed. The prototype itself was not changed. Replace a file with a newer export of the same size to update it.

## Matrix — real screens

Source JPGs live in `assets/Matrix/` (not deployed). Web versions are in `assets/images/matrix/`, recoloured from Friction blue to the Matrix brand mode (pink primary; chart categories that were pink moved to Matrix amber): 7 screens, `cover.webp` (Dashboard + Timeline) and `reuse-*.webp` component crops. The Login screen is left out because its marketing panel has a sample testimonial that could read as a real customer quote.

## Friction — Figma exports

Source PNGs live in `assets/Friction/` (not deployed). Web versions are in `assets/images/friction/`: `cover.webp` (cover frame on a soft background) plus crops of the Foundations, Colors, Typography, Spacing & Layout and Icon Library docs, and the Button, Input, Accordion and Navbar component sheets and the Button guide.

## AssetiQ Ecosystem — real product screens

The source export (about 1,000 screens, 767 MB) lives in `assets/AssetiQ Ecosystem/` and is kept out of git, so it is never published. 19 selected screens plus `cover.webp` are in `assets/images/assetiq-ecosystem/`, resized to 1600px wide. Every screen was re-framed with the TankiQ visual-twin rail and top bar so they read as one product. People’s names in headers and tables were replaced with “Alex Morgan”, real street addresses with “Sample address”, and real-brand customer names in Billing with Delta / Gamma Chemicals. Re-export through the same redaction step if a screen is swapped.
