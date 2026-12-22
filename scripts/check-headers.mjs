// Run against a local production build. HSTS is added by the hosting layer.
import assert from 'node:assert/strict';

const enforced = process.env.UXE_ENFORCE_CSP === '1';
const policy = 'content-security-policy' + (enforced ? '' : '-report-only');
for (const route of ['/', '/skills', '/skills/button-ripple']) {
  const response = await fetch('http://127.0.0.1:38127' + route, { redirect: 'error' });
  assert.equal(response.status, 200, route);
  await response.body.cancel();
  const headers = response.headers;
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.equal(headers.get('x-frame-options'), 'DENY');
  assert.equal(headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  const permissions = headers.get('permissions-policy')?.split(/,\s*/);
  for (const feature of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) {
    assert(permissions?.includes(feature + '=()'), route + ' missing restriction for ' + feature);
  }
  const directives = headers.get(policy)?.split(/;\s*/);
  for (const rule of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"]) {
    assert(directives?.includes(rule), route + ' missing ' + rule);
  }
  console.log(route, policy, 'OK');
}
