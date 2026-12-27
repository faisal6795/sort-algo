// Sorts one byte at a time, so any 32-bit integers take four passes.
#include <array>
#include <cstddef>
#include <cstdint>
#include <vector>

// Flipping the sign bit puts negative numbers first.
static int digit(int value, int shift) {
  return ((static_cast<std::uint32_t>(value) ^ 0x80000000u) >> shift) & 255;
}

void radixSort(std::vector<int>& a) {
  std::vector<int> buffer(a.size());
  for (int shift = 0; shift < 32; shift += 8) {
    std::array<std::size_t, 257> starts{};
    for (int value : a) starts[digit(value, shift) + 1]++;
    for (int i = 0; i < 256; i++) starts[i + 1] += starts[i];
    for (int value : a) buffer[starts[digit(value, shift)]++] = value;
    a.swap(buffer);
  }
}
