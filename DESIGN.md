---
name: Sorting Algorithm
description: A sort shown as a full-screen painting that puts itself in order.
colors:
  play-yellow: "#ffe11f"
  ink: "#17112b"
  paper: "#ffffff"
  muted-light: "#5a5370"
  muted-dark: "#b9b1d0"
  line-light: "#d9d5e6"
  line-dark: "#3b3357"
  hover-light: "#eeebf7"
  hover-dark: "#2a2244"
  error-light: "#b3123f"
  error-dark: "#ff8fa3"
  bar-1-yellow: "#ffe11f"
  bar-2-amber: "#ffb000"
  bar-3-orange: "#ff7a2e"
  bar-4-coral: "#ff5470"
  bar-5-orchid: "#e07be8"
  bar-6-periwinkle: "#8fa2ff"
  bar-7-sky: "#3fc4f5"
  bar-8-mint: "#35dcae"
  field-1-teal: "#00695c"
  field-2-ocean: "#00639a"
  field-3-blue: "#1f3fa6"
  field-4-indigo: "#4527a0"
  field-5-plum: "#6a1b7d"
  field-6-wine: "#96104f"
  field-7-crimson: "#b71232"
  field-8-rust: "#b03000"
typography:
  display:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: "min(8rem, 10.5cqi, 20cqb)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.02em"
  count:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: "1.5em"
    fontWeight: 900
    fontFeature: "tabular-nums"
  title:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 900
    lineHeight: 1.5
    letterSpacing: "-0.02em"
  body:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "'Red Hat Display Variable', sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.5
rounded:
  none: "0"
spacing:
  seam: "0.25rem"
  tight: "0.75rem"
  base: "1rem"
  panel: "1.5rem"
components:
  play:
    backgroundColor: "{colors.play-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    width: "6rem"
    height: "5rem"
  button:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 1rem"
    height: "2.75rem"
  button-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  algorithm:
    textColor: "{colors.muted-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 0.8rem"
    height: "2.75rem"
  algorithm-hover:
    backgroundColor: "{colors.hover-light}"
    textColor: "{colors.ink}"
  algorithm-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  tool:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 0.8rem"
    height: "2.75rem"
  tool-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  icon-button:
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    size: "2.75rem"
  icon-button-hover:
    backgroundColor: "{colors.hover-light}"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 0.75rem"
    height: "2.75rem"
  current-line:
    backgroundColor: "{colors.play-yellow}"
    textColor: "{colors.ink}"
    padding: "0.2rem 0.75rem"
  message:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    padding: "0.6rem 1rem"
---

# Design System: Sorting Algorithm

## Overview

**Creative North Star: "The Self-Ordering Painting"**

The sort is the picture. Flat columns of colour run edge to edge, and each one is split in two: a bright bar for its value and a deep contrasting field above it. A shuffled array looks like noise. A sorted one settles into two smooth runs of colour that cross the screen in step.

Everything else is quiet. One ink-on-paper control bar sits below the painting, with a single yellow block to start it. The two meet at the timeline, so scrubbing feels like moving the painting between disorder and order. Shapes are square and one heavy geometric typeface does all the talking.

The look refuses the dark dashboard with a chart in a panel. The painting never sits inside a card or a frame.

**Key Characteristics:**

- Columns touch each other and the screen edges
- Two linked colour scales, both set by value
- White type directly on the deep fields
- Square corners and no shadows
- Neutral controls with one yellow accent
- One typeface, from weight 500 to 900

## Colors

Saturated, full-spectrum colour belongs to the data. The controls use ink, paper and one yellow.

### Primary

- **Play Yellow** (#ffe11f): The play block, the current pseudocode line and selected text. Always carries ink, never white. It is also the first bar stop, so the smallest value matches the play block.

### Secondary

The bar scale. Values are placed between the smallest and largest in the array, then mixed in RGB between these stops.

- **Yellow** (#ffe11f): Smallest value.
- **Amber** (#ffb000), **Orange** (#ff7a2e), **Coral** (#ff5470), **Orchid** (#e07be8), **Periwinkle** (#8fa2ff), **Sky** (#3fc4f5): The stops between.
- **Mint** (#35dcae): Largest value.

### Tertiary

The field scale. It fills the space above each bar and uses the same position as the bar below it.

- **Teal** (#00695c): Above the smallest value.
- **Ocean** (#00639a), **Blue** (#1f3fa6), **Indigo** (#4527a0), **Plum** (#6a1b7d), **Wine** (#96104f), **Crimson** (#b71232): The stops between.
- **Rust** (#b03000): Above the largest value.

### Neutral

Light and dark themes swap these roles. The painting and Play Yellow stay the same in both.

- **Ink** (#17112b): Text in light, background in dark. In both themes it marks a bar being swapped or overwritten.
- **Paper** (#ffffff): Background in light, text in dark. In both themes it is the type on the painting and marks a bar being compared.
- **Muted** (#5a5370 light, #b9b1d0 dark): Unselected algorithms, explanations and table headings.
- **Line** (#d9d5e6 light, #3b3357 dark): The unfilled part of a slider.
- **Hover** (#eeebf7 light, #2a2244 dark): Background under a hovered algorithm, tool or icon button.
- **Error** (#b3123f light, #ff8fa3 dark): Error text and the border of an invalid field.

### Named Rules

**The Linked Pair Rule.** A bar and its field always come from the same position on their two scales. Never pick either colour by hand.

**The White on Field Rule.** Any field colour must hold white text at 4.5:1 or better, and each bar must stand at least 3:1 from its own field. The tests in `src/app/colour.spec.ts` enforce both.

**The Quiet Controls Rule.** Bar and field colours stay in the painting. Controls use the neutrals and Play Yellow.

## Typography

**Display and Body Font:** Red Hat Display Variable, falling back to sans-serif.

**Character:** Round, geometric and heavy. Weight and size separate the roles, so a second typeface is never needed. Pseudocode uses it too, with indentation showing the structure.

### Hierarchy

- **Display** (900, min(8rem, 10.5cqi, 20cqb), 1, -0.02em): The algorithm name. It scales with its lane, so it shrinks in a race or beside an open panel.
- **Count** (900, 1.5em, tabular figures): The live number, beside its 600-weight word.
- **Title** (900, 1.25rem, 1.5, -0.02em): Headings in the Explain panel.
- **Body** (500, 1rem, 1.5): Explanations, setting values and field text.
- **Label** (700, 1rem, 1.5): Buttons, algorithms, tools and setting names. In the control bar it drops to 0.9375rem on phones and 0.875rem or 0.8125rem on phones held sideways.

### Named Rules

**The Steady Numbers Rule.** Numbers that change while a sort plays use tabular figures, so the text beside them does not jump.

## Layout

One screen, 100dvh tall, with no page scroll. The painting takes all the space the controls leave. Explain and Options open a 23rem panel beside it, and the painting narrows to make room.

- **Painting:** The name sits top left. Counts sit top right in a wide lane and move below the name in a narrower one, which includes a laptop with a panel open. Bars stop below this heading.
- **Race:** Lanes sit two across with a 0.25rem seam. A third lane takes the full second row. In 2D, lanes stack in one column on phones.
- **Controls:** Play, algorithms, then tools in one row. At 70rem and below, algorithms get their own row above play and tools, eight across, then four across at 48rem.
- **Panel:** Moves between the painting and the controls at 48rem, or at 70rem in portrait. There it is at most 45dvh tall.
- **Phone held sideways:** At 30rem tall or less and at least 35rem wide, controls return to one row and the panel returns to the side at 18rem.
- **Spacing:** No spacing tokens exist in the code. The values that recur are 0.25rem, 0.75rem, 1rem and 1.5rem.

Headings respond to the size of their lane through container queries. The page layout responds to the screen through media queries.

## Elevation & Depth

There are no shadows. The 2D painting and all controls are flat, and areas are separated by colour alone. The timeline overlaps the edge between the painting and the controls.

The 3D view is the one place with depth. Its bars are lit solids, so their sides look darker than the bar scale. They stand on the field scale laid out in order as 24 flat columns.

## Shapes

Every corner is square (0 radius), including slider thumbs, fields and buttons. Outlined controls use a 2px border. Icons are solid, sharp-cornered shapes.

Colour changes at hard edges. Gradients are used only to draw flat blocks, such as a bar and its field or the filled part of a slider. They never blend softly.

## Components

### Play

The loudest control on the screen. A Play Yellow block (6rem by 5rem) flush with the left edge, holding a 2.25rem ink icon. It shrinks to 5rem by 4rem on phones. Hover turns it Amber (#ffb000). Focus draws a 3px ink outline 8px inside the block.

### Algorithms and Tools

Plain words that become solid blocks when on. Each is 2.75rem tall with 0.8rem side padding. Algorithms rest in Muted and tools rest in the text colour.

- **Hover:** Hover background with the text colour.
- **On:** Text and background colours swap, giving an ink block in light and a white block in dark.
- **Disabled:** Muted at half opacity. Used in a race when an algorithm cannot be added.
- **Focus:** 3px outline in the text colour, 2px outside.

### Buttons

Outlined and square, for actions inside a panel. 2.75rem minimum height, 1rem side padding and a 2px border in the text colour. Hover fills the button with the text colour and turns the label to the background colour. On the painting it fills white with an ink label.

Icon buttons are 2.75rem squares with no border and a 1.5rem icon. They take the Hover background.

### Fields

Square boxes that match the outlined buttons. 2.75rem tall, 0.75rem side padding, 2px border in the text colour and weight 500 text. The select has a small solid triangle in place of the browser arrow. An invalid field takes the Error border, with the message below it in Error.

### Sliders

A flat 0.25rem track with a square-cornered 0.75rem by 1.5rem thumb. The filled part uses the text colour and the rest uses Line.

### Timeline

The signature control. The same slider at full screen width, with a 0.5rem track that forms the edge between the painting and the controls. On touch screens its target grows to 2.75rem, upwards into the painting.

### Bars

Columns share the width equally and touch. A bar being compared turns white, and one being swapped or overwritten turns ink with a 0.25rem white cap, so it stands out from dark fields. Swapped bars slide into place with `ease-out` for up to 260ms. The slide is skipped when it would last under 50ms or when the visitor prefers reduced motion.

### Counts

Live numbers that double as the key. A white square marks comparisons and an ink square with a white border marks swaps or overwrites, matching the bar colours.

### Current Line

The pseudocode line now running takes a Play Yellow block with ink text at weight 700. The block reaches 0.75rem past the text column on both sides.

### Message

A short notice such as a copied link. An ink block with white label text, centred 2rem above the bottom of the painting.

## Do's and Don'ts

### Do:

- **Do** run columns edge to edge, with bars touching.
- **Do** take every bar and field colour from `barColour` and `fieldColour` in `src/app/colour.ts`.
- **Do** put white type directly on the fields, with no box behind it.
- **Do** put ink (#17112b) on Play Yellow (#ffe11f).
- **Do** show an active control by swapping the text and background colours.
- **Do** keep words, buttons and fields in the controls 2.75rem tall.
- **Do** size type on the painting from its lane, so races and open panels still fit.

### Don't:

- **Don't** put the painting in a card, frame or chart panel.
- **Don't** round corners or add shadows.
- **Don't** blend colours softly. Each column is a flat block.
- **Don't** use bar or field colours in the control bar or panels.
- **Don't** add a second typeface, including a monospace for pseudocode.
- **Don't** recolour the painting between light and dark themes.
