---
name: Sentinel Protocol
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#45464d'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#191c1e'
  on-tertiary-container: '#818486'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#e0e3e5'
  tertiary-fixed-dim: '#c4c7c9'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  code-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 20px
  margin-mobile: 16px
  margin-desktop: 40px
---

## Brand & Style

The design system is engineered for high-stakes environments where clarity, security, and precision are paramount. The brand personality is authoritative yet transparent, designed to instill confidence in AI safety researchers and risk compliance officers.

The design style is **Corporate / Modern** with a lean toward **Technical Precision**. It prioritizes information density and logical hierarchy over decorative flourishes. The visual language utilizes sharp edges, subtle tonal shifts, and rigorous alignment to create a sense of systematic reliability. This aesthetic reflects the rigorous nature of risk assessment, where every data point must be legible and every status indicator unambiguous.

## Colors

The palette is anchored in deep oceanic tones to provide a stable, "grounded" foundation. 

- **Primary (#0F172A):** Used for critical navigational elements, headers, and primary actions. It represents the "Source of Truth."
- **Secondary (#64748B):** Used for metadata, borders, and auxiliary text, providing necessary contrast without competing for attention.
- **Surface & Backgrounds:** Utilizes a range of Slate grays. The background is pure white or near-white (#F8FAFC) to ensure maximum readability of data-heavy tables.
- **Semantic Colors:** Success, Warning, and Danger colors are calibrated for high visibility against both light and dark backgrounds, serving as immediate visual cues for system health and risk levels.

## Typography

This design system utilizes **Inter** for all UI text to ensure maximum legibility and a clean, neutral character. 

- **Hierarchy:** Strong weight differentiation between headlines (Semi-Bold/Bold) and body text (Regular) is used to guide the eye through complex reports.
- **Data Tables:** For numerical data and log files, use `body-sm` or the `code-md` (JetBrains Mono) variant to ensure character alignment.
- **Labels:** Small caps or all-caps with increased letter spacing should be used for table headers and secondary category labels to distinguish them from interactive content.

## Layout & Spacing

The layout utilizes a **12-column fixed grid** for desktop, optimized for a maximum width of 1440px to prevent excessive eye travel across high-density data.

- **Rhythm:** An 8pt spacing system (with 4pt increments for micro-adjustments) ensures vertical consistency.
- **Density:** This system adopts a "High-Density" model. Gutters are kept tight (20px) to maximize screen real estate for charts and data grids.
- **Breakpoints:**
  - **Mobile (<768px):** 4-column fluid grid, 16px margins.
  - **Tablet (768px - 1024px):** 8-column fluid grid, 24px margins.
  - **Desktop (>1024px):** 12-column fixed grid, 40px margins.

## Elevation & Depth

To maintain a professional and "secure" feel, this design system avoids heavy shadows and floating elements. Depth is communicated through **Tonal Layers** and **Precise Outlines**.

- **Surface 0 (Background):** #F8FAFC - The base canvas.
- **Surface 1 (Cards/Containers):** #FFFFFF - Primary content areas, defined by a 1px border in #E2E8F0.
- **Surface 2 (Interaction):** #F1F5F9 - Used for hover states on list items or table rows.
- **Shadows:** Only a single "Global Shadow" level is permitted for active modals or dropdowns: `0px 4px 6px -1px rgba(15, 23, 42, 0.1), 0px 2px 4px -2px rgba(15, 23, 42, 0.05)`. This creates a subtle lift without feeling "soft."

## Shapes

The shape language is **Soft (0.25rem)**. This slight rounding provides a modern feel while maintaining the structural integrity and "seriousness" of a technical tool.

- **Inputs & Buttons:** 4px (0.25rem) radius.
- **Cards & Modals:** 8px (0.5rem) radius for larger containers to create a distinct visual grouping.
- **Status Pills:** Fully rounded (pill-shaped) to distinguish them from interactive buttons or input fields.

## Components

- **Buttons:** 
  - **Primary:** Navy background, white text. Solid, no gradient.
  - **Secondary:** White background, Slate border (1px), Navy text.
  - **States:** Hover should involve a slight darkening of the background (e.g., #0F172A to #1E293B).
- **Data Tables:** 
  - Rows should have a 1px bottom border (#F1F5F9). 
  - Alternating row stripes are discouraged; use a hover highlight state instead. 
  - Status indicators (Success/Warning/Danger) should be represented by a small colored dot next to the text label.
- **Input Fields:** 
  - 1px border (#CBD5E1) that transitions to Primary Navy on focus. 
  - Labels must always be visible (never use placeholder text as a label).
- **Status Chips:** 
  - Light background tint of the semantic color (e.g., Success background at 10% opacity) with a high-contrast text color of the same hue.
- **Cards:** 
  - Minimalist. Use a 1px border rather than a shadow to define the boundary. Title headers within cards should have a subtle bottom divider.
- **Risk Indicators:** 
  - Use a 4-step segmented bar or a radial gauge with the defined semantic colors to visualize risk scores immediately.