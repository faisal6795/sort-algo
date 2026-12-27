<!-- impeccable:product-schema 1 -->

# Product

## Platform

web

## Users

Primary: people visiting Faisal's portfolio, such as recruiters and developers. They stay a minute or two, on a laptop or a phone, and decide from what they see how well it was made.

## Product Purpose

Show how sorting algorithms work by playing them step by step. It succeeds when a visitor understands what is happening without instructions and tries a second algorithm, a race or the 3D view.

## Positioning

Every sort is recorded first and then played back, so any moment can be paused, scrubbed or stepped. The 3D view turns the whole history of a sort into a landscape.

## Capabilities

- Eight algorithms: heap, quick, bubble, selection, insertion, shell, merge, radix
- Play, pause, stop, step, scrub, 1 to 1000 steps per second
- Live comparison and write counts
- Race two to four algorithms on the same numbers
- Presets, custom numbers (2 to 100 values from 1 to 999) and shareable links
- 2D bars and 3D history
- Optimised code for each algorithm in twelve languages, copied with one click
- Pseudocode that follows the current step, with time and memory costs
- Light and dark themes

## Operating Context

Always visible: the bars, play, algorithm choice and live counters. Everything else is one tap away.

## Constraints

- Angular 22, no backend, served from `/sorting/`
- The app opens in 3D. Three.js loads separately, and flat bars show until it is ready or if it can't run
- No third-party requests at run time
- Existing shared links must keep working

## Product Principles

1. The sort is the show. Controls recede.
2. Nothing on screen without a job.
3. A phone gets the whole experience, not a reduced one.
4. Counts and ranks are always real.

## Accessibility & Inclusion

Keyboard operation, visible focus, labelled controls, reduced motion respected, readable contrast in both themes. Colour is never the only signal for something a visitor needs to know.
