// Moves a gap down the heap instead of swapping, which halves the writes.
func siftDown(_ a: inout [Int], from start: Int, size: Int) {
    var root = start
    let value = a[root]
    while 2 * root + 1 < size {
        var child = 2 * root + 1
        if child + 1 < size && a[child + 1] > a[child] { child += 1 }
        if a[child] <= value { break }
        a[root] = a[child]
        root = child
    }
    a[root] = value
}

func heapSort(_ a: inout [Int]) {
    for i in (0..<a.count / 2).reversed() {
        siftDown(&a, from: i, size: a.count)
    }
    for end in a.indices.dropFirst().reversed() {
        a.swapAt(0, end)
        siftDown(&a, from: 0, size: end)
    }
}
