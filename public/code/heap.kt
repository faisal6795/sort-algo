// Moves a gap down the heap instead of swapping, which halves the writes.
fun siftDown(a: IntArray, start: Int, size: Int) {
    var root = start
    val value = a[root]
    while (2 * root + 1 < size) {
        var child = 2 * root + 1
        if (child + 1 < size && a[child + 1] > a[child]) child++
        if (a[child] <= value) break
        a[root] = a[child]
        root = child
    }
    a[root] = value
}

fun heapSort(a: IntArray) {
    for (i in a.size / 2 - 1 downTo 0) siftDown(a, i, a.size)
    for (end in a.lastIndex downTo 1) {
        a[0] = a[end].also { a[end] = a[0] }
        siftDown(a, 0, end)
    }
}
