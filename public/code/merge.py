# Shares one half-size buffer and skips halves that are already in order.
def sort_range(a, buffer, lo, hi):
    if hi - lo < 2:
        return
    mid = (lo + hi) // 2
    sort_range(a, buffer, lo, mid)
    sort_range(a, buffer, mid, hi)
    if a[mid - 1] <= a[mid]:
        return

    left = mid - lo
    buffer[:left] = a[lo:mid]
    i, j, k = 0, mid, lo
    while i < left and j < hi:
        if a[j] < buffer[i]:
            a[k] = a[j]
            j += 1
        else:
            a[k] = buffer[i]
            i += 1
        k += 1
    a[k : k + left - i] = buffer[i:left]


def merge_sort(a):
    sort_range(a, [0] * ((len(a) + 1) // 2), 0, len(a))
