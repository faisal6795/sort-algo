// Finds the smallest and the largest in one pass, so it needs half as many passes.
fun selectionSort(a: IntArray) {
    var lo = 0
    var hi = a.lastIndex
    while (lo < hi) {
        var min = lo
        var max = lo
        for (i in lo + 1..hi) {
            if (a[i] < a[min]) min = i
            else if (a[i] > a[max]) max = i
        }
        a[lo] = a[min].also { a[min] = a[lo] }
        // The largest value was at lo, so the first swap moved it.
        if (max == lo) max = min
        a[hi] = a[max].also { a[max] = a[hi] }
        lo++
        hi--
    }
}
