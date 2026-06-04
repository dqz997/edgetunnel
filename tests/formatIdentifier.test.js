import { describe, it, expect } from 'vitest';
import { formatIdentifier } from '../src/utils.js';

describe('formatIdentifier', () => {
	it('formats 16 zero bytes as all-zero UUID', () => {
		const arr = new Uint8Array(16);
		expect(formatIdentifier(arr)).toBe('00000000-0000-0000-0000-000000000000');
	});

	it('formats sequential bytes correctly', () => {
		const arr = new Uint8Array([0x01, 0x23, 0x45, 0x67, 0x89, 0xab, 0xcd, 0xef,
			0x01, 0x23, 0x45, 0x67, 0x89, 0xab, 0xcd, 0xef]);
		expect(formatIdentifier(arr)).toBe('01234567-89ab-cdef-0123-456789abcdef');
	});

	it('uses offset parameter to start from a different position', () => {
		const arr = new Uint8Array(20);
		arr.set([0xff, 0xee, 0xdd, 0xcc, 0xbb, 0xaa, 0x99, 0x88,
			0x77, 0x66, 0x55, 0x44, 0x33, 0x22, 0x11, 0x00], 4);
		expect(formatIdentifier(arr, 4)).toBe('ffeeddcc-bbaa-9988-7766-554433221100');
	});

	it('defaults to offset 0', () => {
		const arr = new Uint8Array([0xab, 0xcd, 0xef, 0x01, 0x23, 0x45, 0x67, 0x89,
			0xab, 0xcd, 0xef, 0x01, 0x23, 0x45, 0x67, 0x89]);
		const result = formatIdentifier(arr);
		expect(result).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
	});

	it('handles max byte values', () => {
		const arr = new Uint8Array(16).fill(0xff);
		expect(formatIdentifier(arr)).toBe('ffffffff-ffff-ffff-ffff-ffffffffffff');
	});

	it('pads single hex digits with leading zero', () => {
		const arr = new Uint8Array(16).fill(0x0a);
		expect(formatIdentifier(arr)).toBe('0a0a0a0a-0a0a-0a0a-0a0a-0a0a0a0a0a0a');
	});
});
