// Shares one half-size buffer and skips halves that are already in order.
function sortRange(a: number[], buffer: number[], lo: number, hi: number): void {
  if (hi - lo < 2) return;
  const mid = (lo + hi) >> 1;
  sortRange(a, buffer, lo, mid);
  sortRange(a, buffer, mid, hi);
  if (a[mid - 1] <= a[mid]) return;

  const left = mid - lo;
  for (let i = 0; i < left; i++) buffer[i] = a[lo + i];
  let i = 0;
  let j = mid;
  let k = lo;
  while (i < left && j < hi) a[k++] = a[j] < buffer[i] ? a[j++] : buffer[i++];
  while (i < left) a[k++] = buffer[i++];
}

function mergeSort(a: number[]): void {
  sortRange(a, new Array<number>((a.length + 1) >> 1), 0, a.length);
}
