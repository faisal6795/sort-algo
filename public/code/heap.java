// Moves a gap down the heap instead of swapping, which halves the writes.
final class HeapSort {
  static void swap(int[] a, int i, int j) {
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
  }

  static void siftDown(int[] a, int root, int size) {
    int value = a[root];
    int child;
    while ((child = 2 * root + 1) < size) {
      if (child + 1 < size && a[child + 1] > a[child]) child++;
      if (a[child] <= value) break;
      a[root] = a[child];
      root = child;
    }
    a[root] = value;
  }

  static void heapSort(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);
    for (int end = n - 1; end > 0; end--) {
      swap(a, 0, end);
      siftDown(a, 0, end);
    }
  }
}
