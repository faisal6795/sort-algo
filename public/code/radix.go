// Sorts one byte at a time, so any 32-bit integers take four passes.
// Flipping the sign bit puts negative numbers first.
func digit(value int32, shift int) int {
	return int((uint32(value)^0x80000000)>>shift) & 255
}

func radixSort(a []int32) {
	from, to := a, make([]int32, len(a))
	for shift := 0; shift < 32; shift += 8 {
		var starts [257]int
		for _, value := range from {
			starts[digit(value, shift)+1]++
		}
		for i := 0; i < 256; i++ {
			starts[i+1] += starts[i]
		}
		for _, value := range from {
			d := digit(value, shift)
			to[starts[d]] = value
			starts[d]++
		}
		from, to = to, from
	}
}
