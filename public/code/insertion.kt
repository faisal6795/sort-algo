// Shifts larger values up and writes each value once, instead of swapping it along.
fun insertionSort(a: IntArray) {
    for (i in 1 until a.size) {
        val value = a[i]
        var j = i - 1
        while (j >= 0 && a[j] > value) {
            a[j + 1] = a[j]
            j--
        }
        a[j + 1] = value
    }
}
