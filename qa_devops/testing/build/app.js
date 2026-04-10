"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;
var _morgan = _interopRequireDefault(require("morgan"));
var _express = _interopRequireDefault(require("express"));
var _cookieParser = _interopRequireDefault(require("cookie-parser"));
var _cors = _interopRequireDefault(require("cors"));
var _path = _interopRequireDefault(require("path"));
var _expressRateLimit = _interopRequireDefault(require("express-rate-limit"));
var _swaggerJsdoc = _interopRequireDefault(require("swagger-jsdoc"));
var _swaggerUiExpress = _interopRequireDefault(require("swagger-ui-express"));
var _auth = _interopRequireDefault(require("./routes/auth"));
var _users = _interopRequireDefault(require("./routes/users"));
var _cart = _interopRequireDefault(require("./routes/cart"));
var _items = _interopRequireDefault(require("./routes/items"));
var _orders = _interopRequireDefault(require("./routes/orders"));
var app = (0, _express["default"])();

// Rate limiting: 100 requests per 15 min (1000 in test for suite)
var rateLimitWindow = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10);
var rateLimitMax = parseInt(process.env.RATE_LIMIT_MAX || '100', 10);
var limiter = (0, _expressRateLimit["default"])({
  windowMs: rateLimitWindow,
  max: process.env.NODE_ENV === 'test' ? 5000 : rateLimitMax,
  message: {
    message: 'Too many requests, please try again later.'
  },
  standardHeaders: true
});
app.use(limiter);
app.use((0, _morgan["default"])('dev'));
app.use((0, _cors["default"])());
app.use(_express["default"].json());
app.use(_express["default"].urlencoded({
  extended: true
}));
app.use((0, _cookieParser["default"])());
app.use('/api/', _auth["default"]);
app.use('/api/users', _users["default"]);
app.use('/api/cart', _cart["default"]);
app.use('/api/items', _items["default"]);
app.use('/api/orders', _orders["default"]);
app.use(_express["default"]["static"](_path["default"].resolve(__dirname, '../client/build')));
app.get('*', function (req, res) {
  res.sendFile(_path["default"].resolve(__dirname, '../client/build', 'index.html'));
});
var swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Ecommerce API',
    version: '1.0.0',
    contact: {
      name: 'my github',
      url: 'https://github.com/wfarat'
    }
  },
  servers: [{
    url: 'https://ecommercewfarat.herokuapp.com/',
    description: 'Production server'
  }],
  basePath: '/'
};
var options = {
  swaggerDefinition: swaggerDefinition,
  // Paths to files containing OpenAPI definitions
  apis: ['./src/routes/*.js']
};
var swaggerSpec = (0, _swaggerJsdoc["default"])(options);
app.use('/docs', _swaggerUiExpress["default"].serve, _swaggerUiExpress["default"].setup(swaggerSpec));
app.use(function (err, req, res, next) {
  res.status(400).json({
    error: err.stack
  });
});
var _default = exports["default"] = app;