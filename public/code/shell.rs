// Uses Ciura's gaps, which need fewer comparisons than halving the gap each time.
const GAPS: [usize; 8] = [701, 301, 132, 57, 23, 10, 4, 1];

fn shell_sort(a: &mut [i32]) {
    for gap in GAPS {
        for i in gap..a.len() {
            let value = a[i];
            let mut j = i;
            while j >= gap && a[j - gap] > value {
                a[j] = a[j - gap];
                j -= gap;
            }
            a[j] = value;
        }
    }
}
