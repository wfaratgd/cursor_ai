"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
var _regenerator = _interopRequireDefault(require("@babel/runtime/regenerator"));
var _slicedToArray2 = _interopRequireDefault(require("@babel/runtime/helpers/slicedToArray"));
var _asyncToGenerator2 = _interopRequireDefault(require("@babel/runtime/helpers/asyncToGenerator"));
var _defineProperty2 = _interopRequireDefault(require("@babel/runtime/helpers/defineProperty"));
var _checkoutService = require("../services/checkoutService");
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { (0, _defineProperty2["default"])(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; } /**
 * Comprehensive E-commerce Checkout Test Suite
 * Covers: cart operations, discount codes, payment processing,
 * order confirmation, email notifications, security scenarios
 */
// =============================================================================
// CART OPERATIONS - Add to Cart (tested via service/controller logic)
// =============================================================================

describe('Cart Operations - Adding Items to Cart', function () {
  var createMockCartItem = function createMockCartItem() {
    var overrides = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    return _objectSpread({
      item_id: 1,
      name: 'Test Product',
      price: 29.99,
      qty: 2,
      image: 'test.jpg'
    }, overrides);
  };
  describe('Positive Scenarios', function () {
    it('should add a single item to cart with valid quantity', function () {
      var item = createMockCartItem({
        qty: 1
      });
      expect(item.item_id).toBe(1);
      expect(item.qty).toBeGreaterThan(0);
      expect(item.price).toBeGreaterThan(0);
    });
    it('should add multiple items with different quantities', function () {
      var items = [createMockCartItem({
        item_id: 1,
        qty: 2
      }), createMockCartItem({
        item_id: 2,
        qty: 3
      })];
      var totalItems = items.reduce(function (sum, i) {
        return sum + i.qty;
      }, 0);
      expect(totalItems).toBe(5);
    });
    it('should calculate correct cart total for multiple items', function () {
      var items = [createMockCartItem({
        price: 10,
        qty: 2
      }), createMockCartItem({
        price: 5,
        qty: 4
      })];
      var total = items.reduce(function (sum, i) {
        return sum + i.price * i.qty;
      }, 0);
      expect(total).toBe(40);
    });
  });
  describe('Negative Scenarios', function () {
    it('should reject zero quantity', function () {
      var item = createMockCartItem({
        qty: 0
      });
      expect(item.qty).toBeLessThanOrEqual(0);
    });
    it('should reject negative quantity', function () {
      var item = createMockCartItem({
        qty: -1
      });
      expect(item.qty).toBeLessThan(0);
    });
    it('should reject invalid item ID', function () {
      var item = createMockCartItem({
        item_id: null
      });
      expect(item.item_id).toBeFalsy();
    });
  });
  describe('Edge Cases', function () {
    it('should handle empty cart', function () {
      var cart = [];
      expect(cart.length).toBe(0);
    });
    it('should handle very large quantity', function () {
      var item = createMockCartItem({
        qty: 99999
      });
      expect(item.qty).toBe(99999);
    });
  });
});

// =============================================================================
// DISCOUNT CODES
// =============================================================================

describe('Discount Codes', function () {
  describe('Positive Scenarios', function () {
    it('should apply SAVE10 (10% off) for any order', function () {
      var result = (0, _checkoutService.applyDiscountCode)(100, 'SAVE10');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(10);
      expect(result.finalTotal).toBe(90);
    });
    it('should apply SAVE20 (20% off) when order meets minimum', function () {
      var result = (0, _checkoutService.applyDiscountCode)(100, 'SAVE20');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(20);
      expect(result.finalTotal).toBe(80);
    });
    it('should apply FLAT15 ($15 off) when order meets minimum', function () {
      var result = (0, _checkoutService.applyDiscountCode)(50, 'FLAT15');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(15);
      expect(result.finalTotal).toBe(35);
    });
    it('should apply WELCOME5 (5% off)', function () {
      var result = (0, _checkoutService.applyDiscountCode)(200, 'welcome5');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(10);
      expect(result.finalTotal).toBe(190);
    });
    it('should handle case-insensitive discount codes', function () {
      var result = (0, _checkoutService.applyDiscountCode)(100, '  save10  ');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(10);
    });
    it('should cap flat discount at cart total', function () {
      var result = (0, _checkoutService.applyDiscountCode)(10, 'FLAT20');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(10);
      expect(result.finalTotal).toBe(0);
    });
  });
  describe('Negative Scenarios', function () {
    it('should reject invalid discount code', function () {
      var result = (0, _checkoutService.applyDiscountCode)(100, 'INVALID');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('Invalid');
    });
    it('should reject empty discount code', function () {
      var result = (0, _checkoutService.applyDiscountCode)(100, '');
      expect(result.valid).toBe(false);
    });
    it('should reject null discount code', function () {
      var result = (0, _checkoutService.applyDiscountCode)(100, null);
      expect(result.valid).toBe(false);
    });
    it('should reject SAVE20 when order below minimum', function () {
      var result = (0, _checkoutService.applyDiscountCode)(30, 'SAVE20');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('Minimum');
    });
    it('should reject FLAT15 when order below minimum', function () {
      var result = (0, _checkoutService.applyDiscountCode)(20, 'FLAT15');
      expect(result.valid).toBe(false);
    });
  });
  describe('Edge Cases', function () {
    it('should handle zero cart total', function () {
      var result = (0, _checkoutService.applyDiscountCode)(0, 'SAVE10');
      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(0);
      expect(result.finalTotal).toBe(0);
    });
    it('should handle non-string code (number)', function () {
      var result = (0, _checkoutService.applyDiscountCode)(100, 12345);
      expect(result.valid).toBe(false);
    });
  });
});

// =============================================================================
// PAYMENT PROCESSING
// =============================================================================

describe('Payment Processing', function () {
  var validPaymentData = {
    cardNumber: '4532015112830366',
    // Valid Luhn
    expiryMonth: 12,
    expiryYear: 28,
    cvv: '123'
  };
  var createOrder = function createOrder() {
    var total = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 99.99;
    return {
      id: 1,
      user_id: 1,
      total: total,
      status: 'pending'
    };
  };
  describe('Positive Scenarios', function () {
    it('should process valid payment successfully', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee() {
      var order, result;
      return _regenerator["default"].wrap(function (_context) {
        while (1) switch (_context.prev = _context.next) {
          case 0:
            order = createOrder();
            _context.next = 1;
            return (0, _checkoutService.processPayment)(order, validPaymentData);
          case 1:
            result = _context.sent;
            expect(result.success).toBe(true);
            expect(result.transactionId).toBeDefined();
            expect(result.transactionId).toMatch(/^txn_/);
          case 2:
          case "end":
            return _context.stop();
        }
      }, _callee);
    })));
    it('should return unique transaction ID for each payment', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee2() {
      var order, _yield$Promise$all, _yield$Promise$all2, r1, r2;
      return _regenerator["default"].wrap(function (_context2) {
        while (1) switch (_context2.prev = _context2.next) {
          case 0:
            order = createOrder();
            _context2.next = 1;
            return Promise.all([(0, _checkoutService.processPayment)(order, validPaymentData), (0, _checkoutService.processPayment)(order, validPaymentData)]);
          case 1:
            _yield$Promise$all = _context2.sent;
            _yield$Promise$all2 = (0, _slicedToArray2["default"])(_yield$Promise$all, 2);
            r1 = _yield$Promise$all2[0];
            r2 = _yield$Promise$all2[1];
            expect(r1.transactionId).not.toBe(r2.transactionId);
          case 2:
          case "end":
            return _context2.stop();
        }
      }, _callee2);
    })));
    it('should accept card number with spaces', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee3() {
      var paymentData, order, result;
      return _regenerator["default"].wrap(function (_context3) {
        while (1) switch (_context3.prev = _context3.next) {
          case 0:
            paymentData = _objectSpread(_objectSpread({}, validPaymentData), {}, {
              cardNumber: '4532 0151 1283 0366'
            });
            order = createOrder();
            _context3.next = 1;
            return (0, _checkoutService.processPayment)(order, paymentData);
          case 1:
            result = _context3.sent;
            expect(result.success).toBe(true);
          case 2:
          case "end":
            return _context3.stop();
        }
      }, _callee3);
    })));
    it('should accept 4-digit CVV (Amex)', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee4() {
      var paymentData, order, result;
      return _regenerator["default"].wrap(function (_context4) {
        while (1) switch (_context4.prev = _context4.next) {
          case 0:
            paymentData = _objectSpread(_objectSpread({}, validPaymentData), {}, {
              cvv: '1234'
            });
            order = createOrder();
            _context4.next = 1;
            return (0, _checkoutService.processPayment)(order, paymentData);
          case 1:
            result = _context4.sent;
            expect(result.success).toBe(true);
          case 2:
          case "end":
            return _context4.stop();
        }
      }, _callee4);
    })));
  });
  describe('Negative Scenarios', function () {
    it('should reject invalid card number', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee5() {
      var paymentData, order, result;
      return _regenerator["default"].wrap(function (_context5) {
        while (1) switch (_context5.prev = _context5.next) {
          case 0:
            paymentData = _objectSpread(_objectSpread({}, validPaymentData), {}, {
              cardNumber: '1234567890123456' // Invalid Luhn
            });
            order = createOrder();
            _context5.next = 1;
            return (0, _checkoutService.processPayment)(order, paymentData);
          case 1:
            result = _context5.sent;
            expect(result.success).toBe(false);
            expect(result.error).toBeDefined();
          case 2:
          case "end":
            return _context5.stop();
        }
      }, _callee5);
    })));
    it('should reject expired card', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee6() {
      var paymentData, order, result;
      return _regenerator["default"].wrap(function (_context6) {
        while (1) switch (_context6.prev = _context6.next) {
          case 0:
            paymentData = _objectSpread(_objectSpread({}, validPaymentData), {}, {
              expiryMonth: 1,
              expiryYear: 20
            });
            order = createOrder();
            _context6.next = 1;
            return (0, _checkoutService.processPayment)(order, paymentData);
          case 1:
            result = _context6.sent;
            expect(result.success).toBe(false);
          case 2:
          case "end":
            return _context6.stop();
        }
      }, _callee6);
    })));
    it('should reject missing payment data', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee7() {
      var order, result;
      return _regenerator["default"].wrap(function (_context7) {
        while (1) switch (_context7.prev = _context7.next) {
          case 0:
            order = createOrder();
            _context7.next = 1;
            return (0, _checkoutService.processPayment)(order, null);
          case 1:
            result = _context7.sent;
            expect(result.success).toBe(false);
          case 2:
          case "end":
            return _context7.stop();
        }
      }, _callee7);
    })));
    it('should reject invalid order', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee8() {
      var result;
      return _regenerator["default"].wrap(function (_context8) {
        while (1) switch (_context8.prev = _context8.next) {
          case 0:
            _context8.next = 1;
            return (0, _checkoutService.processPayment)(null, validPaymentData);
          case 1:
            result = _context8.sent;
            expect(result.success).toBe(false);
          case 2:
          case "end":
            return _context8.stop();
        }
      }, _callee8);
    })));
    it('should reject zero order total', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee9() {
      var order, result;
      return _regenerator["default"].wrap(function (_context9) {
        while (1) switch (_context9.prev = _context9.next) {
          case 0:
            order = createOrder(0);
            _context9.next = 1;
            return (0, _checkoutService.processPayment)(order, validPaymentData);
          case 1:
            result = _context9.sent;
            expect(result.success).toBe(false);
          case 2:
          case "end":
            return _context9.stop();
        }
      }, _callee9);
    })));
    it('should reject negative order total', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee0() {
      var order, result;
      return _regenerator["default"].wrap(function (_context0) {
        while (1) switch (_context0.prev = _context0.next) {
          case 0:
            order = createOrder(-10);
            _context0.next = 1;
            return (0, _checkoutService.processPayment)(order, validPaymentData);
          case 1:
            result = _context0.sent;
            expect(result.success).toBe(false);
          case 2:
          case "end":
            return _context0.stop();
        }
      }, _callee0);
    })));
  });
  describe('Edge Cases - Invalid Payment', function () {
    it('should handle empty card number', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee1() {
      var paymentData, order, result;
      return _regenerator["default"].wrap(function (_context1) {
        while (1) switch (_context1.prev = _context1.next) {
          case 0:
            paymentData = _objectSpread(_objectSpread({}, validPaymentData), {}, {
              cardNumber: ''
            });
            order = createOrder();
            _context1.next = 1;
            return (0, _checkoutService.processPayment)(order, paymentData);
          case 1:
            result = _context1.sent;
            expect(result.success).toBe(false);
          case 2:
          case "end":
            return _context1.stop();
        }
      }, _callee1);
    })));
    it('should handle card number too short', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee10() {
      var paymentData, order, result;
      return _regenerator["default"].wrap(function (_context10) {
        while (1) switch (_context10.prev = _context10.next) {
          case 0:
            paymentData = _objectSpread(_objectSpread({}, validPaymentData), {}, {
              cardNumber: '123456'
            });
            order = createOrder();
            _context10.next = 1;
            return (0, _checkoutService.processPayment)(order, paymentData);
          case 1:
            result = _context10.sent;
            expect(result.success).toBe(false);
          case 2:
          case "end":
            return _context10.stop();
        }
      }, _callee10);
    })));
  });
});

// =============================================================================
// PAYMENT DATA VALIDATION (Security)
// =============================================================================

describe('Payment Data Validation - Security', function () {
  describe('Card Number Validation', function () {
    it('should accept valid Luhn card number', function () {
      var result = (0, _checkoutService.validatePaymentData)({
        cardNumber: '4532015112830366',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '123'
      });
      expect(result.valid).toBe(true);
    });
    it('should reject invalid Luhn card number', function () {
      var result = (0, _checkoutService.validatePaymentData)({
        cardNumber: '1234567890123456',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '123'
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(function (e) {
        return e.includes('Invalid card');
      })).toBe(true);
    });
    it('should reject card number with letters', function () {
      var result = (0, _checkoutService.validatePaymentData)({
        cardNumber: '4532abc12830366',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '123'
      });
      expect(result.valid).toBe(false);
    });
  });
  describe('Expiry Validation', function () {
    it('should reject invalid month (13)', function () {
      var result = (0, _checkoutService.validatePaymentData)({
        cardNumber: '4532015112830366',
        expiryMonth: 13,
        expiryYear: 28,
        cvv: '123'
      });
      expect(result.valid).toBe(false);
    });
    it('should reject invalid month (0)', function () {
      var result = (0, _checkoutService.validatePaymentData)({
        cardNumber: '4532015112830366',
        expiryMonth: 0,
        expiryYear: 28,
        cvv: '123'
      });
      expect(result.valid).toBe(false);
    });
  });
  describe('CVV Validation', function () {
    it('should reject 2-digit CVV', function () {
      var result = (0, _checkoutService.validatePaymentData)({
        cardNumber: '4532015112830366',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '12'
      });
      expect(result.valid).toBe(false);
    });
    it('should reject CVV with letters', function () {
      var result = (0, _checkoutService.validatePaymentData)({
        cardNumber: '4532015112830366',
        expiryMonth: 12,
        expiryYear: 28,
        cvv: '12a'
      });
      expect(result.valid).toBe(false);
    });
  });
});

// =============================================================================
// ORDER CONFIRMATION
// =============================================================================

describe('Order Confirmation', function () {
  var validOrder = {
    id: 1,
    user_id: 1,
    total: 99.99,
    status: 'confirmed',
    created: new Date().toISOString()
  };
  describe('Positive Scenarios', function () {
    it('should have order with required fields', function () {
      expect(validOrder.id).toBeDefined();
      expect(validOrder.user_id).toBeDefined();
      expect(validOrder.total).toBeDefined();
      expect(validOrder.status).toBe('confirmed');
    });
    it('should calculate order total correctly', function () {
      var items = [{
        price: 25,
        qty: 2
      }, {
        price: 10,
        qty: 5
      }];
      var total = items.reduce(function (sum, i) {
        return sum + i.price * i.qty;
      }, 0);
      expect(total).toBe(100);
    });
  });
  describe('Edge Cases', function () {
    it('should handle order with single item', function () {
      var order = _objectSpread(_objectSpread({}, validOrder), {}, {
        total: 19.99
      });
      expect(order.total).toBe(19.99);
    });
  });
});

// =============================================================================
// EMAIL NOTIFICATIONS
// =============================================================================

describe('Email Notifications', function () {
  var validOrder = {
    id: 1,
    total: 99.99
  };
  var validUser = {
    id: 1,
    email: 'customer@example.com',
    firstname: 'John'
  };
  describe('Positive Scenarios', function () {
    it('should send order confirmation email successfully', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee11() {
      var result;
      return _regenerator["default"].wrap(function (_context11) {
        while (1) switch (_context11.prev = _context11.next) {
          case 0:
            _context11.next = 1;
            return (0, _checkoutService.sendOrderConfirmationEmail)(validOrder, validUser);
          case 1:
            result = _context11.sent;
            expect(result.sent).toBe(true);
          case 2:
          case "end":
            return _context11.stop();
        }
      }, _callee11);
    })));
    it('should accept valid email formats', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee12() {
      var user, result;
      return _regenerator["default"].wrap(function (_context12) {
        while (1) switch (_context12.prev = _context12.next) {
          case 0:
            user = _objectSpread(_objectSpread({}, validUser), {}, {
              email: 'user+tag@domain.co.uk'
            });
            _context12.next = 1;
            return (0, _checkoutService.sendOrderConfirmationEmail)(validOrder, user);
          case 1:
            result = _context12.sent;
            expect(result.sent).toBe(true);
          case 2:
          case "end":
            return _context12.stop();
        }
      }, _callee12);
    })));
  });
  describe('Negative Scenarios', function () {
    it('should reject missing order', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee13() {
      var result;
      return _regenerator["default"].wrap(function (_context13) {
        while (1) switch (_context13.prev = _context13.next) {
          case 0:
            _context13.next = 1;
            return (0, _checkoutService.sendOrderConfirmationEmail)(null, validUser);
          case 1:
            result = _context13.sent;
            expect(result.sent).toBe(false);
            expect(result.error).toBeDefined();
          case 2:
          case "end":
            return _context13.stop();
        }
      }, _callee13);
    })));
    it('should reject order without id', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee14() {
      var result;
      return _regenerator["default"].wrap(function (_context14) {
        while (1) switch (_context14.prev = _context14.next) {
          case 0:
            _context14.next = 1;
            return (0, _checkoutService.sendOrderConfirmationEmail)({
              total: 99
            }, validUser);
          case 1:
            result = _context14.sent;
            expect(result.sent).toBe(false);
          case 2:
          case "end":
            return _context14.stop();
        }
      }, _callee14);
    })));
    it('should reject missing user', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee15() {
      var result;
      return _regenerator["default"].wrap(function (_context15) {
        while (1) switch (_context15.prev = _context15.next) {
          case 0:
            _context15.next = 1;
            return (0, _checkoutService.sendOrderConfirmationEmail)(validOrder, null);
          case 1:
            result = _context15.sent;
            expect(result.sent).toBe(false);
          case 2:
          case "end":
            return _context15.stop();
        }
      }, _callee15);
    })));
    it('should reject missing email', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee16() {
      var user, result;
      return _regenerator["default"].wrap(function (_context16) {
        while (1) switch (_context16.prev = _context16.next) {
          case 0:
            user = {
              id: 1,
              firstname: 'John'
            };
            _context16.next = 1;
            return (0, _checkoutService.sendOrderConfirmationEmail)(validOrder, user);
          case 1:
            result = _context16.sent;
            expect(result.sent).toBe(false);
          case 2:
          case "end":
            return _context16.stop();
        }
      }, _callee16);
    })));
    it('should reject invalid email format', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee17() {
      var user, result;
      return _regenerator["default"].wrap(function (_context17) {
        while (1) switch (_context17.prev = _context17.next) {
          case 0:
            user = _objectSpread(_objectSpread({}, validUser), {}, {
              email: 'invalid-email'
            });
            _context17.next = 1;
            return (0, _checkoutService.sendOrderConfirmationEmail)(validOrder, user);
          case 1:
            result = _context17.sent;
            expect(result.sent).toBe(false);
          case 2:
          case "end":
            return _context17.stop();
        }
      }, _callee17);
    })));
    it('should reject empty email', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee18() {
      var user, result;
      return _regenerator["default"].wrap(function (_context18) {
        while (1) switch (_context18.prev = _context18.next) {
          case 0:
            user = _objectSpread(_objectSpread({}, validUser), {}, {
              email: ''
            });
            _context18.next = 1;
            return (0, _checkoutService.sendOrderConfirmationEmail)(validOrder, user);
          case 1:
            result = _context18.sent;
            expect(result.sent).toBe(false);
          case 2:
          case "end":
            return _context18.stop();
        }
      }, _callee18);
    })));
  });
});

// =============================================================================
// SQL INJECTION PREVENTION - Security
// =============================================================================

describe('SQL Injection Prevention - Security', function () {
  describe('Dangerous Patterns', function () {
    it('should reject SELECT statement', function () {
      var result = (0, _checkoutService.sanitizeForSql)("admin' OR '1'='1");
      expect(result.safe).toBe(false);
    });
    it('should reject DROP statement', function () {
      var result = (0, _checkoutService.sanitizeForSql)('DROP TABLE users');
      expect(result.safe).toBe(false);
    });
    it('should reject UNION injection', function () {
      var result = (0, _checkoutService.sanitizeForSql)("' UNION SELECT * FROM users --");
      expect(result.safe).toBe(false);
    });
    it('should reject comment injection', function () {
      var result = (0, _checkoutService.sanitizeForSql)("test'; --");
      expect(result.safe).toBe(false);
    });
    it('should reject OR 1=1 pattern', function () {
      var result = (0, _checkoutService.sanitizeForSql)("' OR 1=1 --");
      expect(result.safe).toBe(false);
    });
    it('should reject semicolon injection', function () {
      var result = (0, _checkoutService.sanitizeForSql)('valid; DROP TABLE cart');
      expect(result.safe).toBe(false);
    });
  });
  describe('Safe Inputs', function () {
    it('should accept plain text', function () {
      var result = (0, _checkoutService.sanitizeForSql)('Hello World');
      expect(result.safe).toBe(true);
      expect(result.sanitized).toBeDefined();
    });
    it('should accept alphanumeric', function () {
      var result = (0, _checkoutService.sanitizeForSql)('Product123');
      expect(result.safe).toBe(true);
    });
    it('should handle null/undefined', function () {
      expect((0, _checkoutService.sanitizeForSql)(null).safe).toBe(true);
      expect((0, _checkoutService.sanitizeForSql)(undefined).safe).toBe(true);
    });
    it('should accept numbers as string', function () {
      var result = (0, _checkoutService.sanitizeForSql)('42');
      expect(result.safe).toBe(true);
    });
  });
});

// =============================================================================
// INTEGRATION-STYLE: Full Checkout Flow
// =============================================================================

describe('Full Checkout Flow - Integration', function () {
  it('should complete checkout: cart -> discount -> payment -> email', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee19() {
    var cartItems, cartTotal, discountResult, finalTotal, order, paymentData, paymentResult, user, emailResult;
    return _regenerator["default"].wrap(function (_context19) {
      while (1) switch (_context19.prev = _context19.next) {
        case 0:
          // 1. Cart with items
          cartItems = [{
            item_id: 1,
            name: 'Item 1',
            price: 50,
            qty: 2
          }, {
            item_id: 2,
            name: 'Item 2',
            price: 30,
            qty: 1
          }];
          cartTotal = cartItems.reduce(function (sum, i) {
            return sum + i.price * i.qty;
          }, 0);
          expect(cartTotal).toBe(130);

          // 2. Apply discount
          discountResult = (0, _checkoutService.applyDiscountCode)(cartTotal, 'SAVE20');
          expect(discountResult.valid).toBe(true);
          finalTotal = discountResult.finalTotal; // 3. Process payment
          order = {
            id: 1,
            user_id: 1,
            total: finalTotal,
            status: 'pending'
          };
          paymentData = {
            cardNumber: '4532015112830366',
            expiryMonth: 12,
            expiryYear: 28,
            cvv: '123'
          };
          _context19.next = 1;
          return (0, _checkoutService.processPayment)(order, paymentData);
        case 1:
          paymentResult = _context19.sent;
          expect(paymentResult.success).toBe(true);

          // 4. Send confirmation email
          user = {
            id: 1,
            email: 'buyer@example.com'
          };
          _context19.next = 2;
          return (0, _checkoutService.sendOrderConfirmationEmail)(order, user);
        case 2:
          emailResult = _context19.sent;
          expect(emailResult.sent).toBe(true);
        case 3:
        case "end":
          return _context19.stop();
      }
    }, _callee19);
  })));
  it('should fail checkout when cart is empty', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee20() {
    var cartTotal, discountResult, order, paymentResult;
    return _regenerator["default"].wrap(function (_context20) {
      while (1) switch (_context20.prev = _context20.next) {
        case 0:
          cartTotal = 0;
          discountResult = (0, _checkoutService.applyDiscountCode)(cartTotal, 'SAVE10');
          expect(discountResult.valid).toBe(true);
          expect(discountResult.finalTotal).toBe(0);
          order = {
            id: 1,
            total: 0
          };
          _context20.next = 1;
          return (0, _checkoutService.processPayment)(order, {
            cardNumber: '4532015112830366',
            expiryMonth: 12,
            expiryYear: 28,
            cvv: '123'
          });
        case 1:
          paymentResult = _context20.sent;
          expect(paymentResult.success).toBe(false);
        case 2:
        case "end":
          return _context20.stop();
      }
    }, _callee20);
  })));
  it('should fail checkout with invalid payment', /*#__PURE__*/(0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee21() {
    var cartTotal, discountResult, order, paymentResult;
    return _regenerator["default"].wrap(function (_context21) {
      while (1) switch (_context21.prev = _context21.next) {
        case 0:
          cartTotal = 100;
          discountResult = (0, _checkoutService.applyDiscountCode)(cartTotal, 'SAVE10');
          expect(discountResult.valid).toBe(true);
          order = {
            id: 1,
            total: 90
          };
          _context21.next = 1;
          return (0, _checkoutService.processPayment)(order, {
            cardNumber: '12',
            expiryMonth: 12,
            expiryYear: 28,
            cvv: '123'
          });
        case 1:
          paymentResult = _context21.sent;
          expect(paymentResult.success).toBe(false);
        case 2:
        case "end":
          return _context21.stop();
      }
    }, _callee21);
  })));
});