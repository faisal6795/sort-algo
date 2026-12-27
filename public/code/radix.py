# Sorts one byte at a time, so any 32-bit integers take four passes.
def radix_sort(a):
    for shift in range(0, 32, 8):
        buckets = [[] for _ in range(256)]
        for value in a:
            # Adding 2**31 puts negative numbers first.
            buckets[((value + 2**31) >> shift) & 255].append(value)
        a[:] = [value for bucket in buckets for value in bucket]
