---
name: Sorting Algorithms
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
    fontFamily: "'Bricolage Grotesque', sans-serif"
    fontSize: 'min(5.75rem, 6.25vw, 18cqb)'
    fontWeight: 600
    lineHeight: 1
    letterSpacing: '-0.02em'
  body:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: '1rem'
    fontWeight: 500
    lineHeight: 1.5
rounded:
  control: '8px'
  play: '16px'
  panel: '16px'
---

# Design System: Sorting Algorithms

## Overview

Matte coloured blocks stand on a plain table under one soft light. The eye goes to the blocks and the large algorithm name first, then the counts and the controls. The app opens in 3D, with flat bars one tap away.

## Colors

The page uses one neutral grey ramp, set as `light-dark()` pairs in `src/styles.scss`. Play and the algorithm menu's button are solid blocks of the text colour.

Colour appears in four places only: the blocks, the logo made from them, the winner's gold badge (`#ffc83d`) with its confetti, and keywords and numbers in code.

Blocks run from the smallest value to the largest through `#d0702a`, `#dc574c`, `#cf4f88`, `#9a63cf`, `#4f7fdc`, `#1f8fa6`, `#2b9470`. All reach at least 3:1 against both backgrounds, which `colour.spec.ts` checks.

| Block                        | Light theme | Dark theme |
| ---------------------------- | ----------- | ---------- |
| Being compared               | Grey        | Grey       |
| Being swapped or overwritten | Near black  | White      |

The icon tiles beside the counts all look the same: a raised surface with a thin outline.

The interactive "How it works" section has the one tinted surface, a faint blue (`--session`), so it stands out from the reading around it.

## Typography

- **Bricolage Grotesque 600:** the algorithm name and the wordmark, nothing else.
- **Red Hat Display:** everything else, at 500, or 600 to 700 for counts, places and panel headings.
- **System monospace:** code.

Figures that change use tabular numbers.

## Elevation

- The 3D view has one directional light with real shadows on the blocks and the ground.
- The details panel floats, so it has one soft neutral shadow. Nothing else in the interface has one.
- The panel and pressed tools are one step lighter than the page, with a 1px outline.

## Layout

- Margins, padding and gaps are multiples of 8px. Only the smallest race lanes use 2px and 4px, inside their icons.
- The bar on top holds the home link, the algorithm menu and the tools. The stage fills the middle. Play and the timeline share one row at the bottom.
- Content keeps 40px from the sides of the window, and 24px on phones.
- Buttons have at least 48px of height to press.
- The details panel has 24px of padding on all four sides.
- The counts always sit under the algorithm name. The name is sized from the window, so they stay put when the panel opens.
- The scene starts below the name and counts, so text never sits on blocks.
- On phones the tools become a bar along the bottom, and the algorithm menu stays at the top right.
- Explain, Code and Options are tabs in one details panel. On desktop it opens beside the stage. On phones and upright tablets it is a bottom sheet over everything.
- Lane contents follow the size of the lane, not the window.

## Motion

One curve, `cubic-bezier(0.22, 1, 0.36, 1)`: 160ms for feedback, 360ms for anything that opens. Reduced motion switches all of it off.

- **The details panel** opens its own grid track on desktop, so the stage gives way before it arrives. The bottom sheet rises from the bottom edge, follows a finger down, and leaves the same way.
- **2D and 3D** are one object. The 3D scene starts as the flat bars seen from the front, then the view swings round while the history rises behind them (900ms). Going back plays it in reverse. Nothing else on the page moves.
- **Tabs and the theme switch** slide their marker to the new choice.
- **Buttons** shrink slightly when pressed. Tool icons make one small move on hover.
- **The logo** sorts itself once on hover or keyboard focus: the tall block goes to the front, then swaps its way back.
- **The winner's confetti** is the one celebration. Nothing loops.

## Components

- **Play:** 64px, or 56px on phones, so it stands out from the 48px buttons. Its icon turns between play and pause.
- **Algorithm menu:** a solid button, like play, with the algorithm's name, or the number of racers. It opens two columns: a tick beside the current one, or boxes to tick for a race. Choosing one closes it, and starting a race opens it.
- **Languages:** muted text that becomes a solid block when chosen.
- **Tools:** outline icon and label. When on, a raised surface with an outline.
- **Counts:** icon tile, large number, label. On desktop the racers' strip sits at the right end of the lane, centred on the name; it goes below the name when the lane is narrow. Racers show their three counts in one raised strip with a line between them, each as wide as four digits so nothing moves. Small lanes keep the icon and the number.
- **Dropdown:** `app-select`, the same in every browser. The list opens above everything else, with a tick beside the current choice.
- **Place:** a badge beside the name, gold with a trophy for first place.
- **Sliders:** the timeline has a 4px track and a 16px thumb. In the panel they have an 8px track, a 24px thumb and a button at each end for exact steps.
- **Tooltips:** every button that shows only an icon names itself on hover and keyboard focus. The text is its `aria-label`.
- **How it works:** its own section with a solid play button. The lines arrive one after another and one ring spreads from play when the panel opens.
- **Focus:** 2px outline in the text colour.

## Do's and Don'ts

- Do keep colour to the four places above. Apart from "How it works", don't tint backgrounds, text or controls.
- Do check new block colours against both backgrounds.
- Do keep the bars the same in 2D and 3D and at every screen size: square corners, no outline, 86% of their space.
- Don't add glows or gradients to the interface, or shadows to anything but the details panel.
