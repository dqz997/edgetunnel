import { describe, it, expect } from 'vitest';
import { isSpeedTestSite } from '../src/utils.js';

describe('isSpeedTestSite', () => {
	it('returns true for speed.cloudflare.com', () => {
		expect(isSpeedTestSite('speed.cloudflare.com')).toBe(true);
	});

	it('returns true for subdomain of speed.cloudflare.com', () => {
		expect(isSpeedTestSite('test.speed.cloudflare.com')).toBe(true);
	});

	it('returns false for regular cloudflare.com', () => {
		expect(isSpeedTestSite('cloudflare.com')).toBe(false);
	});

	it('returns false for unrelated domain', () => {
		expect(isSpeedTestSite('google.com')).toBe(false);
	});

	it('returns false for partial match', () => {
		expect(isSpeedTestSite('notspeed.cloudflare.com')).toBe(false);
	});

	it('returns false for empty string', () => {
		expect(isSpeedTestSite('')).toBe(false);
	});

	it('returns false for just the word speed', () => {
		expect(isSpeedTestSite('speed')).toBe(false);
	});
});
