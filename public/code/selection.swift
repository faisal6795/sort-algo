// Finds the smallest and the largest in one pass, so it needs half as many passes.
func selectionSort(_ a: inout [Int]) {
    var lo = 0
    var hi = a.count - 1
    while lo < hi {
        var min = lo
        var max = lo
        for i in lo + 1...hi {
            if a[i] < a[min] {
                min = i
            } else if a[i] > a[max] {
                max = i
            }
        }
        a.swapAt(lo, min)
        // The largest value was at lo, so the first swap moved it.
        if max == lo { max = min }
        a.swapAt(hi, max)
        lo += 1
        hi -= 1
    }
}
