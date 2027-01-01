// Runs every sample in public/code against known answers: `npm run check:code`.
// A language whose compiler isn't installed is skipped and named. In CI that is a failure.
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const code = new URL('../public/code/', import.meta.url);
const tsc = fileURLToPath(new URL('../node_modules/.bin/tsc', import.meta.url));
const algorithms = [...new Set(readdirSync(code).map((file) => file.split('.')[0]))];
const random = (n, spread) =>
  Array.from({ length: n }, () => Math.floor((Math.random() - 0.5) * spread));
const lists = [
  [],
  [7],
  [2, 1],
  [2147483647, -2147483648, 0, -1, 1],
  Array(50).fill(3),
  Array.from({ length: 100 }, (_, i) => i),
  Array.from({ length: 101 }, (_, i) => 101 - i),
  random(33, 10),
  random(1500, 4e9),
];
const expected = lists.map((list) => [...list].sort((a, b) => a - b).join(' '));

const pascal = (id) => id[0].toUpperCase() + id.slice(1) + 'Sort';
const braces = (open, close) => lists.map((list) => open + list.join(', ') + close).join(',\n');

/** For each language: the file to write around the sample, and the commands that run it. */
const languages = {
  js: (id, source) => [
    'main.js',
    `${source}\nfor (const a of ${JSON.stringify(lists)}) { ${id}Sort(a); console.log(a.join(' ')); }`,
    [['node', 'main.js']],
  ],
  py: (id, source) => [
    'main.py',
    `${source}\nfor a in ${JSON.stringify(lists)}:\n    ${id}_sort(a)\n    print(*a)`,
    [['python3', 'main.py']],
  ],
  java: (id, source) => [
    'Main.java',
    `public class Main { public static void main(String[] x) { for (int[] a : new int[][] {${braces('{', '}')}}) { ${pascal(id)}.${id}Sort(a); var s = new StringJoiner(" "); for (int v : a) s.add("" + v); System.out.println(s); } } }\n${source}`.replace(
      /^/,
      'import java.util.StringJoiner;\n',
    ),
    [['java', 'Main.java']],
  ],
  c: (id, source) => [
    'main.c',
    `#include <stdio.h>\n${source}\n${lists.map((l, i) => `static int l${i}[] = {${l.join(', ').replace('-2147483648', '-2147483647 - 1') || 0}};`).join('\n')}\nint main(void) {\n${lists.map((l, i) => `  ${id}_sort(l${i}, ${l.length}); for (int i = 0; i < ${l.length}; i++) printf(i ? " %d" : "%d", l${i}[i]); puts("");`).join('\n')}\n}`,
    [
      [
        'clang',
        '-std=c11',
        '-Wall',
        '-Wextra',
        '-Werror',
        '-fsanitize=address,undefined',
        'main.c',
        '-o',
        'main',
      ],
      ['./main'],
    ],
  ],
  cpp: (id, source) => [
    'main.cpp',
    `#include <iostream>\n${source}\nint main() { std::vector<std::vector<int>> all = {${braces('std::vector<int>{', '}').replace('-2147483648', '-2147483647 - 1')}}; for (auto& a : all) { ${id}Sort(a); for (std::size_t i = 0; i < a.size(); i++) std::cout << (i ? " " : "") << a[i]; std::cout << "\\n"; } }`,
    [
      [
        'clang++',
        '-std=c++17',
        '-Wall',
        '-Wextra',
        '-Werror',
        '-fsanitize=address,undefined',
        'main.cpp',
        '-o',
        'main',
      ],
      ['./main'],
    ],
  ],
  cs: (id, source) => [
    'Program.cs',
    `foreach (var a in new int[][] {${braces('new int[] {', '}')}}) { ${pascal(id)}.Sort(a); System.Console.WriteLine(string.Join(" ", a)); }\n${source}`,
    [['dotnet', 'run', '--project', 'main.csproj']],
    {
      'main.csproj':
        '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework></PropertyGroup></Project>',
    },
  ],
  go: (id, source) => [
    'main.go',
    `package main\n\nimport "fmt"\n\n${source}\nfunc main() {\n\tfor _, a := range [][]${id === 'radix' ? 'int32' : 'int'}{${braces('{', '}')}} {\n\t\t${id}Sort(a)\n\t\tfor i, v := range a {\n\t\t\tif i > 0 {\n\t\t\t\tfmt.Print(" ")\n\t\t\t}\n\t\t\tfmt.Print(v)\n\t\t}\n\t\tfmt.Println()\n\t}\n}\n`,
    [['go', 'run', 'main.go']],
  ],
  ts: (id, source) => [
    'main.ts',
    `${source}\nfor (const a of ${JSON.stringify(lists)}) { ${id}Sort(a); console.log(a.join(' ')); }`,
    [
      [tsc, '--strict', '--noEmit', '--target', 'es2022', 'main.ts'],
      ['node', 'main.ts'],
    ],
  ],
  rs: (id, source) => [
    'main.rs',
    `${source}\nfn main() { let lists: Vec<Vec<i32>> = vec![${braces('vec![', ']')}]; for mut a in lists { ${id}_sort(&mut a); println!("{}", a.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(" ")); } }`,
    [['rustc', '-D', 'warnings', 'main.rs'], ['./main']],
  ],
  kt: (id, source) => [
    'main.kt',
    `${source}\nfun main() { for (a in listOf(${braces('intArrayOf(', ')').replace('-2147483648', 'Int.MIN_VALUE')})) { ${id}Sort(a); println(a.joinToString(" ")) } }`,
    [
      ['kotlinc', '-Werror', 'main.kt', '-include-runtime', '-d', 'main.jar'],
      ['java', '-jar', 'main.jar'],
    ],
  ],
  swift: (id, source) => [
    'main.swift',
    `${source}\nlet lists: [[${id === 'radix' ? 'Int32' : 'Int'}]] = [${braces('[', ']')}]\nfor list in lists { var a = list; ${id}Sort(&a); print(a.map { String($0) }.joined(separator: " ")) }`,
    [['swiftc', '-warnings-as-errors', 'main.swift'], ['./main']],
  ],
  php: (id, source) => [
    'main.php',
    `${source}\nforeach ([${braces('[', ']')}] as $a) { ${id}Sort($a); echo implode(' ', $a), "\\n"; }`,
    [['php', 'main.php']],
  ],
};

const run = promisify(execFile);
let failed = 0;
const root = mkdtempSync(join(tmpdir(), 'check-code-'));
async function check(language, wrap) {
  let passed = 0;
  for (const id of algorithms) {
    const cwd = join(root, language, id);
    mkdirSync(cwd, { recursive: true });
    try {
      const source = readFileSync(new URL(`${id}.${language}`, code), 'utf8');
      const [file, text, commands, extra = {}] = wrap(id, source);
      for (const [name, content] of Object.entries({ [file]: text, ...extra })) {
        writeFileSync(join(cwd, name), content);
      }
      let output = '';
      for (const [command, ...args] of commands) {
        output = (await run(command, args, { cwd })).stdout;
      }
      const lines = output.replace(/\r/g, '').split('\n');
      const wrong = expected.findIndex((line, i) => lines[i] !== line);
      if (wrong >= 0) throw new Error(`list ${wrong} came back unsorted`);
      passed++;
    } catch (error) {
      // macOS has a `java` command even when no Java is installed.
      const missing =
        error.code === 'ENOENT' || `${error.stderr}`.includes('Unable to locate a Java Runtime');
      if (missing) {
        console.log(`${language}: skipped, its compiler isn't installed`);
        passed = null;
        if (process.env.CI) failed++;
        break;
      }
      failed++;
      console.error(`${id}.${language}: ${error.stderr || error.stdout || error.message}`);
    }
  }
  if (passed !== null) console.log(`${language}: ${passed} of ${algorithms.length} sort correctly`);
}
await Promise.all(Object.entries(languages).map((entry) => check(...entry)));
rmSync(root, { recursive: true });
process.exitCode = failed ? 1 : 0;
