---
name: "GabuShop Design System"
description: "Modern, minimalist, high-whitespace Georgian e-commerce design system inspired by Apple Store, Aesop, and Linear — pure white (#FFFFFF), near-black (#111111), soft grey (#F5F5F5), and a single deep teal accent (#00534F)."
---

## Overview

GabuShop is a modern, minimalist Georgian online store built around calm clarity and personal fit. Inspired by the restraint of Apple Store, Aesop, Arc'teryx, and Linear, every screen removes visual noise—relying on generous white space, large confident Noto Sans Georgian typography, and clean product photography on soft `#F5F5F5` surfaces.

Personalization ("გერგება") is communicated subtly as a quiet text label with a small teal dot rather than loud badges or boxed cards.

## Colors

The palette is strictly restrained: pure white (`#FFFFFF`) canvas, near-black (`#111111`) primary typography, soft light-grey (`#F5F5F5`) product photography containers, quiet grey (`#5E5E5E`) secondary text, and a single deep teal accent (`#00534F`) reserved sparingly for the primary pill CTA and small fit indicators.

```yaml
colors:
  brand-teal: "#00534F"
  light:
    primary: "#00534F"
    on-primary: "#FFFFFF"
    primary-container: "#F5F5F5"
    on-primary-container: "#111111"
    secondary: "#111111"
    on-secondary: "#FFFFFF"
    secondary-container: "#F5F5F5"
    on-secondary-container: "#111111"
    error: "#B91C1C"
    on-error: "#FFFFFF"
    success: "#00534F"
    on-success: "#FFFFFF"
    background: "#FFFFFF"
    on-background: "#111111"
    surface: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F5F5"
    surface-container: "#EFEFEF"
    surface-container-high: "#E5E5E5"
    on-surface: "#111111"
    on-surface-variant: "#5E5E5E"
    outline: "#737373"
    outline-variant: "#E5E5E5"
  dark:
    primary: "#91D2CD"
    on-primary: "#003734"
    primary-container: "#1E2222"
    on-primary-container: "#F5F5F5"
    secondary: "#F5F5F5"
    on-secondary: "#111111"
    secondary-container: "#1E2222"
    on-secondary-container: "#F5F5F5"
    error: "#FCA5A5"
    on-error: "#450A0A"
    success: "#91D2CD"
    on-success: "#003734"
    background: "#111111"
    on-background: "#F5F5F5"
    surface: "#111111"
    surface-container-lowest: "#161616"
    surface-container-low: "#1C1C1C"
    surface-container: "#242424"
    surface-container-high: "#2E2E2E"
    on-surface: "#F5F5F5"
    on-surface-variant: "#A3A3A3"
    outline: "#737373"
    outline-variant: "#2A2A2A"
```

## Typography

All interface text uses **Noto Sans Georgian** with generous line heights (`1.18`–`1.25` for large display headings, `1.55` for body) so tall Georgian ascenders and descenders breathe comfortably.

```yaml
typography:
  display-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 60px
    fontWeight: 700
    lineHeight: 74px
    letterSpacing: -0.8px
  display-lg-mobile:
    fontFamily: "Noto Sans Georgian"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -0.4px
  headline-lg-mobile:
    fontFamily: "Noto Sans Georgian"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Noto Sans Georgian"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Noto Sans Georgian"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Noto Sans Georgian"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Noto Sans Georgian"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Noto Sans Georgian"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans Georgian"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Noto Sans Georgian"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Noto Sans Georgian"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens target `1440px` (`max-w-[1440px]`, `px-12`) with generous vertical rhythm (`gap-20` / `80px` between sections). Mobile screens target `390px` (`px-5`, `gap-12`). Separation is achieved exclusively through whitespace rather than borders or boxes.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 48px
```

## Elevation & Depth

Flat, shadowless surfaces. Product photography sits directly on `surface-container-low` (`#F5F5F5`) with zero borders and zero drop shadows.

## Shapes

Product image containers and hero media use `16px` (`rounded-lg`) corners. All buttons and filter chips are pill-shaped (`rounded-full`).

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

Subtle, calm opacity and color transitions (`150ms`) with no decorative motion.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

Minimal, calm Georgian copy. Product cards show only the product name and price (`389 ₾`), plus a quiet `• გერგება` text indicator where matched to the shopper's profile. Thin-stroke `Material Symbols Outlined` icons (`wght 250`).
