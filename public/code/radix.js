// Sorts one byte at a time, so any 32-bit integers take four passes.
// Flipping the sign bit puts negative numbers first.
const digit = (value, shift) => ((value ^ 0x80000000) >>> shift) & 255;

function radixSort(a) {
  let from = a;
  let to = new Array(a.length);
  for (let shift = 0; shift < 32; shift += 8) {
    const starts = new Array(257).fill(0);
    for (const value of from) starts[digit(value, shift) + 1]++;
    for (let i = 0; i < 256; i++) starts[i + 1] += starts[i];
    for (const value of from) to[starts[digit(value, shift)]++] = value;
    [from, to] = [to, from];
  }
}
