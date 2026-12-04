---
name: "Soul Sync — Lavender Pastel Neomorphism"
description: "A tactile, colourful neomorphic wellness web design system built on soft pastel lavender surfaces, dual light/shadow extrusion, and dreamy pastel accents."
---

## Overview

Soul Sync is a personal wellness monitoring web application uniting Physical Health, Mental Health, and Daily Lifestyle into a soft, tactile, and colourful neomorphic experience. Built on a soothing **pastel lavender** canvas (`#EDE9F6`), cards, buttons, and mood bubbles appear gently extruded from the surface using dual highlights and shadows, while inputs and progress tracks sit softly recessed into the canvas.

The aesthetic blends **Neomorphism** (soft extruded containers, inset input wells, pillowy pill buttons, dual `#FFFFFF` / `#CFC8E2` shadows) with **Pastel Botanical Colour** (lavender-violet, pastel mint, buttercream gold, periwinkle sky, and rose-blush). Designed for laptop viewports (`1280px`), every screen feels plush, dimensional, and inviting.

## Colors

Soul Sync uses a soft pastel lavender base (`#EDE9F6`) with deep plum-charcoal ink (`#261F3D`) and vibrant pastel accents so neomorphic highlights and shadows read with effortless clarity.

```yaml
colors:
  primary: "#6D28D9"
  on-primary: "#FFFFFF"
  primary-container: "#DDD6FE"
  on-primary-container: "#3B0764"
  secondary: "#0369A1"
  on-secondary: "#FFFFFF"
  secondary-container: "#DBEAFE"
  on-secondary-container: "#1E3A8A"
  tertiary: "#FDE047"
  on-tertiary: "#261F3D"
  tertiary-container: "#FEF3C7"
  on-tertiary-container: "#78350F"
  error: "#BE185D"
  on-error: "#FFFFFF"
  error-container: "#FCE7F3"
  on-error-container: "#831843"
  coral: "#BE185D"
  on-coral: "#FFFFFF"
  coral-soft: "#FCE7F3"
  golden: "#B45309"
  on-golden: "#FFFFFF"
  golden-soft: "#FEF3C7"
  sky: "#0369A1"
  on-sky: "#FFFFFF"
  sky-soft: "#DBEAFE"
  mint: "#047857"
  on-mint: "#FFFFFF"
  mint-soft: "#D1FAE5"
  background: "#EDE9F6"
  on-background: "#261F3D"
  surface: "#EDE9F6"
  surface-dim: "#E0DAF0"
  surface-bright: "#F6F4FC"
  surface-container-lowest: "#F6F4FC"
  surface-container-low: "#E5E0F1"
  surface-container: "#EDE9F6"
  surface-container-high: "#F4F1FA"
  surface-container-highest: "#DDD6EC"
  on-surface: "#261F3D"
  on-surface-variant: "#554B73"
  outline: "#C8C0DC"
  outline-variant: "#DDD6EC"
  inverse-surface: "#261F3D"
  inverse-on-surface: "#EDE9F6"
  shadow: "#000000"
  scrim: "#000000"
```

## Typography

Soul Sync pairs **Playfair** (an expressive editorial serif) for display and headline moments with **Alata** (a clean, geometric sans-serif) for body copy, controls, and navigation, and **Red Hat Mono** for tabular wellness metrics, timestamps, and durations.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Playfair"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Playfair"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Alata"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Alata"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Alata"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0.15px
  body-md:
    fontFamily: "Alata"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Alata"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Alata"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.4px
  metric-lg:
    fontFamily: "Red Hat Mono"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  metric-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first **Fluid Grid** on `390px` viewports with `20px` horizontal page margins and a strict `4px` / `8px` spacing rhythm. Cards and form groups use `16px` (`gutter-md`) or `20px` internal padding and `12px`–`16px` gaps between siblings. Persistent bottom navigation (`72px` height) sits above safe-area padding on destination screens; content scrolls cleanly behind with matching bottom clearance (`pb-28`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy is established primarily through **tonal surface stepping** (`#FAF9F6` canvas → `#FFFFFF` cards → `#EFECE6` interactive pills) paired with subtle `1px` `outline-variant` (`#E5E5E5`) hairlines and soft ambient shadows. Interactive mood bubbles use bright radial gradients and diffused color glows to evoke warmth and tactile depth.

## Shapes

Generous, organic corner radii soften the airy canvas. Primary cards use `20px` (`lg`), buttons and inputs use `14px`–`16px` (`md`), and mood bubbles, pills, and floating action docks use `9999px` (`full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion is fluid, organic, and spring-inspired. Interactive taps respond within `120ms`, while mood bubble selections and screen transitions decelerate smoothly over `280ms`–`350ms`. Draggable emotion bubbles use subtle spring physics and scale feedback (`scale(1.08)` when selected). Honor `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  bubble-spring:
    duration: 350ms
    delay: 0ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, supportive, non-judgmental, and observant. Soul Sync reflects patterns gently ("Your sleep was shorter than usual" rather than "Sleep deficit detected"). Never present observations as medical diagnoses or claim correlation proves causation.
- **Capitalisation:** Sentence case for headings, questions, and supportive copy; concise verb-first labels for primary actions ("Enter My Personal Space", "Save Check-in", "Download Report").
- **Numbers & Dates:** Tabular monospace formatting (`7h 20m`, `2.1 L`, `84%`) for clarity at a glance.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
