// Moves a gap down the heap instead of swapping, which halves the writes.
function siftDown(a: number[], root: number, size: number): void {
  const value = a[root];
  let child: number;
  while ((child = 2 * root + 1) < size) {
    if (child + 1 < size && a[child + 1] > a[child]) child++;
    if (a[child] <= value) break;
    a[root] = a[child];
    root = child;
  }
  a[root] = value;
}

function heapSort(a: number[]): void {
  const n = a.length;
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(a, i, n);
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    siftDown(a, 0, end);
  }
}
