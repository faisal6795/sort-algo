// Shares one half-size buffer and skips halves that are already in order.
#include <vector>

static void sortRange(std::vector<int>& a, std::vector<int>& buffer, int lo, int hi) {
  if (hi - lo < 2) return;
  int mid = lo + (hi - lo) / 2;
  sortRange(a, buffer, lo, mid);
  sortRange(a, buffer, mid, hi);
  if (a[mid - 1] <= a[mid]) return;

  int left = mid - lo;
  for (int i = 0; i < left; i++) buffer[i] = a[lo + i];
  int i = 0;
  int j = mid;
  int k = lo;
  while (i < left && j < hi) a[k++] = a[j] < buffer[i] ? a[j++] : buffer[i++];
  while (i < left) a[k++] = buffer[i++];
}

void mergeSort(std::vector<int>& a) {
  const int n = static_cast<int>(a.size());
  std::vector<int> buffer((n + 1) / 2);
  sortRange(a, buffer, 0, n);
}
