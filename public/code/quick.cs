// Picks the middle of three values as pivot and finishes small parts with insertion sort.
static class QuickSort
{
  static void SortRange(int[] a, int lo, int hi)
  {
    while (hi - lo > 16)
    {
      int mid = lo + (hi - lo) / 2;
      if (a[mid] < a[lo]) (a[lo], a[mid]) = (a[mid], a[lo]);
      if (a[hi] < a[lo]) (a[lo], a[hi]) = (a[hi], a[lo]);
      if (a[hi] < a[mid]) (a[mid], a[hi]) = (a[hi], a[mid]);
      int pivot = a[mid];
      int i = lo;
      int j = hi;
      while (i <= j)
      {
        while (a[i] < pivot) i++;
        while (a[j] > pivot) j--;
        if (i <= j)
        {
          (a[i], a[j]) = (a[j], a[i]);
          i++;
          j--;
        }
      }
      // Recurse into the smaller part only, so the call stack stays shallow.
      if (j - lo < hi - i)
      {
        SortRange(a, lo, j);
        lo = i;
      }
      else
      {
        SortRange(a, i, hi);
        hi = j;
      }
    }
    for (int i = lo + 1; i <= hi; i++)
    {
      int value = a[i];
      int j = i - 1;
      while (j >= lo && a[j] > value)
      {
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = value;
    }
  }

  public static void Sort(int[] a)
  {
    SortRange(a, 0, a.Length - 1);
  }
}
