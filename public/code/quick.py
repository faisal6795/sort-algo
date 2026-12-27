# Picks the middle of three values as pivot and finishes small parts with insertion sort.
def sort_range(a, lo, hi):
    while hi - lo > 16:
        mid = (lo + hi) // 2
        pivot = sorted((a[lo], a[mid], a[hi]))[1]
        i, j = lo, hi
        while i <= j:
            while a[i] < pivot:
                i += 1
            while a[j] > pivot:
                j -= 1
            if i <= j:
                a[i], a[j] = a[j], a[i]
                i += 1
                j -= 1
        # Recurse into the smaller part only, so the call stack stays shallow.
        if j - lo < hi - i:
            sort_range(a, lo, j)
            lo = i
        else:
            sort_range(a, i, hi)
            hi = j
    for i in range(lo + 1, hi + 1):
        value = a[i]
        j = i - 1
        while j >= lo and a[j] > value:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = value


def quick_sort(a):
    sort_range(a, 0, len(a) - 1)
