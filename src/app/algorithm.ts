import { Recorder, Run } from './run';

export interface Algorithm {
  /** Used in shared links, so existing ids must not change. */
  id: string;
  name: string;
  summary: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  stable: boolean;
  /** What the algorithm does to the array besides comparing. */
  writes: 'Swaps' | 'Overwrites';
  /** Each recorded step points at one of these lines. */
  pseudocode: string[];
  sort: (r: Recorder) => void;
}

export interface Racer {
  algorithm: Algorithm;
  run: Run;
}

function heapSort(r: Recorder): void {
  let end = r.size;

  function siftDown(root: number, compareLine: number, swapLine: number): void {
    const left = 2 * root + 1;
    const right = left + 1;
    let max = root;
    if (left < end && r.compare(left, max, compareLine) > 0) max = left;
    if (right < end && r.compare(right, max, compareLine) > 0) max = right;
    if (max === root) return;
    r.swap(root, max, swapLine);
    siftDown(max, compareLine, swapLine);
  }

  for (let i = Math.floor(end / 2) - 1; i >= 0; i--) siftDown(i, 0, 0);
  while (end > 1) {
    r.swap(0, --end, 2);
    siftDown(0, 4, 6);
  }
}

function quickSort(r: Recorder, left = 0, right = r.size - 1): void {
  if (left >= right) return;
  let pivot = Math.floor((left + right) / 2);
  let i = left;
  let j = right;
  while (i <= j) {
    while (r.compare(i, pivot, 3) < 0) i++;
    while (r.compare(j, pivot, 4) > 0) j--;
    if (i <= j) {
      if (i !== j) {
        r.swap(i, j, 5);
        // The pivot can be one of the two values that just moved.
        if (pivot === i) pivot = j;
        else if (pivot === j) pivot = i;
      }
      i++;
      j--;
    }
  }
  quickSort(r, left, j);
  quickSort(r, i, right);
}

function bubbleSort(r: Recorder): void {
  for (let end = r.size - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (r.compare(j, j + 1, 2) > 0) {
        r.swap(j, j + 1, 3);
        swapped = true;
      }
    }
    if (!swapped) return;
  }
}

function selectionSort(r: Recorder): void {
  for (let i = 0; i < r.size - 1; i++) {
    let min = i;
    for (let j = i + 1; j < r.size; j++) if (r.compare(j, min, 3) < 0) min = j;
    if (min !== i) r.swap(min, i, 5);
  }
}

/** Insertion sort over every `gap`-th value. */
function insertWithGap(r: Recorder, gap: number, compareLine: number, swapLine: number): void {
  for (let i = gap; i < r.size; i++) {
    for (let j = i; j >= gap && r.compare(j - gap, j, compareLine) > 0; j -= gap) {
      r.swap(j - gap, j, swapLine);
    }
  }
}

function shellSort(r: Recorder): void {
  for (let gap = Math.floor(r.size / 2); gap > 0; gap = Math.floor(gap / 2)) {
    insertWithGap(r, gap, 3, 4);
  }
}

function mergeSort(r: Recorder, start = 0, end = r.size): void {
  if (end - start < 2) return;
  const middle = Math.floor((start + end) / 2);
  mergeSort(r, start, middle);
  mergeSort(r, middle, end);

  const merged: number[] = [];
  let i = start;
  let j = middle;
  while (i < middle && j < end) {
    merged.push(r.values[r.compare(i, j, 4) <= 0 ? i++ : j++]);
  }
  while (i < middle) merged.push(r.values[i++]);
  while (j < end) merged.push(r.values[j++]);
  merged.forEach((value, k) => r.set(start + k, value, 7));
}

function radixSort(r: Recorder): void {
  const max = Math.max(...r.values);
  for (let place = 1; place <= max; place *= 10) {
    const buckets: number[][] = Array.from({ length: 10 }, () => []);
    for (const value of r.values) buckets[Math.floor(value / place) % 10].push(value);
    buckets.flat().forEach((value, i) => r.set(i, value, 4));
  }
}

export const ALGORITHMS: Algorithm[] = [
  {
    id: 'heap',
    name: 'Heap',
    summary:
      'Arranges the values as a heap, where every parent is larger than its children. The largest value is then always first, ready to move to the end.',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    stable: false,
    writes: 'Swaps',
    pseudocode: [
      'build a heap from the values',
      'while the heap has more than 1 value',
      '  swap its first and last, shrink it',
      '  sift the new first value down:',
      '    compare it with its children',
      '    if a child is larger',
      '      swap them and continue from there',
    ],
    sort: heapSort,
  },
  {
    id: 'quick',
    name: 'Quick',
    summary:
      'Picks a pivot, moves smaller values to its left and larger ones to its right, then does the same to each side.',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    stable: false,
    writes: 'Swaps',
    pseudocode: [
      'pick the middle value as the pivot',
      'start i at the left, j at the right',
      'while i and j have not crossed',
      '  move i right past values < pivot',
      '  move j left past values > pivot',
      '  swap the values at i and j',
      'repeat for the left and right parts',
    ],
    sort: (r) => quickSort(r),
  },
  {
    id: 'bubble',
    name: 'Bubble',
    summary:
      'Compares neighbours and swaps them if they are in the wrong order. Each pass carries the largest remaining value to the end.',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    writes: 'Swaps',
    pseudocode: [
      'repeat',
      '  for each pair of unsorted neighbours',
      '    if left > right',
      '      swap them',
      'until a pass makes no swaps',
    ],
    sort: bubbleSort,
  },
  {
    id: 'selection',
    name: 'Selection',
    summary:
      'Searches the unsorted part for its smallest value and moves it to the front. It makes few swaps but always needs every comparison.',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: false,
    writes: 'Swaps',
    pseudocode: [
      'for each position i',
      '  smallest = i',
      '  for each position j after i',
      '    if value j < smallest value',
      '      smallest = j',
      '  swap value i with the smallest',
    ],
    sort: selectionSort,
  },
  {
    id: 'insertion',
    name: 'Insertion',
    summary:
      'Grows a sorted section one value at a time, moving each new value back until it fits. Very quick when the data is nearly sorted.',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    writes: 'Swaps',
    pseudocode: [
      'for each value after the first',
      '  while the value before it is larger',
      '    swap them',
    ],
    sort: (r) => insertWithGap(r, 1, 1, 2),
  },
  {
    id: 'shell',
    name: 'Shell',
    summary:
      'Insertion sort that starts by comparing values far apart, then narrows the gap. Values cover long distances early, so the last pass has little to do.',
    best: 'O(n log n)',
    average: 'Depends on gaps',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: false,
    writes: 'Swaps',
    pseudocode: [
      'gap = half the number of values',
      'while gap > 0',
      '  for each value from position gap',
      '    while the value one gap back is larger',
      '      swap them',
      '  halve the gap',
    ],
    sort: shellSort,
  },
  {
    id: 'merge',
    name: 'Merge',
    summary:
      'Splits the values in half until each piece is sorted, then merges the pieces back together in order. It needs extra memory for the merging.',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: true,
    writes: 'Overwrites',
    pseudocode: [
      'split the values into two halves',
      'merge sort each half',
      'merge the halves:',
      '  while both halves have values left',
      '    compare the first value of each',
      '    move the smaller one to a buffer',
      '  move any values left to the buffer',
      '  write the buffer back to the array',
    ],
    sort: (r) => mergeSort(r),
  },
  {
    id: 'radix',
    name: 'Radix',
    summary:
      'Never compares two values. It groups them by their last digit, then the next, until every digit d has been used.',
    best: 'O(d · n)',
    average: 'O(d · n)',
    worst: 'O(d · n)',
    space: 'O(n)',
    stable: true,
    writes: 'Overwrites',
    pseudocode: [
      'for each digit, from the last to the first',
      '  for each value',
      '    add it to the bucket for its digit',
      '  for each value, bucket by bucket',
      '    write it back to the array',
    ],
    sort: radixSort,
  },
];
