// Finds the smallest and the largest in one pass, so it needs half as many passes.
#include <utility>
#include <vector>

void selectionSort(std::vector<int>& a) {
  const int n = static_cast<int>(a.size());
  for (int lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
    int min = lo;
    int max = lo;
    for (int i = lo + 1; i <= hi; i++) {
      if (a[i] < a[min]) min = i;
      else if (a[i] > a[max]) max = i;
    }
    std::swap(a[lo], a[min]);
    // The largest value was at lo, so the first swap moved it.
    if (max == lo) max = min;
    std::swap(a[hi], a[max]);
  }
}
