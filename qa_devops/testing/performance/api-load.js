/**
 * k6 performance test - API load testing
 * Run: k6 run performance/api-load.js
 * Requires: k6 installed (brew install k6)
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';

export const options = {
  stages: [
    { duration: '30s', target: 5 },
    { duration: '1m', target: 10 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.1'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/api/items`);
  check(res, { 'items status 200': (r) => r.status === 200 });
  sleep(1);
}
