<?php
// Picks the middle of three values as pivot and finishes small parts with insertion sort.
function sortRange(array &$a, int $lo, int $hi): void
{
    while ($hi - $lo > 16) {
        $mid = ($lo + $hi) >> 1;
        if ($a[$mid] < $a[$lo]) [$a[$lo], $a[$mid]] = [$a[$mid], $a[$lo]];
        if ($a[$hi] < $a[$lo]) [$a[$lo], $a[$hi]] = [$a[$hi], $a[$lo]];
        if ($a[$hi] < $a[$mid]) [$a[$mid], $a[$hi]] = [$a[$hi], $a[$mid]];
        $pivot = $a[$mid];
        $i = $lo;
        $j = $hi;
        while ($i <= $j) {
            while ($a[$i] < $pivot) $i++;
            while ($a[$j] > $pivot) $j--;
            if ($i <= $j) {
                [$a[$i], $a[$j]] = [$a[$j], $a[$i]];
                $i++;
                $j--;
            }
        }
        // Recurse into the smaller part only, so the call stack stays shallow.
        if ($j - $lo < $hi - $i) {
            sortRange($a, $lo, $j);
            $lo = $i;
        } else {
            sortRange($a, $i, $hi);
            $hi = $j;
        }
    }
    for ($i = $lo + 1; $i <= $hi; $i++) {
        $value = $a[$i];
        for ($j = $i - 1; $j >= $lo && $a[$j] > $value; $j--) $a[$j + 1] = $a[$j];
        $a[$j + 1] = $value;
    }
}

function quickSort(array &$a): void
{
    sortRange($a, 0, count($a) - 1);
}
