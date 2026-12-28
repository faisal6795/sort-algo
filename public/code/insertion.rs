// Shifts larger values up and writes each value once, instead of swapping it along.
fn insertion_sort(a: &mut [i32]) {
    for i in 1..a.len() {
        let value = a[i];
        let mut j = i;
        while j > 0 && a[j - 1] > value {
            a[j] = a[j - 1];
            j -= 1;
        }
        a[j] = value;
    }
}
