// Stops each pass at the last swap, because everything after it is already in order.
fun bubbleSort(a: IntArray) {
    var end = a.lastIndex
    while (end > 0) {
        var lastSwap = 0
        for (j in 0 until end) {
            if (a[j] > a[j + 1]) {
                a[j] = a[j + 1].also { a[j + 1] = a[j] }
                lastSwap = j
            }
        }
        end = lastSwap
    }
}
