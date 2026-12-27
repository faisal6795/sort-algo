// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
#include <vector>

static constexpr int gaps[] = {701, 301, 132, 57, 23, 10, 4, 1};

void shellSort(std::vector<int>& a) {
  const int n = static_cast<int>(a.size());
  for (int gap : gaps) {
    for (int i = gap; i < n; i++) {
      int value = a[i];
      int j = i;
      while (j >= gap && a[j - gap] > value) {
        a[j] = a[j - gap];
        j -= gap;
      }
      a[j] = value;
    }
  }
}
