---
name: "W Daniel Vivero Ejido — Huertos Urbanos PDC"
description: "Warm editorial botanical and architectural digest design system for a plant nursery, landscaping, and urban gardening brand in Playa del Carmen, Mexico."
---

## Overview

W Daniel Vivero Ejido — Huertos Urbanos PDC embodies a warm editorial botanical & architectural digest aesthetic. Designed for homeowners, architects, and urban gardeners in Playa del Carmen, the interface pairs generous limestone whitespace with crisp white product cards, deep forest green authority, and earthy terracotta accents. Every surface feels calm, tactile, and curated—never cluttered or transactional.

## Colors

The palette is anchored by a warm limestone cream ground (`#F7F5F0`), crisp white elevated cards (`#FFFFFF`), and sand secondary chips (`#EFECE4`). Deep forest green (`#1F4D36`) carries primary actions and the hero header, while terracotta (`#B86B35`) highlights the interactive garden calculator and warm accents. Charcoal ink (`#1B241E`) ensures high-contrast legibility.

```yaml
colors:
  forest-green: "#1F4D36"
  terracotta: "#B86B35"
  limestone: "#F7F5F0"
  sand: "#EFECE4"
  charcoal: "#1B241E"
  pure-white: "#FFFFFF"
  light:
    primary: "#1F4D36"
    on-primary: "#FFFFFF"
    primary-container: "#E2EDE6"
    on-primary-container: "#053823"
    secondary: "#914C18"
    on-secondary: "#FFFFFF"
    secondary-container: "#EFECE4"
    on-secondary-container: "#1B241E"
    surface: "#F7F5F0"
    on-surface: "#1B241E"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F1EC"
    surface-container: "#EFECE4"
    surface-container-high: "#E4E2DD"
    on-surface-variant: "#414943"
    outline: "#717972"
    outline-variant: "#C8C6C2"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
```

## Typography

A modern geometric sans-serif (**Plus Jakarta Sans**) drives the entire editorial hierarchy, pairing tight, confident display headings with airy, legible body copy and tabular numerals for pricing and garden measurements. **Spline Sans Mono** is reserved for technical measurements and SKU codes when needed.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.8px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a centered max-width container (`max-w-7xl`, 1280px) on desktop with 32px horizontal padding and a 4-column product grid, collapsing to a 2-column product grid with 16px horizontal padding on mobile (`390px`). A strict 8px spacing rhythm (with 4px half-steps) keeps cards, filter bars, and calculator controls aligned.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal contrast between the warm limestone ground (`#F7F5F0`) and crisp white cards (`#FFFFFF`), reinforced by soft ambient elevation shadows (`0 8px 28px rgba(27,36,30,0.06)`). Avoid harsh borders; use subtle `outline-variant` hairlines only for inputs and dividers.

## Shapes

Generous, organic-modern 16px (`rounded-lg`) corners define cards, modals, and calculator panels, while 12px (`rounded-md`) frames nested inputs and buttons, and `rounded-full` shapes category pills, badges, and the circular brand emblem.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, tactile, and unhurried. Interactive hover and chip selection transitions settle within 150ms, while product detail modals and the quote cart drawer enter with a smooth 250ms deceleration curve.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All UI labels, product titles, botanical care notes, and microcopy are strictly in Spanish (Mexican Spanish tailored to Playa del Carmen / Riviera Maya). Tone is warm, knowledgeable, and practical—guiding customers clearly on sun exposure, watering, and square-meter substrate calculations without jargon. Currency is formatted in Mexican pesos (`$1,250 MXN` or `$450`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Drawer** → `@components/drawer.html` — `drawer-left`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
