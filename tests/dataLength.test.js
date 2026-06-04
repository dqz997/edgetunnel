import { describe, it, expect } from 'vitest';
import { 有效数据长度 } from '../src/utils.js';

describe('有效数据长度 (effective data length)', () => {
	it('returns 0 for null', () => {
		expect(有效数据长度(null)).toBe(0);
	});

	it('returns 0 for undefined', () => {
		expect(有效数据长度(undefined)).toBe(0);
	});

	it('returns 0 for empty string (falsy)', () => {
		expect(有效数据长度('')).toBe(0);
	});

	it('returns 0 for zero (falsy)', () => {
		expect(有效数据长度(0)).toBe(0);
	});

	it('returns byteLength for ArrayBuffer', () => {
		const buf = new ArrayBuffer(42);
		expect(有效数据长度(buf)).toBe(42);
	});

	it('returns byteLength for Uint8Array', () => {
		const arr = new Uint8Array(10);
		expect(有效数据长度(arr)).toBe(10);
	});

	it('returns byteLength for DataView', () => {
		const view = new DataView(new ArrayBuffer(8));
		expect(有效数据长度(view)).toBe(8);
	});

	it('returns length for regular array', () => {
		expect(有效数据长度([1, 2, 3])).toBe(3);
	});

	it('returns length for string with content', () => {
		expect(有效数据长度('hello')).toBe(5);
	});

	it('returns 0 for object with no length or byteLength', () => {
		expect(有效数据长度({})).toBe(0);
	});

	it('prefers byteLength over length', () => {
		const obj = { byteLength: 10, length: 5 };
		expect(有效数据长度(obj)).toBe(10);
	});
});
