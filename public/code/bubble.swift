// Stops each pass at the last swap, because everything after it is already in order.
func bubbleSort(_ a: inout [Int]) {
    var end = a.count - 1
    while end > 0 {
        var lastSwap = 0
        for j in 0..<end where a[j] > a[j + 1] {
            a.swapAt(j, j + 1)
            lastSwap = j
        }
        end = lastSwap
    }
}
