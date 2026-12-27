# Finds the smallest and the largest in one pass, so it needs half as many passes.
def selection_sort(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        smallest = largest = lo
        for i in range(lo + 1, hi + 1):
            if a[i] < a[smallest]:
                smallest = i
            elif a[i] > a[largest]:
                largest = i
        a[lo], a[smallest] = a[smallest], a[lo]
        # The largest value was at lo, so the first swap moved it.
        if largest == lo:
            largest = smallest
        a[hi], a[largest] = a[largest], a[hi]
        lo += 1
        hi -= 1
