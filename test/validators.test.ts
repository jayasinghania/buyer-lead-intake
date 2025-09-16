// test/validators.test.ts
import { describe, it, expect } from "vitest";
import { createBuyerSchema } from "../src/lib/validators/buyer";

describe("buyer validation", () => {
  it("rejects when budgetMax is less than budgetMin", () => {
    // 1. Prepare invalid test data
    const invalidInput = {
      fullName: "Test Person",
      phone: "9999999999",
      city: "Chandigarh",
      propertyType: "Plot",
      purpose: "Buy",
      timeline: "Exploring",
      source: "Website",
      budgetMin: 100,
      budgetMax: 50 // Invalid
    };

    // 2. Run the validation
    const result = createBuyerSchema.safeParse(invalidInput);

    // 3. Assert the outcome
    expect(result.success).toBe(false); // Expect validation to fail

    // --- CORRECTED ERROR CHECK ---
    if (!result.success) {
      // Use flatten() to get a structured error map
      const fieldErrors = result.error.flatten().fieldErrors;
      
      // Check that the 'budgetMax' field has an error
      expect(fieldErrors.budgetMax).toBeDefined(); 
      // Check that the error message is what we expect
      expect(fieldErrors.budgetMax?.[0]).toBe("budgetMax must be >= budgetMin");
    }
  });

  it("passes with valid data", () => {
    // 1. Prepare valid test data
    const validInput = {
      fullName: "Valid Person",
      phone: "1234567890",
      city: "Mohali",
      propertyType: "Apartment",
      bhk: "TWO",
      purpose: "Rent",
      timeline: "ZERO_3M",
      source: "Call",
      budgetMin: 100,
      budgetMax: 200 // Valid
    };

    // 2. Run the validation
    const result = createBuyerSchema.safeParse(validInput);

    // 3. Assert the outcome
    expect(result.success).toBe(true); // Expect validation to succeed
  });
});