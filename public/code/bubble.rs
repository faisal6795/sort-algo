// Stops each pass at the last swap, because everything after it is already in order.
fn bubble_sort(a: &mut [i32]) {
    let mut end = a.len().saturating_sub(1);
    while end > 0 {
        let mut last_swap = 0;
        for j in 0..end {
            if a[j] > a[j + 1] {
                a.swap(j, j + 1);
                last_swap = j;
            }
        }
        end = last_swap;
    }
}
