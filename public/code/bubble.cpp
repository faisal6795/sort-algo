// Stops each pass at the last swap, because everything after it is already in order.
#include <utility>
#include <vector>

void bubbleSort(std::vector<int>& a) {
  const int n = static_cast<int>(a.size());
  int end = n - 1;
  while (end > 0) {
    int lastSwap = 0;
    for (int j = 0; j < end; j++) {
      if (a[j] > a[j + 1]) {
        std::swap(a[j], a[j + 1]);
        lastSwap = j;
      }
    }
    end = lastSwap;
  }
}
