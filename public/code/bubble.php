<?php
// Stops each pass at the last swap, because everything after it is already in order.
function bubbleSort(array &$a): void
{
    $end = count($a) - 1;
    while ($end > 0) {
        $lastSwap = 0;
        for ($j = 0; $j < $end; $j++) {
            if ($a[$j] > $a[$j + 1]) {
                [$a[$j], $a[$j + 1]] = [$a[$j + 1], $a[$j]];
                $lastSwap = $j;
            }
        }
        $end = $lastSwap;
    }
}
