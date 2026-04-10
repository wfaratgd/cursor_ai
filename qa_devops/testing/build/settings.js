"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.test = exports.jwtSecret = exports.googleClientSecret = exports.googleClientID = exports.connectionString = void 0;
var _dotenv = _interopRequireDefault(require("dotenv"));
_dotenv["default"].config();
var connectionString = exports.connectionString = process.env.CONNECTION_STRING;
var jwtSecret = exports.jwtSecret = process.env.JWT_SECRET;
var googleClientID = exports.googleClientID = process.env.GOOGLE_CLIENT_ID;
var googleClientSecret = exports.googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
var test = exports.test = process.env.TEST;