---
name: The Technical Minimalist
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1b1b1b'
  on-surface-variant: '#4c4546'
  inverse-surface: '#303030'
  inverse-on-surface: '#f1f1f1'
  outline: '#7e7576'
  outline-variant: '#cfc4c5'
  surface-tint: '#5e5e5e'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1b1b1b'
  on-primary-container: '#848484'
  inverse-primary: '#c6c6c6'
  secondary: '#585f6c'
  on-secondary: '#ffffff'
  secondary-container: '#dce2f3'
  on-secondary-container: '#5e6572'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1b1b1b'
  on-tertiary-container: '#848484'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2e2e2'
  primary-fixed-dim: '#c6c6c6'
  on-primary-fixed: '#1b1b1b'
  on-primary-fixed-variant: '#474747'
  secondary-fixed: '#dce2f3'
  secondary-fixed-dim: '#c0c7d6'
  on-secondary-fixed: '#151c27'
  on-secondary-fixed-variant: '#404754'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c6'
  on-tertiary-fixed: '#1b1b1b'
  on-tertiary-fixed-variant: '#474747'
  background: '#f9f9f9'
  on-background: '#1b1b1b'
  surface-variant: '#e2e2e2'
typography:
  h1:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  h2:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  h3:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  xs: 8px
  sm: 16px
  md: 24px
  lg: 32px
  xl: 64px
  container_max: 768px
---

## Brand & Style

This design system is built for clarity and intellectual rigor. It targets a developer-centric audience that values efficiency, information density, and aesthetic restraint. The personality is "quietly confident"—avoiding visual noise to let the content serve as the primary interface.

The style is a refined **Minimalism** blended with **Modern Corporate** influences seen in high-end dev-tools. It relies on perfect alignment, generous whitespace, and a strict adherence to a monochromatic palette. The emotional response should be one of focus, calmness, and professional reliability.

## Colors

The palette is strictly monochromatic to ensure the UI recedes into the background. 

- **Light Mode:** High-contrast black on white for maximum readability. Secondary text uses a neutral grey to establish hierarchy without introducing hue.
- **Dark Mode:** A deep charcoal background (#0f0f0f) reduces eye strain while maintaining a "true dark" aesthetic. Text flips to pure white or light grey.
- **Accents:** Accent colors are used sparingly, restricted to functional elements like primary buttons or active states. 

Hairline dividers should utilize the lowest contrast possible while remaining visible to define container boundaries without adding visual weight.

## Typography

The design system utilizes **Inter** for all text to achieve a systematic, utilitarian feel. 

- **Headlines:** Set in SemiBold with tighter letter-spacing to create a "blocky" and impactful look for titles.
- **Body:** Standardized at 16px for optimal long-form reading, utilizing a generous 1.6 line height to prevent fatigue.
- **Labels:** Small caps or uppercase labels are used for metadata (e.g., dates, categories) to provide a distinct visual texture compared to body prose.
- **System Fallbacks:** Always include `system-ui` to ensure the UI feels native to the user's operating system.

## Layout & Spacing

The layout follows a **Fixed Grid** model centered on the page, optimized for reading. The primary content container is constrained to a maximum width of 768px to maintain ideal line lengths for typography.

The spacing rhythm is strictly 8-point based:
- **Margins:** 32px or 24px for external container padding.
- **Gaps:** 16px between related elements within a card; 32px between sections.
- **Whitespace:** Use whitespace as a structural tool rather than lines whenever possible to keep the interface "airy."

## Elevation & Depth

This design system avoids traditional shadows to maintain a flat, modern aesthetic. Depth is communicated through **Low-contrast outlines** and **Tonal shifts**.

- **Surface Tiers:** In light mode, surfaces are white. In dark mode, cards can use a slightly lighter grey (#1a1a1a) than the background to indicate elevation.
- **Dividers:** 1px hairline strokes define sections.
- **Hover States:** Only upon interaction should a "very subtle" shadow appear. Use a blur of 10px-15px with a very low opacity (e.g., `rgba(0,0,0,0.05)` in light mode) to suggest the element has been lifted toward the user.

## Shapes

The shape language is controlled and geometric. A consistent **8px border radius** is applied to all primary UI elements, including cards, buttons, and input fields. 

This specific radius provides a "soft-modern" look that bridges the gap between the clinical feel of sharp corners and the playfulness of hyper-rounded corners. Smaller elements like tags or badges should maintain this same radius to ensure a cohesive visual rhythm.

## Components

The components in this design system emphasize functional minimalism:

- **Cards:** Defined by a 1px hairline border. No default shadow. Hovering triggers the subtle elevation change mentioned in Section 5.
- **Buttons:** 
  - *Primary:* Solid background (Black in light mode, White in dark mode) with inverted text.
  - *Secondary:* 1px border with transparent background.
- **Inputs:** Minimalist bottom-border or subtle 1px wrap. Focus states utilize a 1px solid black (or white) outline.
- **Lists:** Clean rows separated by hairline dividers. Icons, if used, should be 20px stroke-based (not filled) to match the typography weight.
- **Code Blocks:** For a developer-friendly blog, code blocks should use a slightly offset background color (e.g., #f9f9f9 or #161616) and a monospaced font like JetBrains Mono or SF Mono.
- **Navigation:** Simple text links with a low-opacity underline or color shift on hover.