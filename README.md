# Sorting Algorithms

A visual representation of some of the most common sorting algorithms for better understanding of the concepts behind each of them.

[![A captioned tour of the app: 3D and flat bars, playback, counters, all eight algorithms, pseudocode, costs, code in 12 languages, number and speed options, sharing, a four-way race, the dark theme and the phone layout](docs/demo.webp)](https://faisal6795.github.io/sorting/)

[Open the live app](https://faisal6795.github.io/sorting/) or [download this video with sound](docs/demo.mp4?raw=true)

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

## Screenshots

|                                       Race up to four algorithms                                        |                                       Follow every step in plain words                                        |
| :-----------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: |
| ![Four algorithms racing in 3D, with confetti for the winner](docs/screenshots/desktop-race-light.webp) | ![Quick sort in 3D beside its steps, with the current one marked](docs/screenshots/desktop-explain-dark.webp) |

|                    Read and copy the code in 12 languages                     |                      Flat bars, and your choice of numbers and speed                       |
| :---------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------: |
| ![Merge sort beside its Python code](docs/screenshots/desktop-code-dark.webp) | ![Shell sort as flat bars beside the options](docs/screenshots/desktop-options-light.webp) |

On a phone:

|                             3D history                              |                                      Races                                       |                                         Costs                                         |                                          Options                                           |
| :-----------------------------------------------------------------: | :------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------: |
| ![Heap sort in 3D on a phone](docs/screenshots/phone-3d-light.webp) | ![Quick and merge sort racing on a phone](docs/screenshots/phone-race-dark.webp) | ![The costs of four algorithms in a table](docs/screenshots/phone-compare-light.webp) | ![The options in a sheet, with the theme switch](docs/screenshots/phone-options-dark.webp) |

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
