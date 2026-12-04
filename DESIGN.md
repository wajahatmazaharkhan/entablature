# DESIGN.md: Application Theme

## 0. Agent Instructions

- Apply this theme across the **entire application** (Astro, Tailwind CSS v4, shadcn).
- Change visual styling only. Do not change structure, layout, content, routes, logic or data.
- Define tokens once in `src/styles/globals.css`; keep existing variable names.
- Search all of `src/`, including inline styles, scoped `<style>` blocks and scripts, and replace hardcoded values with tokens.
- Support both light and dark modes.

## 1. Direction

Green, calm and editorial, based on the iisppr.org.in identity: white surfaces, deep forest contrast areas, soft mint highlights.

## 2. Color Tokens

Replace the values of these variables in `globals.css`:

```css
@theme {
  --color-brand-primary: #2f7a40;
  --color-brand-gray: #6b7a70;
  --color-brand-dark: #102d19;
  --color-brand-deep: #1d4a29;
  --color-brand-soft: #d3fbe4;
}

:root {
  --background: #ffffff;
  --foreground: #17211b;
  --card: #ffffff;
  --card-foreground: #17211b;
  --popover: #ffffff;
  --popover-foreground: #17211b;
  --primary: #2f7a40;
  --primary-foreground: #ffffff;
  --secondary: #eef6f0;
  --secondary-foreground: #1d4a29;
  --muted: #f4f7f4;
  --muted-foreground: #4b5a50;
  --accent: #d3fbe4;
  --accent-foreground: #1d4a29;
  --destructive: oklch(0.577 0.245 27.325);
  --border: #dce5de;
  --input: #dce5de;
  --ring: #2f7a40;
  --chart-1: #9bd9aa;
  --chart-2: #5fb673;
  --chart-3: #40904f;
  --chart-4: #2f7a40;
  --chart-5: #1d4a29;
  --sidebar: #f4f7f4;
  --sidebar-foreground: #17211b;
  --sidebar-primary: #2f7a40;
  --sidebar-primary-foreground: #ffffff;
  --sidebar-accent: #d3fbe4;
  --sidebar-accent-foreground: #1d4a29;
  --sidebar-border: #dce5de;
  --sidebar-ring: #2f7a40;
  --radius: 0.75rem;
}

.dark {
  --background: #0b140e;
  --foreground: #f1f6f2;
  --card: #122018;
  --card-foreground: #f1f6f2;
  --popover: #122018;
  --popover-foreground: #f1f6f2;
  --primary: #6fcf83;
  --primary-foreground: #06150b;
  --secondary: #1a2d21;
  --secondary-foreground: #f1f6f2;
  --muted: #1a2d21;
  --muted-foreground: #a7bbad;
  --accent: #1d4a29;
  --accent-foreground: #d3fbe4;
  --destructive: oklch(0.704 0.191 22.216);
  --border: rgb(255 255 255 / 10%);
  --input: rgb(255 255 255 / 15%);
  --ring: #6fcf83;
  --chart-1: #d3fbe4;
  --chart-2: #9bd9aa;
  --chart-3: #6fcf83;
  --chart-4: #40904f;
  --chart-5: #2f7a40;
  --sidebar: #122018;
  --sidebar-foreground: #f1f6f2;
  --sidebar-primary: #6fcf83;
  --sidebar-primary-foreground: #06150b;
  --sidebar-accent: #1d4a29;
  --sidebar-accent-foreground: #d3fbe4;
  --sidebar-border: rgb(255 255 255 / 10%);
  --sidebar-ring: #6fcf83;
}
```

## 3. Replacing Hardcoded Colors

| Current                                                                | Replace with           |
| ---------------------------------------------------------------------- | ---------------------- |
| Blues (`#1B62F2`, `#2563EB`, `#2864E8`, `blue-*`)                      | `primary`              |
| Pale blues (`#E8F0FE`, `#EEF2FE`, `#EFF4FF`, `#DBEAFE`, `blue-50/100`) | `accent`               |
| White surfaces (`#FFFFFF`, `bg-white`)                                 | `background` or `card` |
| Off-whites (`#F9F9FB`, `#F3F3F5`, `neutral-50/100`)                    | `muted`                |
| Dark text (`#0F172A`, `#1A1A1A`, `black`, `neutral-700` to `900`)      | `foreground`           |
| Gray text (`#64748B`, `#475569`, `#73736F`, `neutral-400` to `600`)    | `muted-foreground`     |
| Light borders (`neutral-100` to `300`)                                 | `border`               |
| Dark fills (`#0D0D0C`, `#151515`, `#111114`, `neutral-900`)            | `brand-dark`           |

- Text on `brand-dark` or `brand-deep` stays white.
- Keep colors that carry meaning (error, warning, success, category coding).
- Keep user-selectable content colors unchanged.

## 4. Typography

- Interface and headings: `--font-sans` (Public Sans).
- Long-form reading and editorial emphasis: `--font-serif` (Literata); ensure it is loaded.
- Replace Plus Jakarta Sans with `--font-sans` and Lora with `--font-serif`.
- Keep monospace and logo or wordmark fonts, and all existing sizes.

## 5. Shape, Depth and Motion

- Corner radius derives from `--radius`; keep fully rounded shapes as they are.
- Shadows: soft and green-tinted, `0 4px 16px rgb(16 45 25 / 0.08)`.
- Gradients: only `#1d4a29` to `#102d19`.
- Transitions: 150-250ms; respect `prefers-reduced-motion`.

## 6. Quality Rules

- Text contrast at least 4.5:1 in both modes.
- Keyboard focus always visible using `ring`.
- No leftover blue or hardcoded theme colors.
- The production build passes and layout is unchanged.
