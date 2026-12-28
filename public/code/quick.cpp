// Picks the middle of three values as pivot and finishes small parts with insertion sort.
#include <utility>
#include <vector>

static void sortRange(std::vector<int>& a, int lo, int hi) {
  while (hi - lo > 16) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] < a[lo]) std::swap(a[lo], a[mid]);
    if (a[hi] < a[lo]) std::swap(a[lo], a[hi]);
    if (a[hi] < a[mid]) std::swap(a[mid], a[hi]);
    int pivot = a[mid];
    int i = lo;
    int j = hi;
    while (i <= j) {
      while (a[i] < pivot) i++;
      while (a[j] > pivot) j--;
      if (i <= j) {
        std::swap(a[i], a[j]);
        i++;
        j--;
      }
    }
    // Recurse into the smaller part only, so the call stack stays shallow.
    if (j - lo < hi - i) {
      sortRange(a, lo, j);
      lo = i;
    } else {
      sortRange(a, i, hi);
      hi = j;
    }
  }
  for (int i = lo + 1; i <= hi; i++) {
    int value = a[i];
    int j = i - 1;
    while (j >= lo && a[j] > value) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = value;
  }
}

void quickSort(std::vector<int>& a) {
  const int n = static_cast<int>(a.size());
  sortRange(a, 0, n - 1);
}
