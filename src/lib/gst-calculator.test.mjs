import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateGst, GST_RATE_OPTIONS } from "./gst-calculator.ts";

describe("calculateGst", () => {
  it("calculates ₹1,000 at 18% exclusive intra-state correctly", () => {
    const res = calculateGst({
      amount: 1000,
      gstRate: 18,
      mode: "EXCLUSIVE",
      transactionType: "INTRA_STATE",
    });
    assert.equal(res.isValid, true);
    assert.equal(res.taxableAmount, 1000);
    assert.equal(res.gstAmount, 180);
    assert.equal(res.cgstAmount, 90);
    assert.equal(res.sgstAmount, 90);
    assert.equal(res.igstAmount, 0);
    assert.equal(res.totalAmount, 1180);
  });

  it("calculates ₹1,000 at 18% exclusive inter-state correctly", () => {
    const res = calculateGst({
      amount: 1000,
      gstRate: 18,
      mode: "EXCLUSIVE",
      transactionType: "INTER_STATE",
    });
    assert.equal(res.isValid, true);
    assert.equal(res.taxableAmount, 1000);
    assert.equal(res.gstAmount, 180);
    assert.equal(res.cgstAmount, 0);
    assert.equal(res.sgstAmount, 0);
    assert.equal(res.igstAmount, 180);
    assert.equal(res.totalAmount, 1180);
  });

  it("calculates ₹1,180 at 18% inclusive intra-state correctly", () => {
    const res = calculateGst({
      amount: 1180,
      gstRate: 18,
      mode: "INCLUSIVE",
      transactionType: "INTRA_STATE",
    });
    assert.equal(res.isValid, true);
    assert.equal(res.taxableAmount, 1000);
    assert.equal(res.gstAmount, 180);
    assert.equal(res.cgstAmount, 90);
    assert.equal(res.sgstAmount, 90);
    assert.equal(res.igstAmount, 0);
    assert.equal(res.totalAmount, 1180);
  });

  it("supports all standard GST rates (0%, 5%, 12%, 18%, 28%)", () => {
    for (const rate of GST_RATE_OPTIONS) {
      const excl = calculateGst({
        amount: 1000,
        gstRate: rate,
        mode: "EXCLUSIVE",
        transactionType: "INTRA_STATE",
      });
      assert.equal(excl.isValid, true);
      assert.equal(excl.gstAmount, rate * 10);
      assert.equal(excl.totalAmount, 1000 + rate * 10);
      assert.equal(excl.cgstAmount + excl.sgstAmount, excl.gstAmount);

      const incl = calculateGst({
        amount: excl.totalAmount,
        gstRate: rate,
        mode: "INCLUSIVE",
        transactionType: "INTER_STATE",
      });
      assert.equal(incl.isValid, true);
      assert.equal(incl.taxableAmount, 1000);
      assert.equal(incl.igstAmount, excl.gstAmount);
    }
  });

  it("handles zero, decimals, odd-paise rounding, quantity, and large numbers", () => {
    const zero = calculateGst({
      amount: 0,
      gstRate: 18,
      mode: "EXCLUSIVE",
      transactionType: "INTRA_STATE",
    });
    assert.equal(zero.isValid, true);
    assert.equal(zero.totalAmount, 0);

    const oddSplit = calculateGst({
      amount: 100.5,
      gstRate: 5,
      mode: "EXCLUSIVE",
      transactionType: "INTRA_STATE",
      quantity: 3,
    });
    assert.equal(oddSplit.isValid, true);
    assert.equal(oddSplit.enteredAmount, 301.5);
    assert.equal(oddSplit.gstAmount, 15.08);
    assert.equal(oddSplit.cgstAmount + oddSplit.sgstAmount, oddSplit.gstAmount);

    const large = calculateGst({
      amount: 10000000,
      gstRate: 28,
      mode: "EXCLUSIVE",
      transactionType: "INTER_STATE",
    });
    assert.equal(large.isValid, true);
    assert.equal(large.gstAmount, 2800000);
    assert.equal(large.totalAmount, 12800000);
  });

  it("rejects invalid negative amount, non-positive quantity, and out-of-range rate", () => {
    assert.equal(
      calculateGst({
        amount: -10,
        gstRate: 18,
        mode: "EXCLUSIVE",
        transactionType: "INTRA_STATE",
      }).isValid,
      false,
    );
    assert.equal(
      calculateGst({
        amount: 100,
        gstRate: 18,
        mode: "EXCLUSIVE",
        transactionType: "INTRA_STATE",
        quantity: 0,
      }).isValid,
      false,
    );
    assert.equal(
      calculateGst({
        amount: 100,
        gstRate: 150,
        mode: "EXCLUSIVE",
        transactionType: "INTRA_STATE",
      }).isValid,
      false,
    );
  });
});
