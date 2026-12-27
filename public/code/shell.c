// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
static const int gaps[] = {701, 301, 132, 57, 23, 10, 4, 1};

void shell_sort(int a[], int n) {
  for (int g = 0; g < 8; g++) {
    int gap = gaps[g];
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
