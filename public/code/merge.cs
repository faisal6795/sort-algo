// Shares one half-size buffer and skips halves that are already in order.
static class MergeSort
{
  static void SortRange(int[] a, int[] buffer, int lo, int hi)
  {
    if (hi - lo < 2) return;
    int mid = lo + (hi - lo) / 2;
    SortRange(a, buffer, lo, mid);
    SortRange(a, buffer, mid, hi);
    if (a[mid - 1] <= a[mid]) return;

    int left = mid - lo;
    System.Array.Copy(a, lo, buffer, 0, left);
    int i = 0;
    int j = mid;
    int k = lo;
    while (i < left && j < hi) a[k++] = a[j] < buffer[i] ? a[j++] : buffer[i++];
    while (i < left) a[k++] = buffer[i++];
  }

  public static void Sort(int[] a)
  {
    SortRange(a, new int[(a.Length + 1) / 2], 0, a.Length);
  }
}
