// Sorts one byte at a time, so any 32-bit integers take four passes.
// Flipping the sign bit puts negative numbers first.
fun digit(value: Int, shift: Int) = ((value xor Int.MIN_VALUE) ushr shift) and 255

fun radixSort(a: IntArray) {
    var from = a
    var to = IntArray(a.size)
    for (shift in 0..24 step 8) {
        val starts = IntArray(257)
        for (value in from) starts[digit(value, shift) + 1]++
        for (i in 0 until 256) starts[i + 1] += starts[i]
        for (value in from) to[starts[digit(value, shift)]++] = value
        from = to.also { to = from }
    }
}
