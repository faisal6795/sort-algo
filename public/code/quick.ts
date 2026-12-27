// Picks the middle of three values as pivot and finishes small parts with insertion sort.
function sortRange(a: number[], lo: number, hi: number): void {
  while (hi - lo > 16) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < a[lo]) [a[lo], a[mid]] = [a[mid], a[lo]];
    if (a[hi] < a[lo]) [a[lo], a[hi]] = [a[hi], a[lo]];
    if (a[hi] < a[mid]) [a[mid], a[hi]] = [a[hi], a[mid]];
    const pivot = a[mid];
    let i = lo;
    let j = hi;
    while (i <= j) {
      while (a[i] < pivot) i++;
      while (a[j] > pivot) j--;
      if (i <= j) {
        [a[i], a[j]] = [a[j], a[i]];
        i++;
        j--;
      }
    }
    // Recurse into the smaller part only, so the call stack stays shallow.
    if (j - lo < hi - i) {
      sortRange(a, lo, j);
      lo = i;
    } else {
      sortRange(a, i, hi);
      hi = j;
    }
  }
  for (let i = lo + 1; i <= hi; i++) {
    const value = a[i];
    let j = i - 1;
    while (j >= lo && a[j] > value) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = value;
  }
}

function quickSort(a: number[]): void {
  sortRange(a, 0, a.length - 1);
}
