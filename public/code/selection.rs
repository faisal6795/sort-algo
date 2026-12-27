// Finds the smallest and the largest in one pass, so it needs half as many passes.
fn selection_sort(a: &mut [i32]) {
    let mut lo = 0;
    let mut hi = a.len().saturating_sub(1);
    while lo < hi {
        let (mut min, mut max) = (lo, lo);
        for i in lo + 1..=hi {
            if a[i] < a[min] {
                min = i;
            } else if a[i] > a[max] {
                max = i;
            }
        }
        a.swap(lo, min);
        // The largest value was at lo, so the first swap moved it.
        if max == lo {
            max = min;
        }
        a.swap(hi, max);
        lo += 1;
        hi -= 1;
    }
}
