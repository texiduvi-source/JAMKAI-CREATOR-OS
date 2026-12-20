import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLicenseKey, generateCommercialCertificate, DEFAULT_LICENSE_STATE } from './license';

test('validateLicenseKey rejects empty key', () => {
  const res = validateLicenseKey('');
  assert.equal(res.valid, false);
});

test('validateLicenseKey validates JAMKAI-PRO key', () => {
  const res = validateLicenseKey('JAMKAI-PRO-9874-ABCD');
  assert.equal(res.valid, true);
  assert.equal(res.tier, 'creator_pro');
});

test('validateLicenseKey validates Enterprise key', () => {
  const res = validateLicenseKey('JAMKAI-ENT-9999-XXXX');
  assert.equal(res.valid, true);
  assert.equal(res.tier, 'enterprise_commercial');
});

test('generateCommercialCertificate includes Google compliance flags', () => {
  const cert = generateCommercialCertificate(DEFAULT_LICENSE_STATE);
  assert.match(cert, /googlePolicyCompliant/);
  assert.match(cert, /zeroTelemetryEnforced/);
  assert.match(cert, /clientDataEncryptedAES256/);
});
