// Sorts one byte at a time, so any 32-bit integers take four passes.
// Flipping the sign bit puts negative numbers first.
func digit(_ value: Int32, _ shift: UInt32) -> Int {
    Int((UInt32(bitPattern: value) ^ 0x8000_0000) >> shift & 255)
}

func radixSort(_ a: inout [Int32]) {
    var other = a
    for shift: UInt32 in [0, 8, 16, 24] {
        var starts = [Int](repeating: 0, count: 257)
        for value in a { starts[digit(value, shift) + 1] += 1 }
        for i in 0..<256 { starts[i + 1] += starts[i] }
        for value in a {
            let d = digit(value, shift)
            other[starts[d]] = value
            starts[d] += 1
        }
        swap(&a, &other)
    }
}
