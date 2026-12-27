// Shifts larger values up and writes each value once, instead of swapping it along.
final class InsertionSort {
  static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
      int value = a[i];
      int j = i - 1;
      while (j >= 0 && a[j] > value) {
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = value;
    }
  }
}
