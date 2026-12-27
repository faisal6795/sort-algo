// Shares one half-size buffer and skips halves that are already in order.
func sortWith(a, buffer []int) {
	if len(a) < 2 {
		return
	}
	mid := len(a) / 2
	sortWith(a[:mid], buffer)
	sortWith(a[mid:], buffer)
	if a[mid-1] <= a[mid] {
		return
	}

	left := buffer[:copy(buffer, a[:mid])]
	i, j, k := 0, mid, 0
	for i < len(left) && j < len(a) {
		if a[j] < left[i] {
			a[k] = a[j]
			j++
		} else {
			a[k] = left[i]
			i++
		}
		k++
	}
	copy(a[k:], left[i:])
}

func mergeSort(a []int) {
	sortWith(a, make([]int, (len(a)+1)/2))
}
