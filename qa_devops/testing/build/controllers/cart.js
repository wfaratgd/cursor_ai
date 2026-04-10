"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.updateItemOnCart = exports.sendItem = exports.sendAllItems = exports.saveItemsToCart = exports.findItemOnCart = exports.findByUser = exports.findAllItemsOnCart = exports.emptyCart = exports.deleteItemOnCart = exports.deleteCart = exports.addItemToCart = void 0;
var _regenerator = _interopRequireDefault(require("@babel/runtime/regenerator"));
var _asyncToGenerator2 = _interopRequireDefault(require("@babel/runtime/helpers/asyncToGenerator"));
var _model = _interopRequireDefault(require("../models/model"));
var cartsModel = new _model["default"]('cart');
var findByUserAndItem = /*#__PURE__*/function () {
  var _ref = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee(userId, itemId) {
    var data, item;
    return _regenerator["default"].wrap(function (_context) {
      while (1) switch (_context.prev = _context.next) {
        case 0:
          _context.next = 1;
          return cartsModel.select('*', " WHERE user_id = ".concat(userId, " AND item_id = ").concat(itemId));
        case 1:
          data = _context.sent;
          item = data.rows[0];
          return _context.abrupt("return", item);
        case 2:
        case "end":
          return _context.stop();
      }
    }, _callee);
  }));
  return function findByUserAndItem(_x, _x2) {
    return _ref.apply(this, arguments);
  };
}();
var findByUser = exports.findByUser = /*#__PURE__*/function () {
  var _ref2 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee2(userId) {
    var data, items;
    return _regenerator["default"].wrap(function (_context2) {
      while (1) switch (_context2.prev = _context2.next) {
        case 0:
          _context2.next = 1;
          return cartsModel.select('*', " WHERE user_id = ".concat(userId));
        case 1:
          data = _context2.sent;
          items = data.rows;
          return _context2.abrupt("return", items);
        case 2:
        case "end":
          return _context2.stop();
      }
    }, _callee2);
  }));
  return function findByUser(_x3) {
    return _ref2.apply(this, arguments);
  };
}();
var findItemOnCart = exports.findItemOnCart = /*#__PURE__*/function () {
  var _ref3 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee3(req, res, next) {
    var item;
    return _regenerator["default"].wrap(function (_context3) {
      while (1) switch (_context3.prev = _context3.next) {
        case 0:
          _context3.next = 1;
          return findByUserAndItem(req.user.id, req.item.id);
        case 1:
          item = _context3.sent;
          if (!item) {
            res.status(404).send({
              message: "Item id ".concat(req.item.id, " on user id ").concat(req.user.id, " doesn't exist")
            });
          } else {
            req.item = item;
            next();
          }
        case 2:
        case "end":
          return _context3.stop();
      }
    }, _callee3);
  }));
  return function findItemOnCart(_x4, _x5, _x6) {
    return _ref3.apply(this, arguments);
  };
}();
var findAllItemsOnCart = exports.findAllItemsOnCart = /*#__PURE__*/function () {
  var _ref4 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee4(req, res, next) {
    var items;
    return _regenerator["default"].wrap(function (_context4) {
      while (1) switch (_context4.prev = _context4.next) {
        case 0:
          _context4.next = 1;
          return findByUser(req.user.id);
        case 1:
          items = _context4.sent;
          if (!items) {
            res.status(404).send({
              message: "User id ".concat(req.user.id, " has no items in cart")
            });
          } else {
            req.items = items;
            next();
          }
        case 2:
        case "end":
          return _context4.stop();
      }
    }, _callee4);
  }));
  return function findAllItemsOnCart(_x7, _x8, _x9) {
    return _ref4.apply(this, arguments);
  };
}();
var sendItem = exports.sendItem = /*#__PURE__*/function () {
  var _ref5 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee5(req, res) {
    return _regenerator["default"].wrap(function (_context5) {
      while (1) switch (_context5.prev = _context5.next) {
        case 0:
          res.status(200).send({
            item: req.item
          });
        case 1:
        case "end":
          return _context5.stop();
      }
    }, _callee5);
  }));
  return function sendItem(_x0, _x1) {
    return _ref5.apply(this, arguments);
  };
}();
var sendAllItems = exports.sendAllItems = /*#__PURE__*/function () {
  var _ref6 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee6(req, res) {
    return _regenerator["default"].wrap(function (_context6) {
      while (1) switch (_context6.prev = _context6.next) {
        case 0:
          res.status(200).send({
            cart: req.items
          });
        case 1:
        case "end":
          return _context6.stop();
      }
    }, _callee6);
  }));
  return function sendAllItems(_x10, _x11) {
    return _ref6.apply(this, arguments);
  };
}();
var addItemToCart = exports.addItemToCart = /*#__PURE__*/function () {
  var _ref7 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee7(req, res) {
    var qty, check, columns, price, values, data, item;
    return _regenerator["default"].wrap(function (_context7) {
      while (1) switch (_context7.prev = _context7.next) {
        case 0:
          qty = req.body.qty;
          _context7.next = 1;
          return findByUserAndItem(req.user.id, req.item.id);
        case 1:
          check = _context7.sent;
          if (!check) {
            _context7.next = 2;
            break;
          }
          res.status(400).send({
            message: "Item id ".concat(req.item.id, " on user id ").concat(req.user.id, " already exists")
          });
          _context7.next = 4;
          break;
        case 2:
          columns = 'user_id, item_id, name, qty, image, price';
          price = Number(qty) * Number(req.item.price);
          values = "".concat(req.user.id, ", ").concat(req.item.id, ", '").concat(req.item.name, "', ").concat(qty, ", '").concat(req.item.image, "', ").concat(price);
          _context7.next = 3;
          return cartsModel.insertWithReturn(columns, values);
        case 3:
          data = _context7.sent;
          item = data.rows[0];
          res.status(201).send({
            item: item
          });
        case 4:
        case "end":
          return _context7.stop();
      }
    }, _callee7);
  }));
  return function addItemToCart(_x12, _x13) {
    return _ref7.apply(this, arguments);
  };
}();
var saveItemsToCart = exports.saveItemsToCart = function saveItemsToCart(req, res) {
  var items = req.body.items;
  var userId = req.user.id;
  var itemsProcessed = 0;
  items.forEach(/*#__PURE__*/function () {
    var _ref8 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee8(item, index, array) {
      var check, qty, price, pairs, clause, col, val, data;
      return _regenerator["default"].wrap(function (_context8) {
        while (1) switch (_context8.prev = _context8.next) {
          case 0:
            _context8.next = 1;
            return findByUserAndItem(userId, item.item_id);
          case 1:
            check = _context8.sent;
            if (!check) {
              _context8.next = 3;
              break;
            }
            qty = Number(item.qty) + Number(check.qty);
            price = Number(qty) * (Number(item.price) / Number(item.qty));
            pairs = [{
              column: 'qty',
              value: qty
            }, {
              column: 'price',
              value: price
            }];
            clause = "id = ".concat(check.id);
            _context8.next = 2;
            return cartsModel.update(pairs, clause);
          case 2:
            _context8.next = 4;
            break;
          case 3:
            col = 'user_id, item_id, name, qty, image, price';
            val = "".concat(userId, ", ").concat(item.item_id, ", '").concat(item.name, "', ").concat(item.qty, ", '").concat(item.image, "', ").concat(item.price);
            _context8.next = 4;
            return cartsModel.insert(col, val);
          case 4:
            itemsProcessed += 1;
            if (!(itemsProcessed === array.length)) {
              _context8.next = 6;
              break;
            }
            _context8.next = 5;
            return findByUser(userId);
          case 5:
            data = _context8.sent;
            res.status(200).send({
              cart: data
            });
          case 6:
          case "end":
            return _context8.stop();
        }
      }, _callee8);
    }));
    return function (_x14, _x15, _x16) {
      return _ref8.apply(this, arguments);
    };
  }());
};
var deleteItemOnCart = exports.deleteItemOnCart = /*#__PURE__*/function () {
  var _ref9 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee9(req, res) {
    return _regenerator["default"].wrap(function (_context9) {
      while (1) switch (_context9.prev = _context9.next) {
        case 0:
          _context9.next = 1;
          return cartsModel["delete"]("user_id = ".concat(req.user.id, " AND item_id = ").concat(req.item.id));
        case 1:
          res.status(200).send({
            item: req.item
          });
        case 2:
        case "end":
          return _context9.stop();
      }
    }, _callee9);
  }));
  return function deleteItemOnCart(_x17, _x18) {
    return _ref9.apply(this, arguments);
  };
}();
var updateItemOnCart = exports.updateItemOnCart = /*#__PURE__*/function () {
  var _ref0 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee0(req, res) {
    var qty, price, pairs, clause, data, newItem;
    return _regenerator["default"].wrap(function (_context0) {
      while (1) switch (_context0.prev = _context0.next) {
        case 0:
          qty = req.body.qty;
          if (!(req.item.qty === qty)) {
            _context0.next = 1;
            break;
          }
          res.status(400).send({
            message: 'Same quantity'
          });
          _context0.next = 3;
          break;
        case 1:
          price = Number(qty) * (Number(req.item.price) / Number(req.item.qty));
          pairs = [{
            column: 'qty',
            value: qty
          }, {
            column: 'price',
            value: price
          }];
          clause = "id = ".concat(req.item.id);
          _context0.next = 2;
          return cartsModel.updateWithReturn(pairs, clause);
        case 2:
          data = _context0.sent;
          newItem = data.rows[0];
          res.status(203).send({
            item: newItem
          });
        case 3:
        case "end":
          return _context0.stop();
      }
    }, _callee0);
  }));
  return function updateItemOnCart(_x19, _x20) {
    return _ref0.apply(this, arguments);
  };
}();
var deleteCart = exports.deleteCart = /*#__PURE__*/function () {
  var _ref1 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee1(req, res) {
    return _regenerator["default"].wrap(function (_context1) {
      while (1) switch (_context1.prev = _context1.next) {
        case 0:
          _context1.next = 1;
          return cartsModel["delete"]("user_id = ".concat(req.user.id));
        case 1:
          res.status(200).send({
            message: "Cart id ".concat(req.user.id, " is successfuly deleted.")
          });
        case 2:
        case "end":
          return _context1.stop();
      }
    }, _callee1);
  }));
  return function deleteCart(_x21, _x22) {
    return _ref1.apply(this, arguments);
  };
}();
var emptyCart = exports.emptyCart = /*#__PURE__*/function () {
  var _ref10 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee10(req, res) {
    return _regenerator["default"].wrap(function (_context10) {
      while (1) switch (_context10.prev = _context10.next) {
        case 0:
          _context10.next = 1;
          return cartsModel["delete"]("user_id = ".concat(req.user));
        case 1:
          res.status(200).send({
            order: req.order
          });
        case 2:
        case "end":
          return _context10.stop();
      }
    }, _callee10);
  }));
  return function emptyCart(_x23, _x24) {
    return _ref10.apply(this, arguments);
  };
}();