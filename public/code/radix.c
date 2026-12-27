// Sorts one byte at a time, so any 32-bit integers take four passes.
// Returns false if there is no memory for the buffer.
#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>

// Flipping the sign bit puts negative numbers first.
static int digit(int value, int shift) {
  return (((uint32_t)value ^ 0x80000000u) >> shift) & 255;
}

bool radix_sort(int a[], int n) {
  int *buffer = malloc((size_t)n * sizeof *buffer);
  if (!buffer) return n < 2;
  int *from = a;
  int *to = buffer;
  for (int shift = 0; shift < 32; shift += 8) {
    int starts[257] = {0};
    for (int i = 0; i < n; i++) starts[digit(from[i], shift) + 1]++;
    for (int i = 0; i < 256; i++) starts[i + 1] += starts[i];
    for (int i = 0; i < n; i++) to[starts[digit(from[i], shift)]++] = from[i];
    int *temp = from;
    from = to;
    to = temp;
  }
  free(buffer);
  return true;
}
