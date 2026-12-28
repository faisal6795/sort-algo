// Picks the middle of three values as pivot and finishes small parts with insertion sort.
final class QuickSort {
  static void swap(int[] a, int i, int j) {
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
  }

  static void sortRange(int[] a, int lo, int hi) {
    while (hi - lo > 16) {
      int mid = lo + (hi - lo) / 2;
      if (a[mid] < a[lo]) swap(a, lo, mid);
      if (a[hi] < a[lo]) swap(a, lo, hi);
      if (a[hi] < a[mid]) swap(a, mid, hi);
      int pivot = a[mid];
      int i = lo;
      int j = hi;
      while (i <= j) {
        while (a[i] < pivot) i++;
        while (a[j] > pivot) j--;
        if (i <= j) {
          swap(a, i, j);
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
    for (int i = lo + 1; i <= hi; i++) {
      int value = a[i];
      int j = i - 1;
      while (j >= lo && a[j] > value) {
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = value;
    }
  }

  static void quickSort(int[] a) {
    sortRange(a, 0, a.length - 1);
  }
}
