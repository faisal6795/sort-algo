// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
var gaps = []int{701, 301, 132, 57, 23, 10, 4, 1}

func shellSort(a []int) {
	for _, gap := range gaps {
		for i := gap; i < len(a); i++ {
			value := a[i]
			j := i
			for ; j >= gap && a[j-gap] > value; j -= gap {
				a[j] = a[j-gap]
			}
			a[j] = value
		}
	}
}
