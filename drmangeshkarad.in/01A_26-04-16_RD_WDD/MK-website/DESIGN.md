# Design Brief: Dr. Mangesh Karad Political Leadership Platform

## Tone & Differentiation
Premium statesman aesthetic. Authoritative, refined, dignified. Orange/green/purple palette signals energy, growth, and leadership authority. Elegant gradient accents (never overused) create premium finishes without kitsch. Strong typographic hierarchy through Poppins (display) and Inter (body) establishes clear information architecture.

## Color Palette

| Token | Light OKLCH | Dark OKLCH | Semantic Use |
| --- | --- | --- | --- |
| **Primary (Purple)** | `0.38 0.13 270` | `0.72 0.12 270` | Leadership authority, nav active states, primary CTAs |
| **Secondary (Green)** | `0.55 0.14 145` | `0.62 0.13 145` | Growth, inclusive initiatives, secondary CTAs |
| **Accent (Orange)** | `0.65 0.20 45` | `0.72 0.18 45` | Energy, innovation, highlights, hover states |
| **Background** | `0.98 0 0` | `0.14 0 0` | Page background |
| **Foreground** | `0.18 0 0` | `0.95 0 0` | Body text |
| **Card** | `0.99 0.01 0` | `0.19 0 0` | Elevated surfaces, sections |
| **Muted** | `0.92 0.02 0` | `0.23 0.01 0` | Disabled states, secondary text |

## Typography
- **Display**: Poppins Bold, 700 weight, letter-spacing -0.02em for hero/headings
- **Body**: Inter Regular, 400 weight, 1.6 line-height for readability
- **Sizes**: H1 48px/56px (hero), H2 32px, H3 24px, Body 16px, Small 14px
- **Hierarchy**: Extreme contrast (bold headings, light body text) creates political dignity

## Elevation & Depth
- **Header**: Sticky, bg-card, border-b-border, shadow-subtle (2px elevation)
- **Hero**: Full-width gradient background (purple→orange), card-based image placeholder, text overlaid left-aligned
- **Sections**: Alternating bg-background / bg-muted/10 creates subtle rhythm
- **Cards**: bg-card + shadow-elevated for depth

## Structural Zones

| Zone | Light BG | Dark BG | Border | Shadow | Purpose |
| --- | --- | --- | --- | --- | --- |
| **Header (sticky)** | card | card/19 | border-b | shadow-subtle | Navigation anchor, always visible |
| **Hero** | gradient (primary→secondary) | gradient (primary→secondary) | none | none | Leadership statement, emotional anchor |
| **Content Sections** | background / muted-10 | background / muted-5 | none | none | Editorial layout, rhythmic breathing |
| **Footer** | card | card/19 | border-t | subtle | Contact/links anchor |

## Spacing & Rhythm
- **Grid**: 8px base unit. Multiples: 8, 16, 24, 32, 48
- **Header padding**: 16px vertical, 24px horizontal (compact anchor)
- **Hero section**: 80px vertical padding (desktop), 48px (tablet), 32px (mobile)
- **Content margins**: 48px between major sections

## Component Patterns
- **Nav items**: Poppins 500, 14px, hover:text-accent with transition-smooth, active:text-primary + underline
- **Buttons**: Rounded-sm (8px), font-600, padding 12px 24px, hover scales slightly (1.02x)
- **Links**: text-accent, underline-offset-2, hover:text-primary
- **Images**: rounded-md (10px), subtle shadow for depth

## Motion
- **Transitions**: 300ms cubic-bezier(0.4, 0, 0.2, 1) for all interactive states
- **Entrance**: fade-in 400ms on load, slide-up 400ms for hero content
- **Hover**: 150ms accent color shift on links/buttons, no bounce

## Responsive Breakpoints
- **Mobile**: 320px–640px (single column, hamburger nav)
- **Tablet**: 641px–1024px (2-column layout, compact spacing)
- **Desktop**: 1025px+ (full layout, 48px+ section margins)

## Constraints & Anti-Patterns
- ✗ No full-page background gradients (use section-level only)
- ✗ No rainbow palettes or competing accent colors
- ✗ No bounce/playful animations (political dignity)
- ✗ No serif fonts except in logo/branding (use Poppins + Inter exclusively)
- ✓ Always use OKLCH color tokens, never raw hex
- ✓ Text contrast ≥ 7:1 for accessibility (verified in light/dark)
- ✓ Hover states animated smoothly (no instant color shifts)

## Signature Detail
Elegant gradient accent used sparingly: hero section background transitions from purple (authority) through green (growth) to orange (innovation) at 135° angle. This single gradient encodes the leadership philosophy — authority grounded in inclusive growth toward innovation.
