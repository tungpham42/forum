// Apartment numbers: block A or B, the apartment on that floor (A1, A2, B3 or B4), then floor 2-13.
// For example AA1-2, AB4-2 and BB3-13.
export const APARTMENT_COOKIE = "apartment";

export const BLOCKS = ["A", "B"];
export const FLOORS = Array.from({ length: 12 }, (_, i) => i + 2); // 2-13, no apartments on floor 1
export const UNITS = ["A1", "A2", "B3", "B4"];

export const APARTMENT_ERROR = "Số căn hộ không hợp lệ. Gồm tòa A-B, căn A1, A2, B3, B4 và tầng 2-13, ví dụ AA1-2 hoặc BB4-13.";

const APARTMENT = /^[AB](?:A[12]|B[34])-(?:[2-9]|1[0-3])$/;

// The number in its stored form ("aa1-2 " -> "AA1-2"), or null if there is no such apartment.
export function parseApartment(input: unknown) {
  const number = String(input ?? "").trim().toUpperCase();
  return APARTMENT.test(number) ? number : null;
}
