// Stops each pass at the last swap, because everything after it is already in order.
static class BubbleSort
{
  public static void Sort(int[] a)
  {
    int end = a.Length - 1;
    while (end > 0)
    {
      int lastSwap = 0;
      for (int j = 0; j < end; j++)
      {
        if (a[j] > a[j + 1])
        {
          (a[j], a[j + 1]) = (a[j + 1], a[j]);
          lastSwap = j;
        }
      }
      end = lastSwap;
    }
  }
}
