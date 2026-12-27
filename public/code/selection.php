<?php
// Finds the smallest and the largest in one pass, so it needs half as many passes.
function selectionSort(array &$a): void
{
    for ($lo = 0, $hi = count($a) - 1; $lo < $hi; $lo++, $hi--) {
        $min = $max = $lo;
        for ($i = $lo + 1; $i <= $hi; $i++) {
            if ($a[$i] < $a[$min]) $min = $i;
            elseif ($a[$i] > $a[$max]) $max = $i;
        }
        [$a[$lo], $a[$min]] = [$a[$min], $a[$lo]];
        // The largest value was at $lo, so the first swap moved it.
        if ($max === $lo) $max = $min;
        [$a[$hi], $a[$max]] = [$a[$max], $a[$hi]];
    }
}
