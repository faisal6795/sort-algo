// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
final class ShellSort {
  static final int[] GAPS = {701, 301, 132, 57, 23, 10, 4, 1};

  static void shellSort(int[] a) {
    for (int gap : GAPS) {
      for (int i = gap; i < a.length; i++) {
        int value = a[i];
        int j = i;
        while (j >= gap && a[j - gap] > value) {
          a[j] = a[j - gap];
          j -= gap;
        }
        a[j] = value;
      }
    }
  }
}
