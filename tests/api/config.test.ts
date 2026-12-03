import { describe, expect, it } from 'vitest';
import { validateRealApiConfig } from '../../src/api/config';

describe('API configuration validation', () => {
  it('accepts mock mode without a URL', () => {
    expect(validateRealApiConfig({
      mode: 'mock',
      baseUrl: '',
      timeoutMs: 10000,
    })).toBeNull();
  });

  it('rejects real mode without a URL', () => {
    expect(validateRealApiConfig({
      mode: 'real',
      baseUrl: '',
      timeoutMs: 10000,
    })).toBe('Real API mode requires an API URL.');
  });

  it('accepts HTTP URLs', () => {
    expect(validateRealApiConfig({
      mode: 'real',
      baseUrl: 'http://localhost:8000',
      timeoutMs: 10000,
    })).toBeNull();
  });

  it('accepts HTTPS URLs', () => {
    expect(validateRealApiConfig({
      mode: 'real',
      baseUrl: 'https://api.example.com',
      timeoutMs: 10000,
    })).toBeNull();
  });

  it('rejects malformed URLs', () => {
    expect(validateRealApiConfig({
      mode: 'real',
      baseUrl: 'not a valid url',
      timeoutMs: 10000,
    })).toBe('The configured API URL is invalid.');
  });

  it('rejects unsupported protocols', () => {
    expect(validateRealApiConfig({
      mode: 'real',
      baseUrl: 'ftp://example.com',
      timeoutMs: 10000,
    })).toBe('API URL must use HTTP or HTTPS.');
  });
});
