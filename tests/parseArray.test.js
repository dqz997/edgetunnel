import { describe, it, expect } from 'vitest';
import { 整理成数组 } from '../src/utils.js';

describe('整理成数组 (parse to array)', () => {
	it('splits comma-separated values', async () => {
		expect(await 整理成数组('a,b,c')).toEqual(['a', 'b', 'c']);
	});

	it('splits newline-separated values', async () => {
		expect(await 整理成数组('a\nb\nc')).toEqual(['a', 'b', 'c']);
	});

	it('splits carriage-return + newline separated values', async () => {
		expect(await 整理成数组('a\r\nb\r\nc')).toEqual(['a', 'b', 'c']);
	});

	it('splits tab-separated values', async () => {
		expect(await 整理成数组('a\tb\tc')).toEqual(['a', 'b', 'c']);
	});

	it('handles mixed separators', async () => {
		expect(await 整理成数组('a,b\nc\td')).toEqual(['a', 'b', 'c', 'd']);
	});

	it('removes leading separators', async () => {
		expect(await 整理成数组(',a,b')).toEqual(['a', 'b']);
	});

	it('removes trailing separators', async () => {
		expect(await 整理成数组('a,b,')).toEqual(['a', 'b']);
	});

	it('collapses multiple consecutive commas', async () => {
		expect(await 整理成数组('a,,,,b')).toEqual(['a', 'b']);
	});

	it('strips double quotes from values', async () => {
		expect(await 整理成数组('"a","b","c"')).toEqual(['a', 'b', 'c']);
	});

	it('strips single quotes from values', async () => {
		expect(await 整理成数组("'a','b','c'")).toEqual(['a', 'b', 'c']);
	});

	it('handles single value', async () => {
		expect(await 整理成数组('hello')).toEqual(['hello']);
	});

	it('handles whitespace around values (preserved)', async () => {
		expect(await 整理成数组('a, b, c')).toEqual(['a', ' b', ' c']);
	});

	it('handles complex proxy address list', async () => {
		const input = '192.168.1.1:8080\n10.0.0.1:1080\n172.16.0.1:3128';
		const result = await 整理成数组(input);
		expect(result).toEqual(['192.168.1.1:8080', '10.0.0.1:1080', '172.16.0.1:3128']);
	});
});
