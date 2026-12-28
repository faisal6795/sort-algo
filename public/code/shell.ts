// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
const GAPS = [701, 301, 132, 57, 23, 10, 4, 1];

function shellSort(a: number[]): void {
  for (const gap of GAPS) {
    for (let i = gap; i < a.length; i++) {
      const value = a[i];
      let j = i;
      while (j >= gap && a[j - gap] > value) {
        a[j] = a[j - gap];
        j -= gap;
      }
      a[j] = value;
    }
  }
}
