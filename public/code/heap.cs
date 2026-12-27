// Moves a gap down the heap instead of swapping, which halves the writes.
static class HeapSort
{
  static void SiftDown(int[] a, int root, int size)
  {
    int value = a[root];
    int child;
    while ((child = 2 * root + 1) < size)
    {
      if (child + 1 < size && a[child + 1] > a[child]) child++;
      if (a[child] <= value) break;
      a[root] = a[child];
      root = child;
    }
    a[root] = value;
  }

  public static void Sort(int[] a)
  {
    int n = a.Length;
    for (int i = n / 2 - 1; i >= 0; i--) SiftDown(a, i, n);
    for (int end = n - 1; end > 0; end--)
    {
      (a[0], a[end]) = (a[end], a[0]);
      SiftDown(a, 0, end);
    }
  }
}
