// Picks the middle of three values as pivot and finishes small parts with insertion sort.
func quickSort(a []int) {
	for len(a) > 16 {
		mid, last := len(a)/2, len(a)-1
		if a[mid] < a[0] {
			a[0], a[mid] = a[mid], a[0]
		}
		if a[last] < a[0] {
			a[0], a[last] = a[last], a[0]
		}
		if a[last] < a[mid] {
			a[mid], a[last] = a[last], a[mid]
		}
		pivot := a[mid]
		i, j := 0, last
		for i <= j {
			for a[i] < pivot {
				i++
			}
			for a[j] > pivot {
				j--
			}
			if i <= j {
				a[i], a[j] = a[j], a[i]
				i++
				j--
			}
		}
		// Recurse into the smaller part only, so the call stack stays shallow.
		if j < last-i {
			quickSort(a[:j+1])
			a = a[i:]
		} else {
			quickSort(a[i:])
			a = a[:j+1]
		}
	}
	for i := 1; i < len(a); i++ {
		value := a[i]
		j := i - 1
		for ; j >= 0 && a[j] > value; j-- {
			a[j+1] = a[j]
		}
		a[j+1] = value
	}
}
