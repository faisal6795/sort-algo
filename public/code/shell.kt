// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
val GAPS = intArrayOf(701, 301, 132, 57, 23, 10, 4, 1)

fun shellSort(a: IntArray) {
    for (gap in GAPS) {
        for (i in gap until a.size) {
            val value = a[i]
            var j = i
            while (j >= gap && a[j - gap] > value) {
                a[j] = a[j - gap]
                j -= gap
            }
            a[j] = value
        }
    }
}
