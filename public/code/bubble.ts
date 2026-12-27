// Stops each pass at the last swap, because everything after it is already in order.
function bubbleSort(a: number[]): void {
  let end = a.length - 1;
  while (end > 0) {
    let lastSwap = 0;
    for (let j = 0; j < end; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        lastSwap = j;
      }
    }
    end = lastSwap;
  }
}
