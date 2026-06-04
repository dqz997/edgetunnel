import { describe, it, expect } from 'vitest';
import { 获取SOCKS5账号 } from '../src/utils.js';

describe('获取SOCKS5账号 (parse SOCKS5 address)', () => {
	it('parses host:port without auth', () => {
		const result = 获取SOCKS5账号('proxy.example.com:1080');
		expect(result).toEqual({
			username: undefined,
			password: undefined,
			hostname: 'proxy.example.com',
			port: 1080,
		});
	});

	it('parses host without port, uses default', () => {
		const result = 获取SOCKS5账号('proxy.example.com');
		expect(result).toEqual({
			username: undefined,
			password: undefined,
			hostname: 'proxy.example.com',
			port: 80,
		});
	});

	it('uses custom default port', () => {
		const result = 获取SOCKS5账号('proxy.example.com', 443);
		expect(result.port).toBe(443);
	});

	it('parses user:pass@host:port', () => {
		const result = 获取SOCKS5账号('user:pass@proxy.example.com:1080');
		expect(result).toEqual({
			username: 'user',
			password: 'pass',
			hostname: 'proxy.example.com',
			port: 1080,
		});
	});

	it('parses base64-encoded credentials', () => {
		// btoa('user:pass') = 'dXNlcjpwYXNz'
		const result = 获取SOCKS5账号('dXNlcjpwYXNz@proxy.example.com:1080');
		expect(result).toEqual({
			username: 'user',
			password: 'pass',
			hostname: 'proxy.example.com',
			port: 1080,
		});
	});

	it('parses IPv6 address with brackets and port', () => {
		const result = 获取SOCKS5账号('[2001:db8::1]:1080');
		expect(result).toEqual({
			username: undefined,
			password: undefined,
			hostname: '[2001:db8::1]',
			port: 1080,
		});
	});

	it('parses auth with IPv6 address', () => {
		const result = 获取SOCKS5账号('user:pass@[::1]:1080');
		expect(result).toEqual({
			username: 'user',
			password: 'pass',
			hostname: '[::1]',
			port: 1080,
		});
	});

	it('throws on auth without password', () => {
		expect(() => 获取SOCKS5账号('useronly@proxy.example.com:1080')).toThrow('认证部分必须是');
	});

	it('throws on bare IPv6 without brackets', () => {
		expect(() => 获取SOCKS5账号('2001:db8::1')).toThrow('IPv6 地址必须用方括号括起来');
	});

	it('handles URL-encoded equals in base64 auth', () => {
		// Base64 with padding: btoa('ab') = 'YWI=' -> URL-encoded as 'YWI%3D'
		// But this has no colon, so it's treated as base64: atob('YWI=') = 'ab'
		// Since 'ab' has no colon, it should throw
		expect(() => 获取SOCKS5账号('YWI%3D@proxy.example.com:1080')).toThrow();
	});

	it('parses IPv4 address with port', () => {
		const result = 获取SOCKS5账号('192.168.1.1:8080');
		expect(result).toEqual({
			username: undefined,
			password: undefined,
			hostname: '192.168.1.1',
			port: 8080,
		});
	});
});
