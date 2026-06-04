import { describe, it, expect } from 'vitest';
import { SS数据转Uint8Array, SS拼接字节, SS递增Nonce计数器 } from '../src/utils.js';

describe('SS数据转Uint8Array (data to Uint8Array)', () => {
	it('returns same Uint8Array if input is Uint8Array', () => {
		const arr = new Uint8Array([1, 2, 3]);
		expect(SS数据转Uint8Array(arr)).toBe(arr);
	});

	it('wraps ArrayBuffer in Uint8Array', () => {
		const buf = new ArrayBuffer(4);
		new Uint8Array(buf).set([10, 20, 30, 40]);
		const result = SS数据转Uint8Array(buf);
		expect(result).toBeInstanceOf(Uint8Array);
		expect([...result]).toEqual([10, 20, 30, 40]);
	});

	it('converts DataView to Uint8Array', () => {
		const buf = new ArrayBuffer(3);
		new Uint8Array(buf).set([5, 6, 7]);
		const view = new DataView(buf);
		const result = SS数据转Uint8Array(view);
		expect(result).toBeInstanceOf(Uint8Array);
		expect([...result]).toEqual([5, 6, 7]);
	});

	it('converts Int16Array (ArrayBufferView) to Uint8Array', () => {
		const buf = new ArrayBuffer(4);
		const int16 = new Int16Array(buf);
		int16[0] = 0x0102;
		const result = SS数据转Uint8Array(int16);
		expect(result).toBeInstanceOf(Uint8Array);
		expect(result.byteLength).toBe(4);
	});

	it('returns empty Uint8Array for null', () => {
		const result = SS数据转Uint8Array(null);
		expect(result).toBeInstanceOf(Uint8Array);
		expect(result.byteLength).toBe(0);
	});

	it('returns empty Uint8Array for undefined', () => {
		const result = SS数据转Uint8Array(undefined);
		expect(result).toBeInstanceOf(Uint8Array);
		expect(result.byteLength).toBe(0);
	});

	it('handles numeric input as length', () => {
		const result = SS数据转Uint8Array(5);
		expect(result).toBeInstanceOf(Uint8Array);
		expect(result.byteLength).toBe(5);
	});
});

describe('SS拼接字节 (concatenate bytes)', () => {
	it('concatenates two Uint8Arrays', () => {
		const a = new Uint8Array([1, 2, 3]);
		const b = new Uint8Array([4, 5, 6]);
		const result = SS拼接字节(a, b);
		expect([...result]).toEqual([1, 2, 3, 4, 5, 6]);
	});

	it('concatenates multiple arrays', () => {
		const a = new Uint8Array([1]);
		const b = new Uint8Array([2, 3]);
		const c = new Uint8Array([4, 5, 6]);
		expect([...SS拼接字节(a, b, c)]).toEqual([1, 2, 3, 4, 5, 6]);
	});

	it('returns empty array with no arguments', () => {
		const result = SS拼接字节();
		expect(result).toBeInstanceOf(Uint8Array);
		expect(result.byteLength).toBe(0);
	});

	it('handles single argument', () => {
		const a = new Uint8Array([7, 8, 9]);
		expect([...SS拼接字节(a)]).toEqual([7, 8, 9]);
	});

	it('handles ArrayBuffer inputs', () => {
		const buf = new ArrayBuffer(2);
		new Uint8Array(buf).set([0xAA, 0xBB]);
		const arr = new Uint8Array([0xCC]);
		const result = SS拼接字节(buf, arr);
		expect([...result]).toEqual([0xAA, 0xBB, 0xCC]);
	});

	it('handles empty arrays in concatenation', () => {
		const a = new Uint8Array(0);
		const b = new Uint8Array([1, 2]);
		expect([...SS拼接字节(a, b)]).toEqual([1, 2]);
	});
});

describe('SS递增Nonce计数器 (increment nonce counter)', () => {
	it('increments first byte from 0 to 1', () => {
		const counter = new Uint8Array([0, 0, 0, 0]);
		SS递增Nonce计数器(counter);
		expect([...counter]).toEqual([1, 0, 0, 0]);
	});

	it('carries over on byte overflow', () => {
		const counter = new Uint8Array([0xff, 0, 0, 0]);
		SS递增Nonce计数器(counter);
		expect([...counter]).toEqual([0, 1, 0, 0]);
	});

	it('carries over multiple bytes', () => {
		const counter = new Uint8Array([0xff, 0xff, 0, 0]);
		SS递增Nonce计数器(counter);
		expect([...counter]).toEqual([0, 0, 1, 0]);
	});

	it('wraps around when all bytes are 0xff', () => {
		const counter = new Uint8Array([0xff, 0xff, 0xff, 0xff]);
		SS递增Nonce计数器(counter);
		expect([...counter]).toEqual([0, 0, 0, 0]);
	});

	it('increments middle value correctly', () => {
		const counter = new Uint8Array([5, 0, 0, 0]);
		SS递增Nonce计数器(counter);
		expect([...counter]).toEqual([6, 0, 0, 0]);
	});

	it('handles 12-byte nonce (standard for AEAD)', () => {
		const counter = new Uint8Array(12);
		SS递增Nonce计数器(counter);
		expect(counter[0]).toBe(1);
		expect(counter[11]).toBe(0);
	});
});
