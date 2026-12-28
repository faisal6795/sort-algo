# Sorting Algorithms

A visual representation of some of the most common sorting algorithms for better understanding of the concepts behind each of them.

[![The original page turning into the new 3D visualizer, then a sort, its code and a four-way race](docs/demo.webp)](docs/demo.mp4)

[Watch the full-size video](docs/demo.mp4)

## Features

- Eight algorithms: heap, quick, bubble, selection, insertion, shell, merge and radix sort
- Play, pause, step, scrub and change speed at any point
- Comparisons and writes highlighted and counted separately
- Race two to four algorithms on the same numbers, with places and confetti for the winner
- Random, nearly sorted, reversed, duplicate-heavy or your own numbers, shareable by link
- Opens in 3D, where every step is a row of blocks receding into the past, with flat bars one tap away
- Pseudocode that follows the current step, with time and memory costs
- Optimised code for every algorithm in JavaScript, TypeScript, Python, Java, C, C++, C#, Go, Rust,
  Swift, Kotlin and PHP
- Light and dark themes
- Explanation, code and options in one tabbed panel, which is a bottom sheet on phones
- Space plays or pauses and Escape closes the panel

Built with Angular 22. Requires Node 22.22+, 24.15+ or 26+.

## Commands

| Command                 | What it does                                               |
| ----------------------- | ---------------------------------------------------------- |
| `npm install`           | Install dependencies                                       |
| `npm start`             | Dev server at `http://localhost:4200/`                     |
| `npm run build`         | Production build in `dist/`                                |
| `npm test`              | Unit tests (Vitest)                                        |
| `npm run check:code`    | Run every code sample whose compiler is installed          |
| `npm run check:browser` | Build, then check it in Chrome and WebKit, Safari's engine |
| `npm run format`        | Format `src` and `tools` with Prettier                     |

`check:browser` needs Chrome, and WebKit from `npx playwright-core install webkit`.

## Publishing

The live site, <https://faisal6795.github.io/sorting/>, is the `sorting` folder of the
[faisal6795.github.io](https://github.com/faisal6795/faisal6795.github.io) repository. To update it,
run `npm run build`, replace everything in that folder with the contents of `dist/`, and push.

The build works at any address, such as `mywebsite.com/sort`, without changing any setting.

## Adding an algorithm

Add an entry to `ALGORITHMS` in `src/app/algorithm.ts`. Use `compare`, `swap` and `set` on the
recorder so each operation is shown and counted, and pass the index of the matching pseudocode line.
The tests in `algorithm.spec.ts` cover every entry automatically.

Then add its code to `public/code`, one file per language, named after the algorithm's id, and run
`npm run check:code`.

## License

[MIT](LICENSE)
