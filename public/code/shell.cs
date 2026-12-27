// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
static class ShellSort
{
  static readonly int[] Gaps = {701, 301, 132, 57, 23, 10, 4, 1};

  public static void Sort(int[] a)
  {
    foreach (int gap in Gaps)
    {
      for (int i = gap; i < a.Length; i++)
      {
        int value = a[i];
        int j = i;
        while (j >= gap && a[j - gap] > value)
        {
          a[j] = a[j - gap];
          j -= gap;
        }
        a[j] = value;
      }
    }
  }
}
