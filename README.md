# Sorting Algorithm

A visual representation of some of the most common sorting algorithms for better understanding of the concepts behind each of them.

## Features

- Eight algorithms: heap, quick, bubble, selection, insertion, shell, merge and radix sort
- Play, pause, step, scrub and change speed at any point
- Comparisons and writes highlighted and counted separately
- Race two to four algorithms on the same numbers
- Random, nearly sorted, reversed, duplicate-heavy or your own numbers, shareable by link
- Opens in 3D, where every step is a row of blocks receding into the past, with flat bars one tap away
- Pseudocode that follows the current step, with time and memory costs
- Light and dark themes

Built with Angular 22. Requires Node 22.22+, 24.15+ or 26+.

## Commands

| Command          | What it does                                         |
| ---------------- | ---------------------------------------------------- |
| `npm install`    | Install dependencies                                 |
| `npm start`      | Dev server at `http://localhost:4200/`               |
| `npm run build`  | Production build in `dist/`, served from `/sorting/` |
| `npm test`       | Unit tests (Vitest)                                  |
| `npm run format` | Format `src` with Prettier                           |

## Adding an algorithm

Add an entry to `ALGORITHMS` in `src/app/algorithm.ts`. Use `compare`, `swap` and `set` on the
recorder so each operation is shown and counted, and pass the index of the matching pseudocode line.
The tests in `algorithm.spec.ts` cover every entry automatically.
