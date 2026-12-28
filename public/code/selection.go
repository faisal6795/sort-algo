// Finds the smallest and the largest in one pass, so it needs half as many passes.
func selectionSort(a []int) {
	for lo, hi := 0, len(a)-1; lo < hi; lo, hi = lo+1, hi-1 {
		smallest, largest := lo, lo
		for i := lo + 1; i <= hi; i++ {
			if a[i] < a[smallest] {
				smallest = i
			} else if a[i] > a[largest] {
				largest = i
			}
		}
		a[lo], a[smallest] = a[smallest], a[lo]
		// The largest value was at lo, so the first swap moved it.
		if largest == lo {
			largest = smallest
		}
		a[hi], a[largest] = a[largest], a[hi]
	}
}
