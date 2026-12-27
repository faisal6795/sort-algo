// Moves a gap down the heap instead of swapping, which halves the writes.
func siftDown(a []int, root, size int) {
	value := a[root]
	for {
		child := 2*root + 1
		if child >= size {
			break
		}
		if child+1 < size && a[child+1] > a[child] {
			child++
		}
		if a[child] <= value {
			break
		}
		a[root] = a[child]
		root = child
	}
	a[root] = value
}

func heapSort(a []int) {
	for i := len(a)/2 - 1; i >= 0; i-- {
		siftDown(a, i, len(a))
	}
	for end := len(a) - 1; end > 0; end-- {
		a[0], a[end] = a[end], a[0]
		siftDown(a, 0, end)
	}
}
