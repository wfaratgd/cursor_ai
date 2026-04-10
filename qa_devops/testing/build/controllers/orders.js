"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.selectOrdersByUser = exports.selectOrderItems = exports.saveOrder = exports.findOrder = void 0;
var _regenerator = _interopRequireDefault(require("@babel/runtime/regenerator"));
var _asyncToGenerator2 = _interopRequireDefault(require("@babel/runtime/helpers/asyncToGenerator"));
var _dayjs = _interopRequireDefault(require("dayjs"));
var _utc = _interopRequireDefault(require("dayjs/plugin/utc"));
var _model = _interopRequireDefault(require("../models/model"));
_dayjs["default"].extend(_utc["default"]);
var ordersModel = new _model["default"]('orders');
var orderItemsModel = new _model["default"]('order_items');
var findByUser = /*#__PURE__*/function () {
  var _ref = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee(userId) {
    var data, orders;
    return _regenerator["default"].wrap(function (_context) {
      while (1) switch (_context.prev = _context.next) {
        case 0:
          _context.next = 1;
          return ordersModel.select('*', " WHERE user_id = ".concat(userId));
        case 1:
          data = _context.sent;
          orders = data.rows;
          return _context.abrupt("return", orders);
        case 2:
        case "end":
          return _context.stop();
      }
    }, _callee);
  }));
  return function findByUser(_x) {
    return _ref.apply(this, arguments);
  };
}();
var findById = /*#__PURE__*/function () {
  var _ref2 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee2(orderId) {
    var data, order;
    return _regenerator["default"].wrap(function (_context2) {
      while (1) switch (_context2.prev = _context2.next) {
        case 0:
          _context2.next = 1;
          return ordersModel.select('*', " WHERE id = ".concat(orderId));
        case 1:
          data = _context2.sent;
          order = data.rows[0];
          return _context2.abrupt("return", order);
        case 2:
        case "end":
          return _context2.stop();
      }
    }, _callee2);
  }));
  return function findById(_x2) {
    return _ref2.apply(this, arguments);
  };
}();
var findItemsById = /*#__PURE__*/function () {
  var _ref3 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee3(orderId) {
    var data, orderItems;
    return _regenerator["default"].wrap(function (_context3) {
      while (1) switch (_context3.prev = _context3.next) {
        case 0:
          _context3.next = 1;
          return orderItemsModel.select('*', " WHERE order_id = ".concat(orderId));
        case 1:
          data = _context3.sent;
          orderItems = data.rows;
          return _context3.abrupt("return", orderItems);
        case 2:
        case "end":
          return _context3.stop();
      }
    }, _callee3);
  }));
  return function findItemsById(_x3) {
    return _ref3.apply(this, arguments);
  };
}();
var findOrder = exports.findOrder = /*#__PURE__*/function () {
  var _ref4 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee4(req, res, next, orderId) {
    var order;
    return _regenerator["default"].wrap(function (_context4) {
      while (1) switch (_context4.prev = _context4.next) {
        case 0:
          _context4.next = 1;
          return findById(orderId);
        case 1:
          order = _context4.sent;
          if (!order) {
            res.status(404).send({
              message: "Order id ".concat(orderId, " doesn't exist")
            });
          } else {
            req.order = order;
            next();
          }
        case 2:
        case "end":
          return _context4.stop();
      }
    }, _callee4);
  }));
  return function findOrder(_x4, _x5, _x6, _x7) {
    return _ref4.apply(this, arguments);
  };
}();
var saveOrder = exports.saveOrder = /*#__PURE__*/function () {
  var _ref5 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee6(req, res, next) {
    var items, userId, total, time, columns, values, data, order;
    return _regenerator["default"].wrap(function (_context6) {
      while (1) switch (_context6.prev = _context6.next) {
        case 0:
          items = req.items;
          userId = items[0].user_id;
          total = items.reduce(function (t, item) {
            return t += Number(item.price);
          }, 0);
          time = _dayjs["default"].utc().local().toISOString();
          columns = 'user_id, total, created, modified, status';
          values = "'".concat(userId, "', '").concat(total, "', '").concat(time, "', '").concat(time, "', 'pending'");
          _context6.next = 1;
          return ordersModel.insertWithReturn(columns, values);
        case 1:
          data = _context6.sent;
          order = data.rows[0];
          items.forEach(/*#__PURE__*/function () {
            var _ref6 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee5(item) {
              var col, val;
              return _regenerator["default"].wrap(function (_context5) {
                while (1) switch (_context5.prev = _context5.next) {
                  case 0:
                    col = 'order_id, item_id, name, qty, image, price';
                    val = "".concat(order.id, ", ").concat(item.item_id, ", '").concat(item.name, "', ").concat(item.qty, ", '").concat(item.image, "', ").concat(item.price);
                    _context5.next = 1;
                    return orderItemsModel.insert(col, val);
                  case 1:
                  case "end":
                    return _context5.stop();
                }
              }, _callee5);
            }));
            return function (_x1) {
              return _ref6.apply(this, arguments);
            };
          }());
          req.user = userId;
          req.order = order;
          next();
        case 2:
        case "end":
          return _context6.stop();
      }
    }, _callee6);
  }));
  return function saveOrder(_x8, _x9, _x0) {
    return _ref5.apply(this, arguments);
  };
}();
var selectOrdersByUser = exports.selectOrdersByUser = /*#__PURE__*/function () {
  var _ref7 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee7(req, res) {
    var orders;
    return _regenerator["default"].wrap(function (_context7) {
      while (1) switch (_context7.prev = _context7.next) {
        case 0:
          _context7.next = 1;
          return findByUser(req.user.id);
        case 1:
          orders = _context7.sent;
          res.status(200).send({
            orders: orders
          });
        case 2:
        case "end":
          return _context7.stop();
      }
    }, _callee7);
  }));
  return function selectOrdersByUser(_x10, _x11) {
    return _ref7.apply(this, arguments);
  };
}();
var selectOrderItems = exports.selectOrderItems = /*#__PURE__*/function () {
  var _ref8 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee8(req, res) {
    var orderItems;
    return _regenerator["default"].wrap(function (_context8) {
      while (1) switch (_context8.prev = _context8.next) {
        case 0:
          if (!(req.user.id === req.order.user_id)) {
            _context8.next = 2;
            break;
          }
          _context8.next = 1;
          return findItemsById(req.order.id);
        case 1:
          orderItems = _context8.sent;
          res.status(200).send({
            orderItems: orderItems
          });
          _context8.next = 3;
          break;
        case 2:
          res.status(400).send({
            message: 'Wrong userId for this orderId.'
          });
        case 3:
        case "end":
          return _context8.stop();
      }
    }, _callee8);
  }));
  return function selectOrderItems(_x12, _x13) {
    return _ref8.apply(this, arguments);
  };
}();