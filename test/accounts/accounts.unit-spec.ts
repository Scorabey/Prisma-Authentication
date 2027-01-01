import { describe, it, expect } from "vitest";
import {
  isValidEmail,
  isValidUuid,
  normalize,
  isScryptHash,
} from "../../src/accounts/accounts.repository";

describe("isValidUuid && isValidEmail && normalize", () => {
  describe("isValidUuid", () => {
    it.each([
      "550e8400-e29b-41d4-a716-446655440000",
      "550E8400-E29B-41D4-A716-446655440000",
      crypto.randomUUID(),
    ])('accepts "%s"', (id) => {
      expect(isValidUuid(id)).toBe(true);
    });

    it.each([
      "",
      "notValidId",
      "550e8400e29b41d4a716446655440000",
      "550e8400-e29b-41d4-a716-44665544000",
      "550e8400-e29b-41d4-a716-4466554400000",
      "g50e8400-e29b-41d4-a716-446655440000",
      " 550e8400-e29b-41d4-a716-446655440000",
      "550e8400-e29b-41d4-a716-446655440000 ",
    ])('rejects "%s"', (id) => {
      expect(isValidUuid(id)).toBe(false);
    });
  });
  describe("normalize", () => {
    it("trims leading and trailing whitespace", () => {
      expect(normalize("  test@example.com\n")).toBe("test@example.com");
    });

    it("converts to lowercase", () => {
      expect(normalize("Test@Example.COM")).toBe("test@example.com");
    });

    it("converts Unicode to NFC form", () => {
      expect(normalize("jose\u0301@mail.com")).toBe("jos\u00e9@mail.com");
    });

    it("keeps an already normalized email unchanged", () => {
      expect(normalize("test@example.com")).toBe("test@example.com");
    });
  });
  describe("isValidEmail", () => {
    it.each([
      "test@example.com",
      "a.b+tag@mail.co.uk",
      "user_1@sub.domain.org",
    ])('accepts "%s"', (email) => {
      expect(isValidEmail(email)).toBe(true);
    });

    it.each([
      "",
      "test",
      "test@",
      "@example.com",
      "test@example",
      "test@@example.com",
      "a b@mail.com",
      " test@example.com",
      "test@example.com ",
    ])('rejects "%s"', (email) => {
      expect(isValidEmail(email)).toBe(false);
    });

    it("accepts an email with 254 characters", () => {
      const email = `${"a".repeat(245)}@mail.com`;

      expect(email).toHaveLength(254);
      expect(isValidEmail(email)).toBe(true);
    });

    it("rejects an email with 255 characters", () => {
      const email = `${"a".repeat(246)}@mail.com`;

      expect(isValidEmail(email)).toBe(false);
    });
  });
  describe("isScryptHash", () => {
    const valid = "$scrypt$ln=17,r=8,p=1$c29tZXNhbHQ$c29tZWhhc2g";

    it.each([
      ["default parameters", valid],
      ["custom parameters", "$scrypt$ln=10,r=16,p=2$c2FsdA$aGFzaA"],
      ["base64 with +, / and =", "$scrypt$ln=17,r=8,p=1$ab+/cd==$ef+/gh="],
    ])("accepts: %s", (_name, value) => {
      expect(isScryptHash(value)).toBe(true);
    });

    it.each([
      ["empty string", ""],
      ["plain password", "password123"],
      [
        "bcrypt",
        "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy",
      ],
      ["argon2id", "$argon2id$v=19$m=65536,t=3,p=4$c2FsdA$aGFzaA"],
      ["missing $scrypt prefix", "$ln=17,r=8,p=1$c2FsdA$aGFzaA"],
      ["missing p parameter", "$scrypt$ln=17,r=8$c2FsdA$aGFzaA"],
      ["non-numeric parameter", "$scrypt$ln=abc,r=8,p=1$c2FsdA$aGFzaA"],
      ["wrong parameter order", "$scrypt$r=8,ln=17,p=1$c2FsdA$aGFzaA"],
      ["empty salt", "$scrypt$ln=17,r=8,p=1$$aGFzaA"],
      ["empty hash", "$scrypt$ln=17,r=8,p=1$c2FsdA$"],
      ["missing hash", "$scrypt$ln=17,r=8,p=1$c2FsdA"],
      ["extra segment", `${valid}$extra`],
      ["leading space", ` ${valid}`],
    ])("rejects: %s", (_name, value) => {
      expect(isScryptHash(value)).toBe(false);
    });
  });
});
