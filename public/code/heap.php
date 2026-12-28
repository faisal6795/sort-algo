<?php
// Moves a gap down the heap instead of swapping, which halves the writes.
function siftDown(array &$a, int $root, int $size): void
{
    $value = $a[$root];
    while (($child = 2 * $root + 1) < $size) {
        if ($child + 1 < $size && $a[$child + 1] > $a[$child]) $child++;
        if ($a[$child] <= $value) break;
        $a[$root] = $a[$child];
        $root = $child;
    }
    $a[$root] = $value;
}

function heapSort(array &$a): void
{
    $n = count($a);
    for ($i = intdiv($n, 2) - 1; $i >= 0; $i--) siftDown($a, $i, $n);
    for ($end = $n - 1; $end > 0; $end--) {
        [$a[0], $a[$end]] = [$a[$end], $a[0]];
        siftDown($a, 0, $end);
    }
}
