<?php
// Sorts one byte at a time, so any 32-bit integers take four passes.
// Flipping the sign bit puts negative numbers first.
function digit(int $value, int $shift): int
{
    return (($value ^ 0x80000000) >> $shift) & 255;
}

function radixSort(array &$a): void
{
    $to = $a;
    for ($shift = 0; $shift < 32; $shift += 8) {
        $starts = array_fill(0, 257, 0);
        foreach ($a as $value) $starts[digit($value, $shift) + 1]++;
        for ($i = 0; $i < 256; $i++) $starts[$i + 1] += $starts[$i];
        foreach ($a as $value) $to[$starts[digit($value, $shift)]++] = $value;
        [$a, $to] = [$to, $a];
    }
}
