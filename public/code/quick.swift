// Picks the middle of three values as pivot and finishes small parts with insertion sort.
func sortRange(_ a: inout [Int], _ start: Int, _ end: Int) {
    var lo = start
    var hi = end
    while hi - lo > 16 {
        let mid = (lo + hi) / 2
        if a[mid] < a[lo] { a.swapAt(lo, mid) }
        if a[hi] < a[lo] { a.swapAt(lo, hi) }
        if a[hi] < a[mid] { a.swapAt(mid, hi) }
        let pivot = a[mid]
        var i = lo
        var j = hi
        while i <= j {
            while a[i] < pivot { i += 1 }
            while a[j] > pivot { j -= 1 }
            if i <= j {
                a.swapAt(i, j)
                i += 1
                j -= 1
            }
        }
        // Recurse into the smaller part only, so the call stack stays shallow.
        if j - lo < hi - i {
            sortRange(&a, lo, j)
            lo = i
        } else {
            sortRange(&a, i, hi)
            hi = j
        }
    }
    var i = lo + 1
    while i <= hi {
        let value = a[i]
        var j = i - 1
        while j >= lo && a[j] > value {
            a[j + 1] = a[j]
            j -= 1
        }
        a[j + 1] = value
        i += 1
    }
}

func quickSort(_ a: inout [Int]) {
    sortRange(&a, 0, a.count - 1)
}
