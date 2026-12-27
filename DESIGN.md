---
name: Sorting Algorithm
description: Matte coloured blocks on a plain table, with quiet controls.
colors:
  bg-light: '#f1f2f3'
  bg-dark: '#17181a'
  raised-light: '#ffffff'
  raised-dark: '#232528'
  text-light: '#1b1d20'
  text-dark: '#f1f2f3'
  muted-light: '#5a5f66'
  muted-dark: '#a5aab2'
typography:
  display:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: 'min(3rem, 10cqi, 18cqb)'
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: '-0.02em'
  body:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: '1rem'
    fontWeight: 500
    lineHeight: 1.5
rounded:
  bar: '4px'
  control: '10px'
  play: '12px'
  panel: '16px'
---

# Design System: Sorting Algorithm

## Overview

Matte coloured blocks stand on a plain table under one soft light. The blocks are the only colour on the page, so the eye goes to them first, then to the algorithm name, the counts and the controls. The app opens in 3D, with flat bars one tap away.

## Colors

The page uses one neutral grey ramp, set as `light-dark()` pairs in `src/styles.scss`. There is no accent colour: play is a solid block of the text colour.

Blocks run from the smallest value to the largest through `#d0702a`, `#dc574c`, `#cf4f88`, `#9a63cf`, `#4f7fdc`, `#1f8fa6`, `#2b9470`. All are mid-tones that reach at least 3:1 against both backgrounds, which `colour.spec.ts` checks.

| Block                        | Light theme           | Dark theme           |
| ---------------------------- | --------------------- | -------------------- |
| Being compared               | White, outlined in 2D | Grey, outlined in 2D |
| Being swapped or overwritten | Near black            | White                |

Both appear as small blocks beside the counts, which makes the counts the key.

## Typography

Red Hat Display throughout, served from the site. Weight 500 everywhere, 600 for counts and panel headings. Hierarchy comes from size and grey level. Figures that change use tabular numbers.

## Elevation

- The 3D view has one directional light with real shadows on the blocks and the ground.
- The interface has no shadows. The panel and selected controls are one step lighter than the page, with a 1px outline.

## Layout

- The stage fills the window. The timeline and controls sit below it, aligned to the same edge: 1.5rem, or 1rem on phones and upright tablets.
- The scene starts below the name and counts, so text never sits on blocks.
- Up to 64rem wide, algorithms move to their own row. Up to 48rem, or on upright tablets, panels open below the stage.
- Phones held sideways keep all controls in one row.

## Components

- **Play:** 3rem square, text colour, 12px corners.
- **Algorithms and tools:** muted text, 2.75rem tall. When on, they become a raised surface with an outline.
- **Buttons:** raised surface, 1px outline, 10px corners.
- **Sliders:** 0.25rem track with a 1rem round thumb. Keyboard focus rings the thumb. On touch screens the target is 2.75rem tall.
- **Focus:** 2px outline in the text colour.

## Do's and Don'ts

- Do keep colour in the blocks. Don't tint backgrounds, text or controls.
- Do check new block colours against both backgrounds.
- Do keep a second cue besides colour for the compared bars in 2D.
- Don't add glows, gradients or shadows to the interface.
