"use server";
import { APARTMENT_ERROR, parseApartment } from "@/lib/apartment";
import { getUser, startApartmentSession } from "@/lib/session";

// Returns a message to show when the number isn't an apartment.
export async function signInApartment(input: string) {
  const number = parseApartment(input);
  if (!number) return APARTMENT_ERROR;
  // staff stay signed in as themselves
  if (!(await getUser())?.isStaff) await startApartmentSession(number);
  return null;
}
