/**
 * k6 stress test - API stress testing
 * Run: k6 run performance/api-stress.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';

export const options = {
  stages: [
    { duration: '1m', target: 20 },
    { duration: '2m', target: 20 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(99)<1000'],
    http_req_failed: ['rate<0.2'],
  },
};

export default function () {
  const endpoints = ['/api/items', '/api/items/1'];
  const url = BASE_URL + endpoints[Math.floor(Math.random() * endpoints.length)];
  const res = http.get(url);
  check(res, { 'status 2xx or 4xx': (r) => r.status >= 200 && r.status < 500 });
  sleep(0.5);
}
