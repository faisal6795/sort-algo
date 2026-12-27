// Stops each pass at the last swap, because everything after it is already in order.
static void swap(int a[], int i, int j) {
  int temp = a[i];
  a[i] = a[j];
  a[j] = temp;
}

void bubble_sort(int a[], int n) {
  int end = n - 1;
  while (end > 0) {
    int last_swap = 0;
    for (int j = 0; j < end; j++) {
      if (a[j] > a[j + 1]) {
        swap(a, j, j + 1);
        last_swap = j;
      }
    }
    end = last_swap;
  }
}
