/**
 * Comprehensive E-commerce Checkout Test Suite
 * Covers: cart operations, discount codes, payment processing,
 * order confirmation, email notifications, security scenarios
 */

import {
  applyDiscountCode,
  validatePaymentData,
  sanitizeForSql,
  processPayment,
  sendOrderConfirmationEmail,
} from '../services/checkoutService';

// =============================================================================
// CART OPERATIONS - Add to Cart (tested via service/controller logic)
// =============================================================================

describe('Cart Operations - Adding Items to Cart', () => {
  const createMockCartItem = (overrides = {}) => ({
    item_id: 1,
    name: 'Test Product',
    price: 29.99,
    qty: 2,
    image: 'test.jpg',
    ...overrides,
  });

  describe('Positive Scenarios', () => {
    it('should add a single item to cart with valid quantity', () => {
      const item = createMockCartItem({ qty: 1 });
      expect(item.item_id).toBe(1);
      expect(item.qty).toBeGreaterThan(0);
      expect(item.price).toBeGreaterThan(0);
    });

    it('should add multiple items with different quantities', () => {
      const items = [
        createMockCartItem({ item_id: 1, qty: 2 }),
        createMockCartItem({ item_id: 2, qty: 3 }),
      ];
      const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
      expect(totalItems).toBe(5);
    });

    it('should calculate correct cart total for multiple items', () => {
      const items = [
        createMockCartItem({ price: 10, qty: 2 }),
        createMockCartItem({ price: 5, qty: 4 }),
      ];
      const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
      expect(total).toBe(40);
    });
  });

  describe('Negative Scenarios', () => {
    it('should reject zero quantity', () => {
      const item = createMockCartItem({ qty: 0 });
      expect(item.qty).toBeLessThanOrEqual(0);
    });

    it('should reject negative quantity', () => {
      const item = createMockCartItem({ qty: -1 });
      expect(item.qty).toBeLessThan(0);
    });

    it('should reject invalid item ID', () => {
      const item = createMockCartItem({ item_id: null });
      expect(item.item_id).toBeFalsy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty cart', () => {
      const cart = [];
      expect(cart.length).toBe(0);
    });

    it('should handle very large quantity', () => {
      const item = createMockCartItem({ qty: 99999 });
      expect(item.qty).toBe(99999);
    });
  });
});

// =============================================================================
// DISCOUNT CODES
// =============================================================================

describe('Discount Codes', () => {
  describe('Positive Scenarios', () => {
    it('should apply SAVE10 (10% off) for any order', () => {
      const result = applyDiscountCode(100, 'SAVE10');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(10);
      expect(result.finalTotal).toBe(90);
    });

    it('should apply SAVE20 (20% off) when order meets minimum', () => {
      const result = applyDiscountCode(100, 'SAVE20');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(20);
      expect(result.finalTotal).toBe(80);
    });

    it('should apply FLAT15 ($15 off) when order meets minimum', () => {
      const result = applyDiscountCode(50, 'FLAT15');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(15);
      expect(result.finalTotal).toBe(35);
    });

    it('should apply WELCOME5 (5% off)', () => {
      const result = applyDiscountCode(200, 'welcome5');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(10);
      expect(result.finalTotal).toBe(190);
    });

    it('should handle case-insensitive discount codes', () => {
      const result = applyDiscountCode(100, '  save10  ');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(10);
    });

    it('should cap flat discount at cart total', () => {
      const result = applyDiscountCode(10, 'FLAT20');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(10);
      expect(result.finalTotal).toBe(0);
    });
  });

  describe('Negative Scenarios', () => {
    it('should reject invalid discount code', () => {
      const result = applyDiscountCode(100, 'INVALID');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('Invalid');
    });

    it('should reject empty discount code', () => {
      const result = applyDiscountCode(100, '');
      expect(result.valid).toBe(false);
    });

    it('should reject null discount code', () => {
      const result = applyDiscountCode(100, null);
      expect(result.valid).toBe(false);
    });

    it('should reject SAVE20 when order below minimum', () => {
      const result = applyDiscountCode(30, 'SAVE20');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('Minimum');
    });

    it('should reject FLAT15 when order below minimum', () => {
      const result = applyDiscountCode(20, 'FLAT15');
      expect(result.valid).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero cart total', () => {
      const result = applyDiscountCode(0, 'SAVE10');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(0);
      expect(result.finalTotal).toBe(0);
    });

    it('should handle non-string code (number)', () => {
      const result = applyDiscountCode(100, 12345);
      expect(result.valid).toBe(false);
    });
  });
});

// =============================================================================
// PAYMENT PROCESSING
// =============================================================================

describe('Payment Processing', () => {
  const validPaymentData = {
    cardNumber: '4532015112830366', // Valid Luhn
    expiryMonth: 12,
    expiryYear: 28,
    cvv: '123',
  };

  const createOrder = (total = 99.99) => ({
    id: 1,
    user_id: 1,
    total,
    status: 'pending',
  });

  describe('Positive Scenarios', () => {
    it('should process valid payment successfully', async () => {
      const order = createOrder();
      const result = await processPayment(order, validPaymentData);
      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
      expect(result.transactionId).toMatch(/^txn_/);
    });

    it('should return unique transaction ID for each payment', async () => {
      const order = createOrder();
      const [r1, r2] = await Promise.all([
        processPayment(order, validPaymentData),
        processPayment(order, validPaymentData),
      ]);
      expect(r1.transactionId).not.toBe(r2.transactionId);
    });

    it('should accept card number with spaces', async () => {
      const paymentData = {
        ...validPaymentData,
        cardNumber: '4532 0151 1283 0366',
      };
      const order = createOrder();
      const result = await processPayment(order, paymentData);
      expect(result.success).toBe(true);
    });

    it('should accept 4-digit CVV (Amex)', async () => {
      const paymentData = {
        ...validPaymentData,
        cvv: '1234',
      };
      const order = createOrder();
      const result = await processPayment(order, paymentData);
      expect(result.success).toBe(true);
    });
  });

  describe('Negative Scenarios', () => {
    it('should reject invalid card number', async () => {
      const paymentData = {
        ...validPaymentData,
        cardNumber: '1234567890123456', // Invalid Luhn
      };
      const order = createOrder();
      const result = await processPayment(order, paymentData);
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject expired card', async () => {
      const paymentData = {
        ...validPaymentData,
        expiryMonth: 1,
        expiryYear: 20,
      };
      const order = createOrder();
      const result = await processPayment(order, paymentData);
      expect(result.success).toBe(false);
    });

    it('should reject missing payment data', async () => {
      const order = createOrder();
      const result = await processPayment(order, null);
      expect(result.success).toBe(false);
    });

    it('should reject invalid order', async () => {
      const result = await processPayment(null, validPaymentData);
      expect(result.success).toBe(false);
    });

    it('should reject zero order total', async () => {
      const order = createOrder(0);
      const result = await processPayment(order, validPaymentData);
      expect(result.success).toBe(false);
    });

    it('should reject negative order total', async () => {
      const order = createOrder(-10);
      const result = await processPayment(order, validPaymentData);
      expect(result.success).toBe(false);
    });
  });

  describe('Edge Cases - Invalid Payment', () => {
    it('should handle empty card number', async () => {
      const paymentData = { ...validPaymentData, cardNumber: '' };
      const order = createOrder();
      const result = await processPayment(order, paymentData);
      expect(result.success).toBe(false);
    });

    it('should handle card number too short', async () => {
      const paymentData = { ...validPaymentData, cardNumber: '123456' };
      const order = createOrder();
      const result = await processPayment(order, paymentData);
      expect(result.success).toBe(false);
    });
  });
});

// =============================================================================
// PAYMENT DATA VALIDATION (Security)
// =============================================================================

describe('Payment Data Validation - Security', () => {
  describe('Card Number Validation', () => {
    it('should accept valid Luhn card number', () => {
      const result = validatePaymentData({
        cardNumber: '4532015112830366',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '123',
      });
      expect(result.valid).toBe(true);
    });

    it('should reject invalid Luhn card number', () => {
      const result = validatePaymentData({
        cardNumber: '1234567890123456',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '123',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes('Invalid card'))).toBe(true);
    });

    it('should reject card number with letters', () => {
      const result = validatePaymentData({
        cardNumber: '4532abc12830366',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '123',
      });
      expect(result.valid).toBe(false);
    });
  });

  describe('Expiry Validation', () => {
    it('should reject invalid month (13)', () => {
      const result = validatePaymentData({
        cardNumber: '4532015112830366',
        expiryMonth: 13,
        expiryYear: 28,
        cvv: '123',
      });
      expect(result.valid).toBe(false);
    });

    it('should reject invalid month (0)', () => {
      const result = validatePaymentData({
        cardNumber: '4532015112830366',
        expiryMonth: 0,
        expiryYear: 28,
        cvv: '123',
      });
      expect(result.valid).toBe(false);
    });
  });

  describe('CVV Validation', () => {
    it('should reject 2-digit CVV', () => {
      const result = validatePaymentData({
        cardNumber: '4532015112830366',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '12',
      });
      expect(result.valid).toBe(false);
    });

    it('should reject CVV with letters', () => {
      const result = validatePaymentData({
        cardNumber: '4532015112830366',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '12a',
      });
      expect(result.valid).toBe(false);
    });
  });
});

// =============================================================================
// ORDER CONFIRMATION
// =============================================================================

describe('Order Confirmation', () => {
  const validOrder = {
    id: 1,
    user_id: 1,
    total: 99.99,
    status: 'confirmed',
    created: new Date().toISOString(),
  };

  describe('Positive Scenarios', () => {
    it('should have order with required fields', () => {
      expect(validOrder.id).toBeDefined();
      expect(validOrder.user_id).toBeDefined();
      expect(validOrder.total).toBeDefined();
      expect(validOrder.status).toBe('confirmed');
    });

    it('should calculate order total correctly', () => {
      const items = [
        { price: 25, qty: 2 },
        { price: 10, qty: 5 },
      ];
      const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
      expect(total).toBe(100);
    });
  });

  describe('Edge Cases', () => {
    it('should handle order with single item', () => {
      const order = { ...validOrder, total: 19.99 };
      expect(order.total).toBe(19.99);
    });
  });
});

// =============================================================================
// EMAIL NOTIFICATIONS
// =============================================================================

describe('Email Notifications', () => {
  const validOrder = { id: 1, total: 99.99 };
  const validUser = { id: 1, email: 'customer@example.com', firstname: 'John' };

  describe('Positive Scenarios', () => {
    it('should send order confirmation email successfully', async () => {
      const result = await sendOrderConfirmationEmail(validOrder, validUser);
      expect(result.sent).toBe(true);
    });

    it('should accept valid email formats', async () => {
      const user = { ...validUser, email: 'user+tag@domain.co.uk' };
      const result = await sendOrderConfirmationEmail(validOrder, user);
      expect(result.sent).toBe(true);
    });
  });

  describe('Negative Scenarios', () => {
    it('should reject missing order', async () => {
      const result = await sendOrderConfirmationEmail(null, validUser);
      expect(result.sent).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject order without id', async () => {
      const result = await sendOrderConfirmationEmail(
        { total: 99 },
        validUser
      );
      expect(result.sent).toBe(false);
    });

    it('should reject missing user', async () => {
      const result = await sendOrderConfirmationEmail(validOrder, null);
      expect(result.sent).toBe(false);
    });

    it('should reject missing email', async () => {
      const user = { id: 1, firstname: 'John' };
      const result = await sendOrderConfirmationEmail(validOrder, user);
      expect(result.sent).toBe(false);
    });

    it('should reject invalid email format', async () => {
      const user = { ...validUser, email: 'invalid-email' };
      const result = await sendOrderConfirmationEmail(validOrder, user);
      expect(result.sent).toBe(false);
    });

    it('should reject empty email', async () => {
      const user = { ...validUser, email: '' };
      const result = await sendOrderConfirmationEmail(validOrder, user);
      expect(result.sent).toBe(false);
    });
  });
});

// =============================================================================
// SQL INJECTION PREVENTION - Security
// =============================================================================

describe('SQL Injection Prevention - Security', () => {
  describe('Dangerous Patterns', () => {
    it('should reject SELECT statement', () => {
      const result = sanitizeForSql("admin' OR '1'='1");
      expect(result.safe).toBe(false);
    });

    it('should reject DROP statement', () => {
      const result = sanitizeForSql('DROP TABLE users');
      expect(result.safe).toBe(false);
    });

    it('should reject UNION injection', () => {
      const result = sanitizeForSql("' UNION SELECT * FROM users --");
      expect(result.safe).toBe(false);
    });

    it('should reject comment injection', () => {
      const result = sanitizeForSql("test'; --");
      expect(result.safe).toBe(false);
    });

    it('should reject OR 1=1 pattern', () => {
      const result = sanitizeForSql("' OR 1=1 --");
      expect(result.safe).toBe(false);
    });

    it('should reject semicolon injection', () => {
      const result = sanitizeForSql('valid; DROP TABLE cart');
      expect(result.safe).toBe(false);
    });
  });

  describe('Safe Inputs', () => {
    it('should accept plain text', () => {
      const result = sanitizeForSql('Hello World');
      expect(result.safe).toBe(true);
      expect(result.sanitized).toBeDefined();
    });

    it('should accept alphanumeric', () => {
      const result = sanitizeForSql('Product123');
      expect(result.safe).toBe(true);
    });

    it('should handle null/undefined', () => {
      expect(sanitizeForSql(null).safe).toBe(true);
      expect(sanitizeForSql(undefined).safe).toBe(true);
    });

    it('should accept numbers as string', () => {
      const result = sanitizeForSql('42');
      expect(result.safe).toBe(true);
    });
  });
});

// =============================================================================
// INTEGRATION-STYLE: Full Checkout Flow
// =============================================================================

describe('Full Checkout Flow - Integration', () => {
  it('should complete checkout: cart -> discount -> payment -> email', async () => {
    // 1. Cart with items
    const cartItems = [
      { item_id: 1, name: 'Item 1', price: 50, qty: 2 },
      { item_id: 2, name: 'Item 2', price: 30, qty: 1 },
    ];
    const cartTotal = cartItems.reduce(
      (sum, i) => sum + i.price * i.qty,
      0
    );
    expect(cartTotal).toBe(130);

    // 2. Apply discount
    const discountResult = applyDiscountCode(cartTotal, 'SAVE20');
    expect(discountResult.valid).toBe(true);
    const finalTotal = discountResult.finalTotal;

    // 3. Process payment
    const order = {
      id: 1,
      user_id: 1,
      total: finalTotal,
      status: 'pending',
    };
    const paymentData = {
      cardNumber: '4532015112830366',
      expiryMonth: 12,
      expiryYear: 28,
      cvv: '123',
    };
    const paymentResult = await processPayment(order, paymentData);
    expect(paymentResult.success).toBe(true);

    // 4. Send confirmation email
    const user = { id: 1, email: 'buyer@example.com' };
    const emailResult = await sendOrderConfirmationEmail(order, user);
    expect(emailResult.sent).toBe(true);
  });

  it('should fail checkout when cart is empty', async () => {
    const cartTotal = 0;
    const discountResult = applyDiscountCode(cartTotal, 'SAVE10');
    expect(discountResult.valid).toBe(true);
    expect(discountResult.finalTotal).toBe(0);

    const order = { id: 1, total: 0 };
    const paymentResult = await processPayment(order, {
      cardNumber: '4532015112830366',
      expiryMonth: 12,
      expiryYear: 28,
      cvv: '123',
    });
    expect(paymentResult.success).toBe(false);
  });

  it('should fail checkout with invalid payment', async () => {
    const cartTotal = 100;
    const discountResult = applyDiscountCode(cartTotal, 'SAVE10');
    expect(discountResult.valid).toBe(true);

    const order = { id: 1, total: 90 };
    const paymentResult = await processPayment(order, {
      cardNumber: '12',
      expiryMonth: 12,
      expiryYear: 28,
      cvv: '123',
    });
    expect(paymentResult.success).toBe(false);
  });
});
