import { describe, it, expect } from 'vitest';
import { sha224 } from '../src/utils.js';

describe('sha224', () => {
	it('returns a 56-character hex string', () => {
		const result = sha224('hello');
		expect(result).toHaveLength(56);
		expect(result).toMatch(/^[0-9a-f]{56}$/);
	});

	it('produces known hash for empty string', () => {
		// SHA-224("") = d14a028c2a3a2bc9476102bb288234c415a2b01f828ea62ac5b3e42f
		expect(sha224('')).toBe('d14a028c2a3a2bc9476102bb288234c415a2b01f828ea62ac5b3e42f');
	});

	it('produces known hash for "abc"', () => {
		// SHA-224("abc") = 23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7
		expect(sha224('abc')).toBe('23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7');
	});

	it('produces known hash for "hello"', () => {
		expect(sha224('hello')).toBe('ea09ae9cc6768c50fcee903ed054556e5bfc8347907f12598aa24193');
	});

	it('is deterministic', () => {
		const input = 'test-password-123';
		expect(sha224(input)).toBe(sha224(input));
	});

	it('produces different hashes for different inputs', () => {
		expect(sha224('a')).not.toBe(sha224('b'));
	});

	it('handles unicode characters', () => {
		const result = sha224('你好世界');
		expect(result).toHaveLength(56);
		expect(result).toMatch(/^[0-9a-f]{56}$/);
	});

	it('handles long input', () => {
		const longInput = 'a'.repeat(1000);
		const result = sha224(longInput);
		expect(result).toHaveLength(56);
		expect(result).toMatch(/^[0-9a-f]{56}$/);
	});

	it('handles special characters', () => {
		const result = sha224('!@#$%^&*()_+-=[]{}|;:,.<>?');
		expect(result).toHaveLength(56);
	});
});
