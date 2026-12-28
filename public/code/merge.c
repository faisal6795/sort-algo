// Shares one half-size buffer and skips halves that are already in order.
// Returns false if there is no memory for the buffer.
#include <stdbool.h>
#include <stdlib.h>

static void sort_range(int a[], int buffer[], int lo, int hi) {
  if (hi - lo < 2) return;
  int mid = lo + (hi - lo) / 2;
  sort_range(a, buffer, lo, mid);
  sort_range(a, buffer, mid, hi);
  if (a[mid - 1] <= a[mid]) return;

  int left = mid - lo;
  for (int i = 0; i < left; i++) buffer[i] = a[lo + i];
  int i = 0;
  int j = mid;
  int k = lo;
  while (i < left && j < hi) a[k++] = a[j] < buffer[i] ? a[j++] : buffer[i++];
  while (i < left) a[k++] = buffer[i++];
}

bool merge_sort(int a[], int n) {
  int *buffer = malloc(((size_t)n + 1) / 2 * sizeof *buffer);
  if (!buffer) return n < 2;
  sort_range(a, buffer, 0, n);
  free(buffer);
  return true;
}
