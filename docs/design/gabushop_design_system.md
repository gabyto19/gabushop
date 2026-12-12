---
name: "GabuShop (GabuShop) Commerce"
description: "Clean, multilingual Georgian-first multi-category e-commerce design system with deep Aegean teal accents, neutral slate surfaces, and Noto Sans Georgian typography."
---

## Overview

GabuShop (GabuShop) is a modern, trustworthy multi-category online marketplace built for shoppers in Georgia, spanning clothing, electronics, car parts, motorcycle parts, kids, pets, and home goods. The interface balances warm, approachable retail clarity with precision utility for vehicle fitment and personal sizing profiles.

The visual language is **Clean Modern Retail**: generous whitespace, crisp 12px rounded cards, restrained use of a single deep Aegean teal primary accent (`#005454` in light mode, `#84D4D3` in dark mode), and clear semantic status indicators for stock, vehicle compatibility, and order progress. Georgian (`ქარ`) is the primary interface language, with Russian (`Рус`) and English (`Eng`) supported without layout breakage—buttons, navigation links, and card titles accommodate longer Georgian words cleanly.

## Colors

The palette pairs a deep **Aegean Teal** primary accent with crisp neutral surfaces and subtle cool-gray borders. Light mode uses bright `#FFFFFF` cards over a `#F7FAF9` canvas; dark mode uses deep `#101414`–`#1C2020` neutrals (never pure `#000000`) to prevent text halation.

- **Primary:** Deep Aegean Teal for primary CTAs, active navigation, and price/fitment highlights.
- **Neutrals:** Cool slate-tinted grays for surfaces, cards, dividers, and secondary text.
- **Semantic:** Distinct green (`success`), amber (`warning`), and crimson (`error`) tokens reserved strictly for stock status, vehicle fitment badges ("Fits your car: Yes / No / Unknown"), and order states.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#005454"
    on-primary: "#FFFFFF"
    primary-container: "#0D6E6E"
    on-primary-container: "#9DEDEC"
    secondary: "#476363"
    on-secondary: "#FFFFFF"
    secondary-container: "#CAE9E8"
    on-secondary-container: "#183535"
    tertiary: "#743C1D"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCB"
    on-tertiary-container: "#532205"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7FAF9"
    on-background: "#181C1C"
    surface: "#F7FAF9"
    surface-dim: "#D7DBDA"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F4F3"
    surface-container: "#EBEEEE"
    surface-container-high: "#E6E9E8"
    surface-container-highest: "#E0E3E2"
    on-surface: "#181C1C"
    surface-variant: "#DAE5E4"
    on-surface-variant: "#3E4948"
    outline: "#6E7979"
    outline-variant: "#BEC9C8"
    inverse-surface: "#2D3131"
    inverse-on-surface: "#EEF1F0"
    inverse-primary: "#84D4D3"
  dark:
    primary: "#84D4D3"
    on-primary: "#003737"
    primary-container: "#0D6E6E"
    on-primary-container: "#9DEDEC"
    secondary: "#AECCCC"
    on-secondary: "#183535"
    secondary-container: "#324E4E"
    on-secondary-container: "#CAE9E8"
    tertiary: "#FFB692"
    on-tertiary: "#532205"
    tertiary-container: "#915332"
    on-tertiary-container: "#FFD8C6"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101414"
    on-background: "#E0E3E2"
    surface: "#101414"
    surface-dim: "#0B0F0F"
    surface-bright: "#363A3A"
    surface-container-lowest: "#0B0F0F"
    surface-container-low: "#181C1C"
    surface-container: "#1C2020"
    surface-container-high: "#272B2B"
    surface-container-highest: "#313635"
    on-surface: "#E0E3E2"
    surface-variant: "#3E4948"
    on-surface-variant: "#BEC9C8"
    outline: "#889392"
    outline-variant: "#3E4948"
    inverse-surface: "#E0E3E2"
    inverse-on-surface: "#2D3131"
    inverse-primary: "#016A6A"
```

## Typography

Typography is anchored by **Noto Sans Georgian** for headlines and UI copy, paired with **Noto Sans** for Latin/Cyrillic fallback and **JetBrains Mono** for SKUs, VIN codes, order numbers, and tabular price equivalents. Because Georgian script has tall ascenders and descenders (Mkhedruli), line heights are generous (`1.25`–`1.5`) to prevent vertical clipping.

```yaml
typography:
  display-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Noto Sans Georgian"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Noto Sans Georgian"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Noto Sans Georgian"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  headline-md-mobile:
    fontFamily: "Noto Sans Georgian"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Noto Sans Georgian"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Noto Sans Georgian"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Noto Sans Georgian"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

A mobile-first **8px spacing scale** (with a `4px` micro-step) governs all padding, gaps, and layout rhythm. Mobile screens (`390px`) use `16px` horizontal page gutters (`page-margin-mobile`) and single-column or 2-column product grids with zero horizontal overflow. Desktop screens (`1440px`) center content within a `1360px` max-width container with `24px`–`32px` gutters and a 12-column grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin-mobile: 16px
  page-margin-desktop: 32px
```

## Elevation & Depth

Surfaces rely primarily on **tonal layering** (`surface` → `surface-container-lowest` for cards → `surface-container-low` for secondary panels) paired with subtle `1px` `outline-variant` hairlines. Interactive product cards and floating popovers/drawers use a soft ambient shadow (`0 4px 16px rgba(0, 20, 20, 0.06)`) on light mode and tonal contrast on dark mode. Avoid heavy drop shadows or frosted glass blurs.

## Shapes

Cards, product thumbnails, and modal containers use a friendly **12px (`md`)** corner radius. Inputs, buttons, and chips use **8px (`DEFAULT`)** for crisp alignment, while status pills and avatars use `full` (`9999px`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and functional: hover/focus state changes complete in `120ms`, while drawers and modals decelerate smoothly over `240ms`. Animate `transform`, `opacity`, and `background-color` only. Respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Helpful, clear, and transparent—especially when explaining why garage or profile data improves fitment and size recommendations.
- **Multilingual-first:** Georgian (`ქართული`) is the primary UI copy, with a visible language switcher (`ქარ / Рус / Eng`) in the header. Keep button and badge labels concise so Georgian words never wrap awkwardly.
- **Currency:** Display prices primarily in Georgian Lari (`₾`, e.g., `249.00 ₾`) with an optional muted USD equivalent (`≈ $92.00`) in tabular numerals.
- **Actions:** Use clear verb phrases (`კალათაში დამატება` / Add to cart, `შეკვეთის გაფორმება` / Place order, `ავტომობილის დამატება` / Add vehicle).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Drawer** → `@components/drawer.html` — `drawer-left`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Skeleton** → `@components/skeleton.html` — `skeleton-text`, `skeleton-card`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toast** → `@components/toast.html` — `toast-success`
