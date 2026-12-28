// Shifts larger values up and writes each value once, instead of swapping it along.
static class InsertionSort
{
  public static void Sort(int[] a)
  {
    for (int i = 1; i < a.Length; i++)
    {
      int value = a[i];
      int j = i - 1;
      while (j >= 0 && a[j] > value)
      {
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = value;
    }
  }
}
