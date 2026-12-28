# Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
GAPS = (701, 301, 132, 57, 23, 10, 4, 1)


def shell_sort(a):
    for gap in GAPS:
        for i in range(gap, len(a)):
            value = a[i]
            j = i
            while j >= gap and a[j - gap] > value:
                a[j] = a[j - gap]
                j -= gap
            a[j] = value
