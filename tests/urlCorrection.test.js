import { describe, it, expect } from 'vitest';
import { 修正请求URL } from '../src/utils.js';

describe('修正请求URL (URL correction)', () => {
	it('returns URL unchanged when it already has a question mark', () => {
		const url = 'https://example.com/path?key=value';
		expect(修正请求URL(url)).toBe(url);
	});

	it('decodes %3f to ? when no literal ? exists', () => {
		const url = 'https://example.com/path%3fkey=value';
		expect(修正请求URL(url)).toBe('https://example.com/path?key=value');
	});

	it('decodes %3F (uppercase) to ? when no literal ? exists', () => {
		const url = 'https://example.com/path%3Fkey=value';
		expect(修正请求URL(url)).toBe('https://example.com/path?key=value');
	});

	it('strips %5C (backslash-encoded) characters', () => {
		const url = 'https://example.com%5Cpath';
		expect(修正请求URL(url)).toBe('https://example.compath');
	});

	it('strips %5c (lowercase) characters', () => {
		const url = 'https://example.com%5cpath';
		expect(修正请求URL(url)).toBe('https://example.compath');
	});

	it('removes literal backslashes', () => {
		const url = 'https://example.com\\path';
		expect(修正请求URL(url)).toBe('https://example.compath');
	});

	it('preserves fragment/anchor when decoding %3f', () => {
		const url = 'https://example.com/path%3fkey=value#section';
		expect(修正请求URL(url)).toBe('https://example.com/path?key=value#section');
	});

	it('does not decode %3f if literal ? exists before it', () => {
		const url = 'https://example.com/path?a=1&b=%3ftest';
		expect(修正请求URL(url)).toBe(url);
	});

	it('handles URL with no query or fragment', () => {
		const url = 'https://example.com/path/to/resource';
		expect(修正请求URL(url)).toBe(url);
	});

	it('handles empty URL', () => {
		expect(修正请求URL('')).toBe('');
	});
});
