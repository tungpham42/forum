// Apartment numbers: block A-D, floor 1-18, then the apartment on that floor as 01-08.
// For example B605, B806 and A1808.
export const APARTMENT_COOKIE = "apartment";

export const BLOCKS = ["A", "B", "C", "D"];
export const FLOORS = Array.from({ length: 18 }, (_, i) => i + 1);
export const UNITS = Array.from({ length: 8 }, (_, i) => `0${i + 1}`);

export const APARTMENT_ERROR = "Số căn hộ không hợp lệ. Gồm tòa A-D, tầng 1-18 và căn 01-08, ví dụ B605 hoặc A1808.";

const APARTMENT = /^[A-D](?:[1-9]|1[0-8])0[1-8]$/;

// The number in its stored form ("b605 " -> "B605"), or null if there is no such apartment.
export function parseApartment(input: unknown) {
  const number = String(input ?? "").trim().toUpperCase();
  return APARTMENT.test(number) ? number : null;
}
