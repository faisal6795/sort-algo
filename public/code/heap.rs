// Moves a gap down the heap instead of swapping, which halves the writes.
fn sift_down(a: &mut [i32], mut root: usize, size: usize) {
    let value = a[root];
    loop {
        let mut child = 2 * root + 1;
        if child >= size {
            break;
        }
        if child + 1 < size && a[child + 1] > a[child] {
            child += 1;
        }
        if a[child] <= value {
            break;
        }
        a[root] = a[child];
        root = child;
    }
    a[root] = value;
}

fn heap_sort(a: &mut [i32]) {
    let n = a.len();
    for i in (0..n / 2).rev() {
        sift_down(a, i, n);
    }
    for end in (1..n).rev() {
        a.swap(0, end);
        sift_down(a, 0, end);
    }
}
