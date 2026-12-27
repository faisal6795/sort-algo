// Finds the smallest and the largest in one pass, so it needs half as many passes.
function selectionSort(a: number[]): void {
  for (let lo = 0, hi = a.length - 1; lo < hi; lo++, hi--) {
    let min = lo;
    let max = lo;
    for (let i = lo + 1; i <= hi; i++) {
      if (a[i] < a[min]) min = i;
      else if (a[i] > a[max]) max = i;
    }
    [a[lo], a[min]] = [a[min], a[lo]];
    // The largest value was at lo, so the first swap moved it.
    if (max === lo) max = min;
    [a[hi], a[max]] = [a[max], a[hi]];
  }
}
