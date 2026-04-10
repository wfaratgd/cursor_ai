"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.updateItem = exports.selectItem = exports.selectAllItems = exports.findItem = exports.deleteItem = exports.addItem = void 0;
var _regenerator = _interopRequireDefault(require("@babel/runtime/regenerator"));
var _asyncToGenerator2 = _interopRequireDefault(require("@babel/runtime/helpers/asyncToGenerator"));
var _model = _interopRequireDefault(require("../models/model"));
var itemsModel = new _model["default"]('items');
var findById = /*#__PURE__*/function () {
  var _ref = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee(id) {
    var clause, data, item;
    return _regenerator["default"].wrap(function (_context) {
      while (1) switch (_context.prev = _context.next) {
        case 0:
          clause = " WHERE id='".concat(id, "'");
          _context.next = 1;
          return itemsModel.select('*', clause);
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
  return function findById(_x) {
    return _ref.apply(this, arguments);
  };
}();
var findItem = exports.findItem = /*#__PURE__*/function () {
  var _ref2 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee2(req, res, next, itemId) {
    var item;
    return _regenerator["default"].wrap(function (_context2) {
      while (1) switch (_context2.prev = _context2.next) {
        case 0:
          _context2.next = 1;
          return findById(itemId);
        case 1:
          item = _context2.sent;
          if (!item) {
            res.status(404).send({
              message: "Item id ".concat(itemId, " doesn't exist.")
            });
          } else {
            req.item = item;
            next();
          }
        case 2:
        case "end":
          return _context2.stop();
      }
    }, _callee2);
  }));
  return function findItem(_x2, _x3, _x4, _x5) {
    return _ref2.apply(this, arguments);
  };
}();
var addItem = exports.addItem = /*#__PURE__*/function () {
  var _ref3 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee3(req, res) {
    var _req$body, name, price, description, image, columns, values, data, item;
    return _regenerator["default"].wrap(function (_context3) {
      while (1) switch (_context3.prev = _context3.next) {
        case 0:
          _req$body = req.body, name = _req$body.name, price = _req$body.price, description = _req$body.description, image = _req$body.image;
          columns = 'name, price, description, image';
          values = "'".concat(name, "', ").concat(price, ",'").concat(description, "', '").concat(image, "'");
          _context3.next = 1;
          return itemsModel.insertWithReturn(columns, values);
        case 1:
          data = _context3.sent;
          item = data.rows[0];
          res.status(201).send({
            item: item
          });
        case 2:
        case "end":
          return _context3.stop();
      }
    }, _callee3);
  }));
  return function addItem(_x6, _x7) {
    return _ref3.apply(this, arguments);
  };
}();
var deleteItem = exports.deleteItem = /*#__PURE__*/function () {
  var _ref4 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee4(req, res) {
    return _regenerator["default"].wrap(function (_context4) {
      while (1) switch (_context4.prev = _context4.next) {
        case 0:
          _context4.next = 1;
          return itemsModel["delete"]("id = ".concat(req.item.id));
        case 1:
          res.status(200).send({
            message: "Item id ".concat(req.item.id, " is successfuly deleted.")
          });
        case 2:
        case "end":
          return _context4.stop();
      }
    }, _callee4);
  }));
  return function deleteItem(_x8, _x9) {
    return _ref4.apply(this, arguments);
  };
}();
var selectItem = exports.selectItem = /*#__PURE__*/function () {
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
  return function selectItem(_x0, _x1) {
    return _ref5.apply(this, arguments);
  };
}();
var selectAllItems = exports.selectAllItems = /*#__PURE__*/function () {
  var _ref6 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee6(req, res) {
    var data;
    return _regenerator["default"].wrap(function (_context6) {
      while (1) switch (_context6.prev = _context6.next) {
        case 0:
          _context6.next = 1;
          return itemsModel.select('*');
        case 1:
          data = _context6.sent;
          res.status(200).send({
            items: data.rows
          });
        case 2:
        case "end":
          return _context6.stop();
      }
    }, _callee6);
  }));
  return function selectAllItems(_x10, _x11) {
    return _ref6.apply(this, arguments);
  };
}();
var updateItem = exports.updateItem = /*#__PURE__*/function () {
  var _ref7 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee7(req, res) {
    var _req$body2, name, price, description, image, clause, updatedItem;
    return _regenerator["default"].wrap(function (_context7) {
      while (1) switch (_context7.prev = _context7.next) {
        case 0:
          _req$body2 = req.body, name = _req$body2.name, price = _req$body2.price, description = _req$body2.description, image = _req$body2.image;
          clause = "id = ".concat(req.item.id);
          if (!(req.item.name !== name)) {
            _context7.next = 1;
            break;
          }
          _context7.next = 1;
          return itemsModel.updateOne('name', name, clause);
        case 1:
          if (!(req.item.price !== price)) {
            _context7.next = 2;
            break;
          }
          _context7.next = 2;
          return itemsModel.updateOne('price', price, clause);
        case 2:
          if (!(req.item.description !== description)) {
            _context7.next = 3;
            break;
          }
          _context7.next = 3;
          return itemsModel.updateOne('description', description, clause);
        case 3:
          if (!(req.item.image !== image)) {
            _context7.next = 4;
            break;
          }
          _context7.next = 4;
          return itemsModel.updateOne('image', image, clause);
        case 4:
          _context7.next = 5;
          return findById(req.item.id);
        case 5:
          updatedItem = _context7.sent;
          res.status(203).send({
            item: updatedItem
          });
        case 6:
        case "end":
          return _context7.stop();
      }
    }, _callee7);
  }));
  return function updateItem(_x12, _x13) {
    return _ref7.apply(this, arguments);
  };
}();