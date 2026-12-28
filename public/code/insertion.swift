// Shifts larger values up and writes each value once, instead of swapping it along.
func insertionSort(_ a: inout [Int]) {
    for i in a.indices.dropFirst() {
        let value = a[i]
        var j = i - 1
        while j >= 0 && a[j] > value {
            a[j + 1] = a[j]
            j -= 1
        }
        a[j + 1] = value
    }
}
