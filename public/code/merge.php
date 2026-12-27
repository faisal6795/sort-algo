<?php
// Shares one half-size buffer and skips halves that are already in order.
function sortRange(array &$a, array &$buffer, int $lo, int $hi): void
{
    if ($hi - $lo < 2) return;
    $mid = ($lo + $hi) >> 1;
    sortRange($a, $buffer, $lo, $mid);
    sortRange($a, $buffer, $mid, $hi);
    if ($a[$mid - 1] <= $a[$mid]) return;

    $left = $mid - $lo;
    for ($i = 0; $i < $left; $i++) $buffer[$i] = $a[$lo + $i];
    $i = 0;
    $j = $mid;
    $k = $lo;
    while ($i < $left) {
        $a[$k++] = $j < $hi && $a[$j] < $buffer[$i] ? $a[$j++] : $buffer[$i++];
    }
}

function mergeSort(array &$a): void
{
    $buffer = [];
    sortRange($a, $buffer, 0, count($a));
}
