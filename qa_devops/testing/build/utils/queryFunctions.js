"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.insertIntoTables = exports.executeQueryArray = exports.dropTables = exports.createTables = void 0;
var _regenerator = _interopRequireDefault(require("@babel/runtime/regenerator"));
var _asyncToGenerator2 = _interopRequireDefault(require("@babel/runtime/helpers/asyncToGenerator"));
var _pool = require("../models/pool");
var _queries = require("./queries");
var executeQueryArray = exports.executeQueryArray = /*#__PURE__*/function () {
  var _ref = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee2(arr) {
    return _regenerator["default"].wrap(function (_context2) {
      while (1) switch (_context2.prev = _context2.next) {
        case 0:
          return _context2.abrupt("return", new Promise(function (resolve) {
            var stop = arr.length;
            arr.forEach(/*#__PURE__*/function () {
              var _ref2 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee(q, index) {
                return _regenerator["default"].wrap(function (_context) {
                  while (1) switch (_context.prev = _context.next) {
                    case 0:
                      _context.next = 1;
                      return _pool.pool.query(q);
                    case 1:
                      if (index + 1 === stop) resolve();
                    case 2:
                    case "end":
                      return _context.stop();
                  }
                }, _callee);
              }));
              return function (_x2, _x3) {
                return _ref2.apply(this, arguments);
              };
            }());
          }));
        case 1:
        case "end":
          return _context2.stop();
      }
    }, _callee2);
  }));
  return function executeQueryArray(_x) {
    return _ref.apply(this, arguments);
  };
}();
var createTables = exports.createTables = function createTables() {
  return executeQueryArray([_queries.createAllTables]);
};
var dropTables = exports.dropTables = function dropTables() {
  return executeQueryArray([_queries.dropAllTables]);
};
var insertIntoTables = exports.insertIntoTables = function insertIntoTables() {
  return executeQueryArray([_queries.insertIntoAllTables]);
};