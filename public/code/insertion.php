<?php
// Shifts larger values up and writes each value once, instead of swapping it along.
function insertionSort(array &$a): void
{
    $n = count($a);
    for ($i = 1; $i < $n; $i++) {
        $value = $a[$i];
        for ($j = $i - 1; $j >= 0 && $a[$j] > $value; $j--) $a[$j + 1] = $a[$j];
        $a[$j + 1] = $value;
    }
}
