// Shares one half-size buffer and skips halves that are already in order.
final class MergeSort {
  static void sortRange(int[] a, int[] buffer, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = lo + (hi - lo) / 2;
    sortRange(a, buffer, lo, mid);
    sortRange(a, buffer, mid, hi);
    if (a[mid - 1] <= a[mid]) return;

    int left = mid - lo;
    for (int i = 0; i < left; i++) buffer[i] = a[lo + i];
    int i = 0;
    int j = mid;
    int k = lo;
    while (i < left && j < hi) a[k++] = a[j] < buffer[i] ? a[j++] : buffer[i++];
    while (i < left) a[k++] = buffer[i++];
  }

  static void mergeSort(int[] a) {
    sortRange(a, new int[(a.length + 1) / 2], 0, a.length);
  }
}
