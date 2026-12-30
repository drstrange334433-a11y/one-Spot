---
name: "OneSpot Tools"
description: "Clean, fast, friendly utility design system for OneSpot Tools — everyday web tools in one clutter-free workspace."
---

## Overview

**OneSpot Tools** is a fast, approachable utility platform where students, job seekers, freelancers, shopkeepers, and everyday users get things done without friction or account walls. The visual direction is **Modern Utility Minimalism**: generous white space, crisp 1px borders, soft ambient elevation, and color-coded category tiles that make 30+ tools scannable in seconds.

- **Personality:** Clean, modern, friendly, and fast — never cluttered, never intimidating.
- **Polarity:** Light mode default (`#F8FAFC` canvas, `#FFFFFF` elevated cards), with a paired deep-slate dark mode (`#0F172A` / `#131B2E`) toggled from the shared header.
- **Directionality:** English only, Left-to-Right (`dir="ltr"`).

## Colors

The palette anchors on **Indigo (`#4F46E5`)** for primary actions and **Cyan (`#06B6D4`)** as a crisp secondary accent, set against cool slate neutrals (`#F8FAFC` background, `#FFFFFF` surface, `#0F172A` text). Category colors are reserved exclusively for icon tiles and category headers so the overall page remains calm and legible.

- **Primary (`#4F46E5` / hover `#4338CA`):** Primary buttons, active navigation states, focus rings, and links.
- **Accent (`#06B6D4`):** Subtle highlights and secondary badges.
- **Category Icon Tiles:** Links (`#4F46E5`), PDF (`#DC2626`), Image (`#16A34A`), Text (`#D97706`), Utilities (`#0891B2`), AI (`#7C3AED`).
- **Status:** Success (`#16A34A`), Warning (`#D97706`), Error (`#DC2626`) — used strictly for validation, status badges, and feedback.

```yaml
colors:
  accent: "#06B6D4"
  success: "#16A34A"
  warning: "#D97706"
  error: "#DC2626"
  cat-links: "#4F46E5"
  cat-links-tint: "#EEF2FF"
  cat-pdf: "#DC2626"
  cat-pdf-tint: "#FEF2F2"
  cat-image: "#16A34A"
  cat-image-tint: "#F0FDF4"
  cat-text: "#D97706"
  cat-text-tint: "#FFFBEB"
  cat-utilities: "#0891B2"
  cat-utilities-tint: "#ECFEFF"
  cat-ai: "#7C3AED"
  cat-ai-tint: "#F5F3FF"
  light:
    primary: "#4F46E5"
    primary-hover: "#4338CA"
    on-primary: "#FFFFFF"
    primary-container: "#EEF2FF"
    on-primary-container: "#1D00A5"
    background: "#F8FAFC"
    on-background: "#0F172A"
    surface: "#FFFFFF"
    on-surface: "#0F172A"
    surface-subtle: "#F1F5F9"
    muted: "#475569"
    border: "#E2E8F0"
    outline: "#94A3B8"
  dark:
    primary: "#8582FF"
    primary-hover: "#A4A1FF"
    on-primary: "#0F0069"
    primary-container: "#1D00A5"
    on-primary-container: "#E2DFFF"
    background: "#0B1120"
    on-background: "#EEF0FF"
    surface: "#131B2E"
    on-surface: "#EEF0FF"
    surface-subtle: "#1E293B"
    muted: "#A3ABC4"
    border: "#283044"
    outline: "#6F778E"
```

## Typography

**Inter** is used across all headings, UI controls, and body copy for crisp legibility at every size. Display and section headings scale down cleanly on mobile (`390px`), while body text stays at `16px` (`14px` for compact metadata and helper text).

```yaml
typography:
  headline-lg:
    fontFamily: "Inter"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md-mobile:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

Desktop (`1440px`) uses a centered max-width container (`1200px` / `max-w-7xl`) with `32px` horizontal page padding and a 12-column responsive grid. Mobile (`390px`) uses a fluid single-column or 2-column compact grid with `16px` horizontal page padding. All spacing follows a strict `4px` / `8px` grid rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  section-lg: 64px
  page-margin: 32px
  page-margin-mobile: 16px
```

## Elevation & Depth

Cards sit on `#FFFFFF` surfaces with a crisp `1px` `#E2E8F0` border and a subtle ambient shadow (`0 4px 16px rgba(15, 23, 42, 0.06)`). Avoid heavy drop shadows or glassmorphism blurs on content cards. Interactive cards elevate slightly on hover via border tinting toward primary.

## Shapes

Friendly, consistent rounded geometry: `16px` radius on cards and panels, `12px` radius on buttons and form inputs (`min-height: 44px` for buttons, `48px` for inputs), and full pill (`9999px`) for filter chips and status badges.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and crisp. Hover and focus transitions resolve within `120ms`; drawers and panels enter smoothly in `200ms` with deceleration. No decorative looping animations.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, helpful, and plain-spoken. Tell users what a tool does in one clear sentence; never use marketing buzzwords or placeholder Latin.
- **Capitalisation:** Sentence case for headings, buttons, and descriptions; title case for tool names (e.g., `Compress PDF`, `Link Shortener`, `QR Code Generator`).
- **Action Labels:** Clear verb-first or outcome-first labels (`Shorten link`, `Compress PDF`, `Log in`, `Open tool`).
- **Privacy & Trust:** Remind users clearly when tools run locally in their browser (`Most files stay on your device`) and when an account is optional.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
