"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = exports.checkAuth = void 0;
var _regenerator = _interopRequireDefault(require("@babel/runtime/regenerator"));
var _slicedToArray2 = _interopRequireDefault(require("@babel/runtime/helpers/slicedToArray"));
var _asyncToGenerator2 = _interopRequireDefault(require("@babel/runtime/helpers/asyncToGenerator"));
var _bcrypt = _interopRequireDefault(require("bcrypt"));
var _jsonwebtoken = _interopRequireDefault(require("jsonwebtoken"));
var _express = _interopRequireDefault(require("express"));
var _googleAuthLibrary = require("google-auth-library");
var _model = _interopRequireDefault(require("../models/model"));
var _users = require("../controllers/users");
var _settings = require("../settings");
var usersModel = new _model["default"]('users');
var authRouter = _express["default"].Router();
var oAuth2Client = new _googleAuthLibrary.OAuth2Client(_settings.googleClientID, _settings.googleClientSecret, 'postmessage');
authRouter.post('/auth/google', /*#__PURE__*/function () {
  var _ref = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee(req, res) {
    var _yield$oAuth2Client$g, tokens, profile, email, lastname, firstname, user, columns, values, data, _data$rows, token;
    return _regenerator["default"].wrap(function (_context) {
      while (1) switch (_context.prev = _context.next) {
        case 0:
          _context.next = 1;
          return oAuth2Client.getToken(req.body.code);
        case 1:
          _yield$oAuth2Client$g = _context.sent;
          tokens = _yield$oAuth2Client$g.tokens;
          _context.next = 2;
          return oAuth2Client.verifyIdToken({
            idToken: tokens.id_token,
            audience: _settings.googleClientID
          });
        case 2:
          profile = _context.sent;
          email = profile.payload.email;
          lastname = profile.payload.family_name;
          firstname = profile.payload.given_name;
          _context.next = 3;
          return (0, _users.findByEmail)(email);
        case 3:
          user = _context.sent;
          if (user) {
            _context.next = 5;
            break;
          }
          columns = 'email, firstname, lastname';
          values = "'".concat(email, "', '").concat(firstname, "', '").concat(lastname, "'");
          _context.next = 4;
          return usersModel.insertWithReturn(columns, values);
        case 4:
          data = _context.sent;
          _data$rows = (0, _slicedToArray2["default"])(data.rows, 1);
          user = _data$rows[0];
        case 5:
          token = _jsonwebtoken["default"].sign({
            id: user.id
          }, _settings.jwtSecret, {
            expiresIn: 86400 // 24 hours
          });
          res.send({
            user: {
              id: user.id,
              firstname: user.firstname,
              lastname: user.lastname,
              email: user.email
            },
            accessToken: token,
            auth: true,
            message: ''
          });
        case 6:
        case "end":
          return _context.stop();
      }
    }, _callee);
  }));
  return function (_x, _x2) {
    return _ref.apply(this, arguments);
  };
}());
var checkAuth = exports.checkAuth = function checkAuth(req, res, next) {
  if (_settings.test === 'true') {
    next();
  } else {
    var token = req.headers['x-access-token'];
    if (!token) {
      return res.status(403).send({
        message: 'No token provided!'
      });
    }
    _jsonwebtoken["default"].verify(token, _settings.jwtSecret, function (err, decoded) {
      if (err) {
        return res.status(401).send({
          message: 'Unauthorized!'
        });
      }
      req.userId = decoded.id;
      next();
    });
  }
};
authRouter.post('/auth/google/refresh-token', /*#__PURE__*/function () {
  var _ref2 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee2(req, res) {
    var user, _yield$user$refreshAc, credentials;
    return _regenerator["default"].wrap(function (_context2) {
      while (1) switch (_context2.prev = _context2.next) {
        case 0:
          user = new _googleAuthLibrary.UserRefreshClient(_settings.googleClientID, _settings.googleClientSecret, req.body.refreshToken);
          _context2.next = 1;
          return user.refreshAccessToken();
        case 1:
          _yield$user$refreshAc = _context2.sent;
          credentials = _yield$user$refreshAc.credentials;
          // optain new tokens
          res.json(credentials);
        case 2:
        case "end":
          return _context2.stop();
      }
    }, _callee2);
  }));
  return function (_x3, _x4) {
    return _ref2.apply(this, arguments);
  };
}());
authRouter.post('/login', /*#__PURE__*/function () {
  var _ref3 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee4(req, res) {
    var _req$body, email, password, user;
    return _regenerator["default"].wrap(function (_context4) {
      while (1) switch (_context4.prev = _context4.next) {
        case 0:
          _req$body = req.body, email = _req$body.email, password = _req$body.password;
          _context4.next = 1;
          return (0, _users.findByEmail)(email);
        case 1:
          user = _context4.sent;
          if (user) {
            _context4.next = 2;
            break;
          }
          res.status(400).send();
          return _context4.abrupt("return");
        case 2:
          _bcrypt["default"].compare(password, user.password, /*#__PURE__*/function () {
            var _ref4 = (0, _asyncToGenerator2["default"])(/*#__PURE__*/_regenerator["default"].mark(function _callee3(err, result) {
              var token;
              return _regenerator["default"].wrap(function (_context3) {
                while (1) switch (_context3.prev = _context3.next) {
                  case 0:
                    if (err) {
                      res.status(400).send(err);
                    }
                    if (result) {
                      _context3.next = 1;
                      break;
                    }
                    res.status(400).send();
                    return _context3.abrupt("return");
                  case 1:
                    token = _jsonwebtoken["default"].sign({
                      id: user.id
                    }, _settings.jwtSecret, {
                      expiresIn: 86400 // 24 hours
                    });
                    res.send({
                      user: {
                        id: user.id,
                        firstname: user.firstname,
                        lastname: user.lastname,
                        email: user.email
                      },
                      accessToken: token,
                      auth: true,
                      message: ''
                    });
                  case 2:
                  case "end":
                    return _context3.stop();
                }
              }, _callee3);
            }));
            return function (_x7, _x8) {
              return _ref4.apply(this, arguments);
            };
          }());
        case 3:
        case "end":
          return _context4.stop();
      }
    }, _callee4);
  }));
  return function (_x5, _x6) {
    return _ref3.apply(this, arguments);
  };
}());

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Create an user.
 *     description: Creates a new user in database if email doesn't already exist in database.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullname:
 *                 type: string
 *                 description: The user's full name.
 *                 example: Leanne Graham
 *               password:
 *                 type: string
 *                 description: The user's password.
 *                 example: 41589uwfdusad12
 *               email:
 *                 type: string
 *                 description: The user's email
 *                 example: example@gmail.com
 *     tags:
 *      - Users
 *     responses:
 *       201:
 *         description: users
 */
authRouter.post('/register', _users.addUser);
var _default = exports["default"] = authRouter;