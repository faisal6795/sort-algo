// Finds the smallest and the largest in one pass, so it needs half as many passes.
final class SelectionSort {
  static void swap(int[] a, int i, int j) {
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
  }

  static void selectionSort(int[] a) {
    for (int lo = 0, hi = a.length - 1; lo < hi; lo++, hi--) {
      int min = lo;
      int max = lo;
      for (int i = lo + 1; i <= hi; i++) {
        if (a[i] < a[min]) min = i;
        else if (a[i] > a[max]) max = i;
      }
      swap(a, lo, min);
      // The largest value was at lo, so the first swap moved it.
      if (max == lo) max = min;
      swap(a, hi, max);
    }
  }
}
