// IBAN test strings generated from the ISO 13616 / ISO 7064 mod-97 rule. Pure functions: no browser, no staging access.
// They carry STRUCTURE only (country letters, two check digits, a digit body). No real bank account is represented.
// Used by the bank account cases TR-WAL-024 to 029. The rules the app enforces are not documented (Q-VR-06), so every
// string below is built from the sheet's wording: length 15 to 34, valid country code, valid check digits.

const toDigits = (text) => [...text].map((c) => (/[A-Z]/.test(c) ? String(c.charCodeAt(0) - 55) : c)).join('');

/** mod 97 of a long digit string, computed in chunks so no big integer is needed. */
function mod97(digits) {
  let remainder = 0;
  for (let i = 0; i < digits.length; i += 7) remainder = Number(String(remainder) + digits.slice(i, i + 7)) % 97;
  return remainder;
}

/** Check digits for a country and a body: 98 - mod97(body + country + "00"). */
function checkDigits(country, body) {
  return String(98 - mod97(toDigits(`${body}${country}00`))).padStart(2, '0');
}

/** A digit body of the given length, deterministic so failures can be reproduced. */
const bodyOf = (length) => '1234567890'.repeat(Math.ceil(length / 10)).slice(0, length);

/** True when the string passes the mod-97 check (rotate four characters, convert letters, mod 97 equals 1). */
export function isValidIban(iban) {
  const compact = iban.replace(/\s+/g, '');
  return mod97(toDigits(compact.slice(4) + compact.slice(0, 4))) === 1;
}

/**
 * A structurally valid IBAN of an exact total length (country letters, check digits, digit body).
 * @param {number} totalLength 5 and above (country 2 + check 2 + body)
 * @param {string} [country]
 */
export function validIban(totalLength, country = 'SA') {
  const body = bodyOf(totalLength - 4);
  return `${country}${checkDigits(country, body)}${body}`;
}

/** The same IBAN with wrong check digits (the next two-digit value that does not validate). */
export function invalidCheckDigits(iban) {
  const current = Number(iban.slice(2, 4));
  let next = (current + 1) % 100;
  if (next < 2) next = 2;
  const candidate = `${iban.slice(0, 2)}${String(next).padStart(2, '0')}${iban.slice(4)}`;
  return isValidIban(candidate) ? invalidCheckDigits(candidate) : candidate;
}

/** An IBAN whose check digits are valid FOR the given country code, but the country code itself is not a real country. */
export function invalidCountry(totalLength, country = 'ZZ') {
  return validIban(totalLength, country);
}

/** The IBAN written with a space after every four characters (the way people copy it). */
export function withSpaces(iban) {
  return iban.replace(/(.{4})/g, '$1 ').trim();
}

/** The IBAN with an unsupported special character inside it. */
export function withSpecialCharacter(iban, character = '@') {
  return `${iban.slice(0, 4)}${character}${iban.slice(4)}`;
}

/** The four length boundaries of TR-WAL-024: 14, 15, 34, 35 characters, with whether each is allowed (15 to 34). */
export function ibanLengthCases() {
  return [14, 15, 34, 35].map((length) => ({ length, iban: validIban(length), valid: length >= 15 && length <= 34 }));
}

/** An account-holder name of an exact length. */
export const holderOfLength = (length, character = 'a') => character.repeat(length);
