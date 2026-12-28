// Stops each pass at the last swap, because everything after it is already in order.
final class BubbleSort {
  static void swap(int[] a, int i, int j) {
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
  }

  static void bubbleSort(int[] a) {
    int end = a.length - 1;
    while (end > 0) {
      int lastSwap = 0;
      for (int j = 0; j < end; j++) {
        if (a[j] > a[j + 1]) {
          swap(a, j, j + 1);
          lastSwap = j;
        }
      }
      end = lastSwap;
    }
  }
}
