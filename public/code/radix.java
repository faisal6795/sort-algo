// Sorts one byte at a time, so any 32-bit integers take four passes.
final class RadixSort {
  // Flipping the sign bit puts negative numbers first.
  static int digit(int value, int shift) {
    return ((value ^ Integer.MIN_VALUE) >>> shift) & 255;
  }

  static void radixSort(int[] a) {
    int[] from = a;
    int[] to = new int[a.length];
    for (int shift = 0; shift < 32; shift += 8) {
      int[] starts = new int[257];
      for (int value : from) starts[digit(value, shift) + 1]++;
      for (int i = 0; i < 256; i++) starts[i + 1] += starts[i];
      for (int value : from) to[starts[digit(value, shift)]++] = value;
      int[] temp = from;
      from = to;
      to = temp;
    }
  }
}
