/**
 * Checkout Service - Handles discount codes, payment validation,
 * and email notifications for e-commerce checkout.
 * Designed for testability with pure functions where possible.
 */

// Valid discount codes (in production, would come from DB)
const DISCOUNT_CODES = {
  SAVE10: { type: 'percent', value: 10, minOrder: 0 },
  SAVE20: { type: 'percent', value: 20, minOrder: 50 },
  FLAT15: { type: 'fixed', value: 15, minOrder: 30 },
  FLAT20: { type: 'fixed', value: 20, minOrder: 0 }, // No minimum - for testing cap behavior
  WELCOME5: { type: 'percent', value: 5, minOrder: 0 },
};

/**
 * Apply a discount code to cart total
 * @param {number} cartTotal - Total cart amount
 * @param {string} code - Discount code
 * @returns {{ valid: boolean, discountAmount?: number, finalTotal?: number, message: string }}
 */
export const applyDiscountCode = (cartTotal, code) => {
  if (!code || typeof code !== 'string') {
    return { valid: false, message: 'Invalid discount code format' };
  }

  const normalizedCode = code.trim().toUpperCase();
  const discount = DISCOUNT_CODES[normalizedCode];

  if (!discount) {
    return { valid: false, message: 'Invalid or expired discount code' };
  }

  if (cartTotal < discount.minOrder) {
    return {
      valid: false,
      message: `Minimum order of $${discount.minOrder} required for this code`,
    };
  }

  let discountAmount = 0;
  if (discount.type === 'percent') {
    discountAmount = Math.round((cartTotal * discount.value) / 100);
  } else {
    discountAmount = Math.min(discount.value, cartTotal);
  }

  const finalTotal = Math.max(0, cartTotal - discountAmount);
  return {
    valid: true,
    discountAmount,
    finalTotal,
    message: `Discount applied: $${discountAmount} off`,
  };
};

/**
 * Validate payment data (card number, expiry, CVV format)
 * @param {Object} paymentData - Payment details
 * @returns {{ valid: boolean, errors: string[] }}
 */
export const validatePaymentData = (paymentData) => {
  const errors = [];

  if (!paymentData) {
    return { valid: false, errors: ['Payment data is required'] };
  }

  const { cardNumber, expiryMonth, expiryYear, cvv } = paymentData;

  // Card number: 13-19 digits, Luhn check
  if (!cardNumber) {
    errors.push('Card number is required');
  } else if (!/^\d{13,19}$/.test(String(cardNumber).replace(/\s/g, ''))) {
    errors.push('Card number must be 13-19 digits');
  } else if (!luhnCheck(String(cardNumber).replace(/\s/g, ''))) {
    errors.push('Invalid card number');
  }

  // Expiry validation
  if (!expiryMonth || !expiryYear) {
    errors.push('Expiry date is required');
  } else {
    const month = parseInt(expiryMonth, 10);
    const year = parseInt(expiryYear, 10);
    if (month < 1 || month > 12) {
      errors.push('Invalid expiry month');
    }
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.push('Card has expired');
    }
  }

  // CVV: 3-4 digits
  if (!cvv) {
    errors.push('CVV is required');
  } else if (!/^\d{3,4}$/.test(String(cvv))) {
    errors.push('CVV must be 3 or 4 digits');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Luhn algorithm for card number validation
 */
function luhnCheck(cardNumber) {
  let sum = 0;
  let isEven = false;
  for (let i = cardNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cardNumber[i], 10);
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
}

/**
 * Sanitize input to prevent SQL injection
 * @param {string} input - User input
 * @returns {{ safe: boolean, sanitized?: string, message?: string }}
 */
export const sanitizeForSql = (input) => {
  if (input === null || input === undefined) {
    return { safe: true, sanitized: '' };
  }

  const str = String(input);
  const sqlInjectionPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|EXEC|EXECUTE)\b)/i,
    /(--|;|\/\*|\*\/|'|"|\\|`)/,
    /(\bOR\b|\bAND\b)\s+['"]?\d+['"]?\s*=\s*['"]?\d+['"]?/i,
    /'.*OR.*'/i,
  ];

  for (const pattern of sqlInjectionPatterns) {
    if (pattern.test(str)) {
      return { safe: false, message: 'Invalid characters detected' };
    }
  }

  return { safe: true, sanitized: str.replace(/[<>]/g, '') };
};

/**
 * Process payment (mock - would integrate with payment gateway)
 * @param {Object} order - Order object
 * @param {Object} paymentData - Validated payment data
 * @returns {Promise<{ success: boolean, transactionId?: string, error?: string }>}
 */
export const processPayment = async (order, paymentData) => {
  const validation = validatePaymentData(paymentData);
  if (!validation.valid) {
    return { success: false, error: validation.errors.join(', ') };
  }

  if (!order || !order.total) {
    return { success: false, error: 'Invalid order' };
  }

  if (order.total <= 0) {
    return { success: false, error: 'Order total must be greater than zero' };
  }

  // Simulate payment gateway - in production would call Stripe, etc.
  return {
    success: true,
    transactionId: `txn_${Date.now()}_${Math.random().toString(36).slice(2)}`,
  };
};

/**
 * Send order confirmation email (mock - would integrate with email service)
 * @param {Object} order - Order object
 * @param {Object} user - User object with email
 * @returns {Promise<{ sent: boolean, error?: string }>}
 */
export const sendOrderConfirmationEmail = async (order, user) => {
  if (!order || !order.id) {
    return { sent: false, error: 'Invalid order' };
  }

  if (!user || !user.email) {
    return { sent: false, error: 'User email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(user.email)) {
    return { sent: false, error: 'Invalid email format' };
  }

  // Simulate email send - in production would use SendGrid, etc.
  return { sent: true };
};
