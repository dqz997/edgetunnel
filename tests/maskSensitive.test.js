import { describe, it, expect } from 'vitest';
import { 掩码敏感信息 } from '../src/utils.js';

describe('掩码敏感信息 (mask sensitive info)', () => {
	it('masks middle characters with asterisks', () => {
		expect(掩码敏感信息('1234567890')).toBe('123*****90');
	});

	it('uses custom prefix and suffix lengths', () => {
		expect(掩码敏感信息('abcdefghij', 2, 3)).toBe('ab*****hij');
	});

	it('returns short strings unchanged when length <= prefix + suffix', () => {
		expect(掩码敏感信息('abcde', 3, 2)).toBe('abcde');
	});

	it('returns string shorter than defaults unchanged', () => {
		expect(掩码敏感信息('ab', 3, 2)).toBe('ab');
	});

	it('returns null for null input', () => {
		expect(掩码敏感信息(null)).toBe(null);
	});

	it('returns undefined for undefined input', () => {
		expect(掩码敏感信息(undefined)).toBe(undefined);
	});

	it('returns empty string for empty string input', () => {
		expect(掩码敏感信息('')).toBe('');
	});

	it('returns non-string values as-is', () => {
		expect(掩码敏感信息(12345)).toBe(12345);
	});

	it('masks with default prefix=3 and suffix=2', () => {
		expect(掩码敏感信息('password')).toBe('pas***rd');
	});

	it('handles string exactly one char longer than prefix + suffix', () => {
		expect(掩码敏感信息('abcdef', 3, 2)).toBe('abc*ef');
	});

	it('handles UUID-like strings', () => {
		const uuid = '90cd4a77-141a-43c9-991b-08263cfe9c10';
		const masked = 掩码敏感信息(uuid);
		expect(masked.startsWith('90c')).toBe(true);
		expect(masked.endsWith('10')).toBe(true);
		expect(masked).toContain('*');
		expect(masked).toHaveLength(uuid.length);
	});
});
