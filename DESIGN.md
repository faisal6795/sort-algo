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
    fontFamily: "'Bricolage Grotesque Variable', sans-serif"
    fontSize: 'min(6rem, 12cqi, 20cqb)'
    fontWeight: 800
    lineHeight: 1
    letterSpacing: '-0.02em'
  body:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: '1rem'
    fontWeight: 500
    lineHeight: 1.5
rounded:
  bar: '4px'
  control: '8px'
  play: '16px'
  panel: '16px'
---

# Design System: Sorting Algorithm

## Overview

Matte coloured blocks stand on a plain table under one soft light. The eye goes to the blocks and the large algorithm name first, then the counts and the controls. The app opens in 3D, with flat bars one tap away.

## Colors

The page uses one neutral grey ramp, set as `light-dark()` pairs in `src/styles.scss`. Play and the chosen algorithm are solid blocks of the text colour.

Colour appears in four places only: the blocks, the logo made from them, the winner's gold badge (`#ffc83d`) with its confetti, and keywords and numbers in code.

Blocks run from the smallest value to the largest through `#d0702a`, `#dc574c`, `#cf4f88`, `#9a63cf`, `#4f7fdc`, `#1f8fa6`, `#2b9470`. All reach at least 3:1 against both backgrounds, which `colour.spec.ts` checks.

| Block                        | Light theme           | Dark theme           |
| ---------------------------- | --------------------- | -------------------- |
| Being compared               | White, outlined in 2D | Grey, outlined in 2D |
| Being swapped or overwritten | Near black            | White                |

The icon tiles beside the counts use the same two colours, which makes them the key.

## Typography

- **Bricolage Grotesque 800:** the algorithm name and the wordmark, nothing else.
- **Red Hat Display:** everything else, at 500, or 600 to 700 for counts, places and panel headings.
- **System monospace:** code.

Figures that change use tabular numbers.

## Elevation

- The 3D view has one directional light with real shadows on the blocks and the ground.
- The interface has no shadows. The panel and pressed tools are one step lighter than the page, with a 1px outline.

## Layout

- Margins, padding and gaps are multiples of 8px. Only the smallest race lanes use 2px and 4px, inside their icons.
- The bar on top holds the home link and the tools. The stage fills the middle. The timeline sits above play and the algorithms.
- Buttons are at least 48px tall.
- The scene starts below the name and counts, so text never sits on blocks.
- On phones the tools become a bar along the bottom, play moves beside the timeline, and panels open below the stage. Upright tablets also open panels below the stage.
- Lane contents follow the size of the lane, not the window.

## Motion

One curve, `cubic-bezier(0.22, 1, 0.36, 1)`: 160ms for feedback, 360ms for anything that opens. Reduced motion switches all of it off.

- **Panels** open their own grid track, so the stage gives way instead of jumping.
- **Buttons** shrink slightly when pressed. Tool icons make one small move on hover.
- **The logo** swaps two of its blocks on hover, as the sorts do.
- **The winner's confetti** is the one celebration. Nothing loops.

## Components

- **Play:** 56px, or 48px on phones. Its icon turns between play and pause.
- **Algorithms and languages:** muted text that becomes a solid block when chosen.
- **Tools:** outline icon and label. When on, a raised surface with an outline.
- **Counts:** icon tile, large number, label. Small race lanes keep the icon and the number.
- **Place:** a badge beside the name, gold with a trophy for first place.
- **Sliders:** 4px track with a 16px round thumb that grows on hover and while dragged. Keyboard focus rings the thumb.
- **Focus:** 2px outline in the text colour.

## Do's and Don'ts

- Do keep colour to the four places above. Don't tint backgrounds, text or controls.
- Do check new block colours against both backgrounds.
- Do keep a second cue besides colour for the compared bars in 2D.
- Don't add glows, gradients or shadows to the interface.
