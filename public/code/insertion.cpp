// Shifts larger values up and writes each value once, instead of swapping it along.
#include <vector>

void insertionSort(std::vector<int>& a) {
  const int n = static_cast<int>(a.size());
  for (int i = 1; i < n; i++) {
    int value = a[i];
    int j = i - 1;
    while (j >= 0 && a[j] > value) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = value;
  }
}
