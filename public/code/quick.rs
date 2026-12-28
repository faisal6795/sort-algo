// Picks the middle of three values as pivot and finishes small parts with insertion sort.
fn sort_range(a: &mut [i32], mut lo: usize, mut hi: usize) {
    while hi - lo > 16 {
        let mid = lo + (hi - lo) / 2;
        if a[mid] < a[lo] {
            a.swap(lo, mid);
        }
        if a[hi] < a[lo] {
            a.swap(lo, hi);
        }
        if a[hi] < a[mid] {
            a.swap(mid, hi);
        }
        let pivot = a[mid];
        let (mut i, mut j) = (lo, hi);
        while i <= j {
            while a[i] < pivot {
                i += 1;
            }
            while a[j] > pivot {
                j -= 1;
            }
            if i <= j {
                a.swap(i, j);
                i += 1;
                j -= 1;
            }
        }
        // Recurse into the smaller part only, so the call stack stays shallow.
        if j - lo < hi - i {
            sort_range(a, lo, j);
            lo = i;
        } else {
            sort_range(a, i, hi);
            hi = j;
        }
    }
    for i in lo + 1..=hi {
        let value = a[i];
        let mut j = i;
        while j > lo && a[j - 1] > value {
            a[j] = a[j - 1];
            j -= 1;
        }
        a[j] = value;
    }
}

fn quick_sort(a: &mut [i32]) {
    let n = a.len();
    if n > 1 {
        sort_range(a, 0, n - 1);
    }
}
