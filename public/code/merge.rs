// Shares one half-size buffer and skips halves that are already in order.
fn sort_range(a: &mut [i32], buffer: &mut [i32]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let mid = n / 2;
    sort_range(&mut a[..mid], buffer);
    sort_range(&mut a[mid..], buffer);
    if a[mid - 1] <= a[mid] {
        return;
    }

    buffer[..mid].copy_from_slice(&a[..mid]);
    let (mut i, mut j, mut k) = (0, mid, 0);
    while i < mid {
        if j < n && a[j] < buffer[i] {
            a[k] = a[j];
            j += 1;
        } else {
            a[k] = buffer[i];
            i += 1;
        }
        k += 1;
    }
}

fn merge_sort(a: &mut [i32]) {
    let mut buffer = vec![0; a.len() / 2 + 1];
    sort_range(a, &mut buffer);
}
