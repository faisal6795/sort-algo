// Shifts larger values up and writes each value once, instead of swapping it along.
func insertionSort(a []int) {
	for i := 1; i < len(a); i++ {
		value := a[i]
		j := i - 1
		for ; j >= 0 && a[j] > value; j-- {
			a[j+1] = a[j]
		}
		a[j+1] = value
	}
}
