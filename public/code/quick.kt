// Picks the middle of three values as pivot and finishes small parts with insertion sort.
fun swap(a: IntArray, i: Int, j: Int) {
    a[i] = a[j].also { a[j] = a[i] }
}

fun sortRange(a: IntArray, start: Int, end: Int) {
    var lo = start
    var hi = end
    while (hi - lo > 16) {
        val mid = (lo + hi) ushr 1
        if (a[mid] < a[lo]) swap(a, lo, mid)
        if (a[hi] < a[lo]) swap(a, lo, hi)
        if (a[hi] < a[mid]) swap(a, mid, hi)
        val pivot = a[mid]
        var i = lo
        var j = hi
        while (i <= j) {
            while (a[i] < pivot) i++
            while (a[j] > pivot) j--
            if (i <= j) swap(a, i++, j--)
        }
        // Recurse into the smaller part only, so the call stack stays shallow.
        if (j - lo < hi - i) {
            sortRange(a, lo, j)
            lo = i
        } else {
            sortRange(a, i, hi)
            hi = j
        }
    }
    for (i in lo + 1..hi) {
        val value = a[i]
        var j = i - 1
        while (j >= lo && a[j] > value) {
            a[j + 1] = a[j]
            j--
        }
        a[j + 1] = value
    }
}

fun quickSort(a: IntArray) = sortRange(a, 0, a.lastIndex)
