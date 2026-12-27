// Sorts one byte at a time, so any 32-bit integers take four passes.
// Flipping the sign bit puts negative numbers first.
fn digit(value: i32, shift: u32) -> usize {
    ((value as u32 ^ 0x80000000) >> shift) as usize & 255
}

fn radix_sort(a: &mut [i32]) {
    let mut from = a.to_vec();
    let mut to = vec![0; a.len()];
    for shift in [0, 8, 16, 24] {
        let mut starts = [0; 257];
        for &value in &from {
            starts[digit(value, shift) + 1] += 1;
        }
        for i in 0..256 {
            starts[i + 1] += starts[i];
        }
        for &value in &from {
            let d = digit(value, shift);
            to[starts[d]] = value;
            starts[d] += 1;
        }
        std::mem::swap(&mut from, &mut to);
    }
    a.copy_from_slice(&from);
}
