// Moves a gap down the heap instead of swapping, which halves the writes.
#include <utility>
#include <vector>

static void siftDown(std::vector<int>& a, int root, int size) {
  int value = a[root];
  int child;
  while ((child = 2 * root + 1) < size) {
    if (child + 1 < size && a[child + 1] > a[child]) child++;
    if (a[child] <= value) break;
    a[root] = a[child];
    root = child;
  }
  a[root] = value;
}

void heapSort(std::vector<int>& a) {
  const int n = static_cast<int>(a.size());
  for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);
  for (int end = n - 1; end > 0; end--) {
    std::swap(a[0], a[end]);
    siftDown(a, 0, end);
  }
}
