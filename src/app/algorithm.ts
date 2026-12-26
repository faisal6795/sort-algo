import { Recorder } from './run';

function heapSort(r: Recorder): void {
  let end = r.size;

  function siftDown(root: number): void {
    const left = 2 * root + 1;
    const right = left + 1;
    let max = root;
    if (left < end && r.values[left] > r.values[max]) max = left;
    if (right < end && r.values[right] > r.values[max]) max = right;
    if (max === root) return;
    r.swap(root, max, 0);
    siftDown(max);
  }

  for (let i = Math.floor(end / 2) - 1; i >= 0; i--) siftDown(i);
  while (end > 1) {
    r.swap(0, --end, 0);
    siftDown(0);
  }
}

function quickSort(r: Recorder, left = 0, right = r.size - 1): void {
  if (left >= right) return;
  const pivot = r.values[Math.floor((left + right) / 2)];
  let i = left;
  let j = right;
  while (i <= j) {
    while (r.values[i] < pivot) i++;
    while (r.values[j] > pivot) j--;
    if (i <= j) {
      if (i !== j) r.swap(i, j, 0);
      i++;
      j--;
    }
  }
  quickSort(r, left, j);
  quickSort(r, i, right);
}

function bubbleSort(r: Recorder): void {
  for (let end = r.size - 1; end > 0; end--) {
    for (let j = 0; j < end; j++) {
      if (r.values[j] > r.values[j + 1]) r.swap(j, j + 1, 0);
    }
  }
}

function selectionSort(r: Recorder): void {
  for (let i = 0; i < r.size - 1; i++) {
    let min = i;
    for (let j = i + 1; j < r.size; j++) if (r.values[j] < r.values[min]) min = j;
    if (min !== i) r.swap(min, i, 0);
  }
}

export const ALGORITHMS = [
  { name: 'Heap Sort', sort: heapSort },
  { name: 'Quick Sort', sort: (r: Recorder) => quickSort(r) },
  { name: 'Bubble Sort', sort: bubbleSort },
  { name: 'Selection Sort', sort: selectionSort },
];
