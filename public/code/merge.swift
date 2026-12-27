// Shares one half-size buffer and skips halves that are already in order.
func sortRange(_ a: inout [Int], _ buffer: inout [Int], _ lo: Int, _ hi: Int) {
    if hi - lo < 2 { return }
    let mid = (lo + hi) / 2
    sortRange(&a, &buffer, lo, mid)
    sortRange(&a, &buffer, mid, hi)
    if a[mid - 1] <= a[mid] { return }

    let left = mid - lo
    for i in 0..<left { buffer[i] = a[lo + i] }
    var i = 0
    var j = mid
    var k = lo
    while i < left {
        if j < hi && a[j] < buffer[i] {
            a[k] = a[j]
            j += 1
        } else {
            a[k] = buffer[i]
            i += 1
        }
        k += 1
    }
}

func mergeSort(_ a: inout [Int]) {
    var buffer = [Int](repeating: 0, count: (a.count + 1) / 2)
    sortRange(&a, &buffer, 0, a.count)
}
