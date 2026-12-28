# Moves a gap down the heap instead of swapping, which halves the writes.
def sift_down(a, root, size):
    value = a[root]
    while (child := 2 * root + 1) < size:
        if child + 1 < size and a[child + 1] > a[child]:
            child += 1
        if a[child] <= value:
            break
        a[root] = a[child]
        root = child
    a[root] = value


def heap_sort(a):
    for i in range(len(a) // 2 - 1, -1, -1):
        sift_down(a, i, len(a))
    for end in range(len(a) - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift_down(a, 0, end)
