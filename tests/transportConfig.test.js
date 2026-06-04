import { describe, it, expect } from 'vitest';
import { 获取传输协议配置, 获取传输路径参数值 } from '../src/utils.js';

describe('获取传输协议配置 (transport protocol config)', () => {
	it('returns ws config by default', () => {
		const result = 获取传输协议配置({});
		expect(result).toEqual({
			type: 'ws',
			路径字段名: 'path',
			域名字段名: 'host',
		});
	});

	it('returns ws config for websocket protocol', () => {
		const result = 获取传输协议配置({ 传输协议: 'ws' });
		expect(result).toEqual({
			type: 'ws',
			路径字段名: 'path',
			域名字段名: 'host',
		});
	});

	it('returns grpc gun mode by default for grpc', () => {
		const result = 获取传输协议配置({ 传输协议: 'grpc' });
		expect(result).toEqual({
			type: 'grpc&mode=gun',
			路径字段名: 'serviceName',
			域名字段名: 'authority',
		});
	});

	it('returns grpc multi mode when specified', () => {
		const result = 获取传输协议配置({ 传输协议: 'grpc', gRPC模式: 'multi' });
		expect(result).toEqual({
			type: 'grpc&mode=multi',
			路径字段名: 'serviceName',
			域名字段名: 'authority',
		});
	});

	it('returns xhttp config for xhttp protocol', () => {
		const result = 获取传输协议配置({ 传输协议: 'xhttp' });
		expect(result).toEqual({
			type: 'xhttp&mode=stream-one',
			路径字段名: 'path',
			域名字段名: 'host',
		});
	});

	it('defaults to empty config when called with no args', () => {
		const result = 获取传输协议配置();
		expect(result.type).toBe('ws');
	});
});

describe('获取传输路径参数值 (transport path parameter)', () => {
	it('returns node path for non-grpc', () => {
		const result = 获取传输路径参数值({ 传输协议: 'ws' }, '/mypath');
		expect(result).toBe('/mypath');
	});

	it('returns "/" when used as subscription generator', () => {
		const result = 获取传输路径参数值({ 传输协议: 'ws' }, '/mypath', true);
		expect(result).toBe('/');
	});

	it('strips query string for grpc protocol', () => {
		const result = 获取传输路径参数值({ 传输协议: 'grpc' }, '/service?param=1');
		expect(result).toBe('/service');
	});

	it('returns "/" when grpc path has only query string', () => {
		const result = 获取传输路径参数值({ 传输协议: 'grpc' }, '?param=1');
		expect(result).toBe('/');
	});

	it('returns path unchanged for ws with query string', () => {
		const result = 获取传输路径参数值({ 传输协议: 'ws' }, '/path?ed=2048');
		expect(result).toBe('/path?ed=2048');
	});

	it('defaults to "/" path', () => {
		const result = 获取传输路径参数值();
		expect(result).toBe('/');
	});
});
