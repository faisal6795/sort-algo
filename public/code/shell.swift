// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
let gaps = [701, 301, 132, 57, 23, 10, 4, 1]

func shellSort(_ a: inout [Int]) {
    for gap in gaps where gap < a.count {
        for i in gap..<a.count {
            let value = a[i]
            var j = i
            while j >= gap && a[j - gap] > value {
                a[j] = a[j - gap]
                j -= gap
            }
            a[j] = value
        }
    }
}
