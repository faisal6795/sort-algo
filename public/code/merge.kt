// Shares one half-size buffer and skips halves that are already in order.
fun sortRange(a: IntArray, buffer: IntArray, lo: Int, hi: Int) {
    if (hi - lo < 2) return
    val mid = (lo + hi) ushr 1
    sortRange(a, buffer, lo, mid)
    sortRange(a, buffer, mid, hi)
    if (a[mid - 1] <= a[mid]) return

    val left = mid - lo
    a.copyInto(buffer, 0, lo, mid)
    var i = 0
    var j = mid
    var k = lo
    while (i < left) {
        a[k++] = if (j < hi && a[j] < buffer[i]) a[j++] else buffer[i++]
    }
}

fun mergeSort(a: IntArray) = sortRange(a, IntArray((a.size + 1) / 2), 0, a.size)
