<?php
// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
const GAPS = [701, 301, 132, 57, 23, 10, 4, 1];

function shellSort(array &$a): void
{
    $n = count($a);
    foreach (GAPS as $gap) {
        for ($i = $gap; $i < $n; $i++) {
            $value = $a[$i];
            for ($j = $i; $j >= $gap && $a[$j - $gap] > $value; $j -= $gap) {
                $a[$j] = $a[$j - $gap];
            }
            $a[$j] = $value;
        }
    }
}
