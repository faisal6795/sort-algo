# Stops each pass at the last swap, because everything after it is already in order.
def bubble_sort(a):
    end = len(a) - 1
    while end > 0:
        last_swap = 0
        for j in range(end):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                last_swap = j
        end = last_swap
