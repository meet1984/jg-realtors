Real Estate Website Design System (DESIGN.md)

1. Creative Vision & Design Philosophy

This design system blends Editorial Luxury (calm whitespace, magazine-style photography, refined serif typography) with Conversion-First Proptech (effortless search, clear data hierarchy, mobile-first usability). The goal is to evoke trust, architectural warmth, and exclusivity without overwhelming the buyer.

2. Color Theory & The 60-30-10 Ratio

To maintain visual harmony and prevent photography from clashing with the UI, all pages strictly follow the 60-30-10 Color Rule:

60% Dominant (Canvas & Whitespace): Neutral, warm tones that act as a gallery wall so property photography stands out.

30% Secondary (Structure & Authority): Deep, grounding hues used for navigation, headers, footers, and secondary cards to establish trust and stability.

10% Accent (Action & Prestige): High-contrast, saturated tones reserved strictly for primary CTAs, price highlights, and active states.

Primary Palette: "Architectural Warmth" (Recommended)

Psychological Intent: Warmth, grounded luxury, and financial trust.

Role

Ratio

Color Name

Hex Code

Usage

Dominant

60%

Warm Alabaster

#F8F7F4

Page backgrounds, card surfaces, whitespace

Surface Alt

—

Pure White

#FFFFFF

Elevated property cards, modals, search bars

Secondary

30%

Deep Slate Forest

#1A2B2C

Headers, footers, primary text, dark feature bands

Muted Text

—

Architectural Grey

#5C6768

Subtitles, metadata, secondary labels

Accent

10%

Burnished Terracotta

#C86D51

Primary CTAs ("Book a Tour"), active pins, badges

Accent Hover

—

Deep Clay

#A8553B

Hover/active states for primary buttons

Alternative Curated Palettes

If you want a different brand personality, swap the tokens above with one of these proven 60-30-10 real estate combinations:

Classic Luxury (Trust & Wealth): 60% Soft Ivory #F5F5F5 | 30% Midnight Navy #14213D | 10% Champagne Gold #C5A059

Modern Urban (Minimalist & Tech): 60% Crisp White #FFFFFF | 30% Charcoal #222831 | 10% Electric Cobalt #0057FF

CSS Custom Properties (Design Tokens)

:root {
  /* 60% Dominant */
  --bg-primary: #F8F7F4;
  --bg-surface: #FFFFFF;
  --border-subtle: #E5E2DC;

  /* 30% Secondary */
  --color-secondary: #1A2B2C;
  --text-primary: #1A2B2C;
  --text-muted: #5C6768;

  /* 10% Accent */
  --color-accent: #C86D51;
  --color-accent-hover: #A8553B;

  /* Semantic States */
  --status-available: #2E7D32;
  --status-pending: #D97706;
  --status-sold: #991B1B;
}

Dark Mode Adaptation

When supporting dark mode, invert the 60% and 30% roles while slightly desaturating the 10% accent to prevent eye strain:

60% Dominant: Deep Charcoal #111617

30% Secondary: Elevated Slate #1C2526

10% Accent: Soft Terracotta #D98266

3. Typography System (3-Register Strategy)

Top real estate platforms separate emotion, usability, and data using three distinct typographic roles:

Display / Headings (Prestige & Emotion): Playfair Display or Cormorant Garamond (Serif)

Use for: Hero headlines, property titles, neighborhood spotlights.

UI & Body (Clarity & Readability): Plus Jakarta Sans or Inter (Sans-Serif)

Use for: Navigation, descriptions, forms, buttons, filters.

Data & Specs (Precision): JetBrains Mono or IBM Plex Mono (Monospace, tabular numbers)

Use for: Prices ($1,450,000), square footage (2,400 SQ FT), bed/bath counts, and mortgage calculators.

Type Scale

Hero H1: clamp(2.5rem, 5vw, 4.5rem) | Line-height: 1.1

Section H2: clamp(1.75rem, 3vw, 2.75rem) | Line-height: 1.2

Card Title H3: 1.25rem | Line-height: 1.3

Body Copy: 1rem (16px) | Line-height: 1.6

Data/Labels: 0.875rem (14px) | Letter-spacing: 0.04em (Uppercase for tags)

4. Layout & Page Templates

A. Homepage Template (Single-Purpose Hero)

Above the Fold: Full-bleed architectural photography with a subtle dark scrim (rgba(26, 43, 44, 0.35)) so the 60-30-10 balance holds. Feature one clear headline and one unified floating search bar (Buy / Rent / Location / Price).

Trust Strip: Immediately below the hero, display key metrics (e.g., 500+ Verified Listings, 98% Client Satisfaction, Zero Hidden Fees) in the monospace data register.

Featured Listings Grid: 3-column responsive grid on desktop, 1-column on mobile. Generous padding (24px–32px gaps).

Neighborhood Bento Grid: Asymmetric visual grid showcasing lifestyle & locality (parks, schools, transit) with subtle zoom-on-hover effects.

B. Property Detail Page (Split-Panel Architecture)

Buyers need to view photos and evaluate specs simultaneously:

Left Panel (60% width): Vertical scrollable high-res photo gallery + interactive floor plan toggle.

Right Panel (40% width, Sticky): Property price, key specs (Beds/Baths/Sq.Ft.), interactive EMI/Mortgage estimator, and a sticky 10% Accent CTA ("Schedule a Private Viewing").

C. Search & Map View

50/50 Split: Scrollable property cards on the left; interactive map on the right with price pins styled in the 30% Secondary color (turning to 10% Accent on hover/selection).

5. Photography & Visual Guidelines

Color Grading: Property photos naturally introduce many colors. Apply a consistent, subtle warm color grade and avoid oversaturated stock photos so imagery harmonizes with the Warm Alabaster (#F8F7F4) canvas.

Aspect Ratios: Lock listing cards to 4:3 or 16:10 to keep grids aligned and predictable.

Border Radius: Use refined, architectural corners (4px–8px for cards and buttons; 9999px pill shapes only for filter tags).

6. Accessibility & UX Checklist

Contrast: Ensure all text meets WCAG AA standards (minimum 4.5:1 contrast ratio for body text, 3:1 for large headings). Never place white text on light gold or pale terracotta without testing contrast.

Mobile-First Parity: Over 75% of homebuyers browse on mobile. Keep the primary search bar and "Contact Agent" button within thumb reach at the bottom of the screen on mobile viewports.

Micro-Interactions: Use smooth, restrained transitions (200ms–300ms ease-out) for card hovers, favorite-heart toggles, and image carousels.