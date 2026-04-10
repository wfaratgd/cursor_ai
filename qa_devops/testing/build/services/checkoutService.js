"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.validatePaymentData = exports.sendOrderConfirmationEmail = exports.sanitizeForSql = exports.processPayment = exports.applyDiscountCode = void 0;
var _regenerator = _interopRequireDefault(require("@babel/runtime/regenerator"));
var _asyncToGenerator2 = _interopRequireDefault(require("@babel/runtime/helpers/asyncToGenerator"));
/**
 * Checkout Service - Handles discount codes, payment validation,
 * and email notifications for e-commerce checkout.
 * Designed for testability with pure functions where possible.
 */

// Valid discount codes (in production, would come from DB)
var DISCOUNT_CODES = {
  SAVE10: {
    type: 'percent',
    value: 10,
    minOrder: 0
  },
  SAVE20: {
    type: 'percent',
    value: 20,
    minOrder: 50
  },
  FLAT15: {
    type: 'fixed',
    value: 15,
    minOrder: 30
  },
  FLAT20: {
    type: 'fixed',
    value: 20,
    minOrder: 0
  },
  // No minimum - for testing cap behavior
  WELCOME5: {
    type: 'percent',
    value: 5,
    minOrder: 0
  }
};

/**
 * Apply a discount code to cart total
 * @param {number} cartTotal - Total cart amount
 * @param {string} code - Discount code
 * @returns {{ valid: boolean, discountAmount?: number, finalTotal?: number, message: string }}
 */
var applyDiscountCode = exports.applyDiscountCode = function applyDiscountCode(cartTotal, code) {
  if (!code || typeof code !== 'string') {
    return {
      valid: false,
      message: 'Invalid discount code format'
    };
  }
  var normalizedCode = code.trim().toUpperCase();
  var discount = DISCOUNT_CODES[normalizedCode];
  if (!discount) {
    return {
      valid: false,
      message: 'Invalid or expired discount code'
    };
  }
  if (cartTotal < discount.minOrder) {
    return {
      valid: false,
      message: "Minimum order of $".concat(discount.minOrder, " required for this code")
    };
  }
  var discountAmount = 0;
  if (discount.type === 'percent') {
    discountAmount = Math.round(cartTotal * discount.value / 100);
  } else {
    discountAmount = Math.min(discount.value, cartTotal);
  }
  var finalTotal = Math.max(0, cartTotal - discountAmount);
  return {
    valid: true,
    discountAmount: discountAmount,
    finalTotal: finalTotal,
    message: "Discount applied: $".concat(discountAmount, " off")
  };
};

/**
 * Validate payment data (card number, expiry, CVV format)
 * @param {Object} paymentData - Payment details
 * @returns {{ valid: boolean, errors: string[] }}
 */
var validatePaymentData = exports.validatePaymentData = function validatePaymentData(paymentData) {
  var errors = [];
  if (!paymentData) {
    return {
      valid: false,
      errors: ['Payment data is required']
    };
  }
  var cardNumber = paymentData.cardNumber,
    expiryMonth = paymentData.expiryMonth,
    expiryYear = paymentData.expiryYear,
    cvv = paymentData.cvv;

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
    var month = parseInt(expiryMonth, 10);
    var year = parseInt(expiryYear, 10);
    if (month < 1 || month > 12) {
      errors.push('Invalid expiry month');
    }
    var now = new Date();
    var currentYear = now.getFullYear() % 100;
    var currentMonth = now.getMonth() + 1;
    if (year < currentYear || year === currentYear && month < currentMonth) {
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
    errors: errors
  };
};

/**
 * Luhn algorithm for card number validation
 */
function luhnCheck(cardNumber) {
  var sum = 0;
  var isEven = false;
  for (var i = cardNumber.length - 1; i >= 0; i--) {
    var digit = parseInt(cardNumber[i], 10);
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
var sanitizeForSql = exports.sanitizeForSql = function sanitizeForSql(input) {
  if (input === null || input === undefined) {
    return {
      safe: true,
      sanitized: ''
    };
  }
  var str = String(input);
  var sqlInjectionPatterns = [/(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|EXEC|EXECUTE)\b)/i, /(--|;|\/\*|\*\/|'|"|\\|`)/, /(\bOR\b|\bAND\b)\s+['"]?\d+['"]?\s*=\s*['"]?\d+['"]?/i, /'.*OR.*'/i];
  for (var _i = 0, _sqlInjectionPatterns = sqlInjectionPatterns; _i < _sqlInjectionPatterns.length; _i++) {
    var pattern = _sqlInjectionPatterns[_i];
    if (pattern.test(str)) {
      return {
        safe: false,
        message: 'Invalid characters detected'
      };
    }
  }
  return {
    safe: true,
    sanitized: str.replace(/[<>]/g, '')
  };
};

/**
 * Process payment (mock - would integrate with payment gateway)
 * @param {Object} order - Order object
 * @param {Object} paymentData - Validated payment data
 * @returns {Promise<{ success: boolean, transactionId?: string, error?: string }>}
 */
var processPayment = exports.processPayment = /*#__PURE__*/function () {
  var _ref = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee(order, paymentData) {
    var validation;
    return _regenerator["default"].wrap(function (_context) {
      while (1) switch (_context.prev = _context.next) {
        case 0:
          validation = validatePaymentData(paymentData);
          if (validation.valid) {
            _context.next = 1;
            break;
          }
          return _context.abrupt("return", {
            success: false,
            error: validation.errors.join(', ')
          });
        case 1:
          if (!(!order || !order.total)) {
            _context.next = 2;
            break;
          }
          return _context.abrupt("return", {
            success: false,
            error: 'Invalid order'
          });
        case 2:
          if (!(order.total <= 0)) {
            _context.next = 3;
            break;
          }
          return _context.abrupt("return", {
            success: false,
            error: 'Order total must be greater than zero'
          });
        case 3:
          return _context.abrupt("return", {
            success: true,
            transactionId: "txn_".concat(Date.now(), "_").concat(Math.random().toString(36).slice(2))
          });
        case 4:
        case "end":
          return _context.stop();
      }
    }, _callee);
  }));
  return function processPayment(_x, _x2) {
    return _ref.apply(this, arguments);
  };
}();

/**
 * Send order confirmation email (mock - would integrate with email service)
 * @param {Object} order - Order object
 * @param {Object} user - User object with email
 * @returns {Promise<{ sent: boolean, error?: string }>}
 */
var sendOrderConfirmationEmail = exports.sendOrderConfirmationEmail = /*#__PURE__*/function () {
  var _ref2 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee2(order, user) {
    var emailRegex;
    return _regenerator["default"].wrap(function (_context2) {
      while (1) switch (_context2.prev = _context2.next) {
        case 0:
          if (!(!order || !order.id)) {
            _context2.next = 1;
            break;
          }
          return _context2.abrupt("return", {
            sent: false,
            error: 'Invalid order'
          });
        case 1:
          if (!(!user || !user.email)) {
            _context2.next = 2;
            break;
          }
          return _context2.abrupt("return", {
            sent: false,
            error: 'User email is required'
          });
        case 2:
          emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (emailRegex.test(user.email)) {
            _context2.next = 3;
            break;
          }
          return _context2.abrupt("return", {
            sent: false,
            error: 'Invalid email format'
          });
        case 3:
          return _context2.abrupt("return", {
            sent: true
          });
        case 4:
        case "end":
          return _context2.stop();
      }
    }, _callee2);
  }));
  return function sendOrderConfirmationEmail(_x3, _x4) {
    return _ref2.apply(this, arguments);
  };
}();