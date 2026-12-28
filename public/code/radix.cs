// Sorts one byte at a time, so any 32-bit integers take four passes.
static class RadixSort
{
  // Flipping the sign bit puts negative numbers first.
  static int Digit(int value, int shift) =>
    (int)(((uint)value ^ 0x80000000u) >> shift) & 255;

  public static void Sort(int[] a)
  {
    int[] from = a;
    int[] to = new int[a.Length];
    for (int shift = 0; shift < 32; shift += 8)
    {
      int[] starts = new int[257];
      foreach (int value in from) starts[Digit(value, shift) + 1]++;
      for (int i = 0; i < 256; i++) starts[i + 1] += starts[i];
      foreach (int value in from) to[starts[Digit(value, shift)]++] = value;
      (from, to) = (to, from);
    }
  }
}
