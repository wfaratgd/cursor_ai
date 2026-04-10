/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js', '**/*.test.js'],
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  transformIgnorePatterns: ['/node_modules/(?!(some-esm-package)/)'],
  moduleFileExtensions: ['js'],
  testPathIgnorePatterns: ['/node_modules/', '/client/', '/build/'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/bin/**',
    '!src/**/*.test.js',
  ],
  coverageDirectory: 'coverage-jest',
  coverageReporters: ['text', 'lcov', 'json-summary'],
  verbose: true,
  watchman: false,
  setupFiles: ['<rootDir>/src/__tests__/setup.js'],
};
