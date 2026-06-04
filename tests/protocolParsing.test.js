import { describe, it, expect } from 'vitest';
import { 解析魏烈思请求, 解析木马请求, sha224, formatIdentifier } from '../src/utils.js';

/**
 * Builds a minimal VLESS request buffer for testing.
 * @param {string} uuid - UUID string e.g. "01234567-89ab-cdef-0123-456789abcdef"
 * @param {object} opts
 * @returns {ArrayBuffer}
 */
function buildVlessRequest(uuid, opts = {}) {
	const { cmd = 1, addressType = 2, hostname = 'example.com', port = 443, optLen = 0 } = opts;

	const uuidBytes = new Uint8Array(16);
	const hexStr = uuid.replace(/-/g, '');
	for (let i = 0; i < 16; i++) {
		uuidBytes[i] = parseInt(hexStr.substring(i * 2, i * 2 + 2), 16);
	}

	let addressBytes;
	switch (addressType) {
		case 1: { // IPv4
			const parts = hostname.split('.').map(Number);
			addressBytes = new Uint8Array([addressType, ...parts]);
			break;
		}
		case 2: { // Domain
			const enc = new TextEncoder().encode(hostname);
			addressBytes = new Uint8Array([addressType, enc.length, ...enc]);
			break;
		}
		case 3: { // IPv6
			addressBytes = new Uint8Array(17);
			addressBytes[0] = addressType;
			// Fill with zeros for a simple test IPv6
			break;
		}
	}

	const version = new Uint8Array([0x00]);
	const optLenByte = new Uint8Array([optLen]);
	const optBytes = new Uint8Array(optLen);
	const cmdByte = new Uint8Array([cmd]);
	const portBytes = new Uint8Array(2);
	new DataView(portBytes.buffer).setUint16(0, port);

	const totalLen = 1 + 16 + 1 + optLen + 1 + 2 + addressBytes.length;
	const buf = new ArrayBuffer(totalLen);
	const view = new Uint8Array(buf);
	let offset = 0;
	view.set(version, offset); offset += 1;
	view.set(uuidBytes, offset); offset += 16;
	view.set(optLenByte, offset); offset += 1;
	view.set(optBytes, offset); offset += optLen;
	view.set(cmdByte, offset); offset += 1;
	view.set(portBytes, offset); offset += 2;
	view.set(addressBytes, offset);

	return buf;
}

describe('解析魏烈思请求 (parse VLESS request)', () => {
	const testUuid = '01234567-89ab-cdef-0123-456789abcdef';

	it('parses a valid TCP request with domain address', () => {
		const buf = buildVlessRequest(testUuid, {
			cmd: 1,
			addressType: 2,
			hostname: 'example.com',
			port: 443,
		});

		const result = 解析魏烈思请求(buf, testUuid);
		expect(result.hasError).toBe(false);
		expect(result.hostname).toBe('example.com');
		expect(result.port).toBe(443);
		expect(result.isUDP).toBe(false);
		expect(result.addressType).toBe(2);
	});

	it('parses a UDP request', () => {
		const buf = buildVlessRequest(testUuid, {
			cmd: 2,
			addressType: 2,
			hostname: 'dns.google',
			port: 53,
		});

		const result = 解析魏烈思请求(buf, testUuid);
		expect(result.hasError).toBe(false);
		expect(result.isUDP).toBe(true);
		expect(result.port).toBe(53);
	});

	it('parses IPv4 address', () => {
		const buf = buildVlessRequest(testUuid, {
			addressType: 1,
			hostname: '192.168.1.1',
			port: 8080,
		});

		const result = 解析魏烈思请求(buf, testUuid);
		expect(result.hasError).toBe(false);
		expect(result.hostname).toBe('192.168.1.1');
		expect(result.port).toBe(8080);
		expect(result.addressType).toBe(1);
	});

	it('parses IPv6 address', () => {
		const buf = buildVlessRequest(testUuid, {
			addressType: 3,
			hostname: '::',
			port: 443,
		});

		const result = 解析魏烈思请求(buf, testUuid);
		expect(result.hasError).toBe(false);
		expect(result.addressType).toBe(3);
		expect(result.hostname).toContain(':');
	});

	it('returns error for too-small buffer', () => {
		const buf = new ArrayBuffer(10);
		const result = 解析魏烈思请求(buf, testUuid);
		expect(result.hasError).toBe(true);
		expect(result.message).toBe('Invalid data');
	});

	it('returns error for wrong UUID', () => {
		const buf = buildVlessRequest(testUuid);
		const result = 解析魏烈思请求(buf, 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee');
		expect(result.hasError).toBe(true);
		expect(result.message).toBe('Invalid uuid');
	});

	it('returns error for invalid command', () => {
		const buf = buildVlessRequest(testUuid, { cmd: 3 });
		const result = 解析魏烈思请求(buf, testUuid);
		expect(result.hasError).toBe(true);
		expect(result.message).toBe('Invalid command');
	});

	it('returns version in result', () => {
		const buf = buildVlessRequest(testUuid);
		const result = 解析魏烈思请求(buf, testUuid);
		expect(result.version).toBeInstanceOf(Uint8Array);
		expect(result.version[0]).toBe(0);
	});
});

/**
 * Builds a minimal Trojan protocol request buffer.
 */
function buildTrojanRequest(password, opts = {}) {
	const { cmd = 1, addressType = 1, hostname = '192.168.1.1', port = 443 } = opts;
	const sha224Password = sha224(password);
	const passwordBytes = new TextEncoder().encode(sha224Password);

	let addressBytes;
	switch (addressType) {
		case 1: { // IPv4
			const parts = hostname.split('.').map(Number);
			addressBytes = new Uint8Array(parts);
			break;
		}
		case 3: { // Domain
			const enc = new TextEncoder().encode(hostname);
			addressBytes = new Uint8Array([enc.length, ...enc]);
			break;
		}
		case 4: { // IPv6
			addressBytes = new Uint8Array(16);
			break;
		}
	}

	const crLf = new Uint8Array([0x0d, 0x0a]);
	const cmdByte = new Uint8Array([cmd]);
	const atypeByte = new Uint8Array([addressType]);
	const portBytes = new Uint8Array(2);
	new DataView(portBytes.buffer).setUint16(0, port);
	const crLf2 = new Uint8Array([0x0d, 0x0a]);
	const rawData = new Uint8Array([0xDE, 0xAD]);

	const totalLen = passwordBytes.length + crLf.length + cmdByte.length + atypeByte.length + addressBytes.length + portBytes.length + crLf2.length + rawData.length;
	const buf = new ArrayBuffer(totalLen);
	const view = new Uint8Array(buf);
	let offset = 0;
	view.set(passwordBytes, offset); offset += passwordBytes.length;
	view.set(crLf, offset); offset += crLf.length;
	view.set(cmdByte, offset); offset += cmdByte.length;
	view.set(atypeByte, offset); offset += atypeByte.length;
	view.set(addressBytes, offset); offset += addressBytes.length;
	view.set(portBytes, offset); offset += portBytes.length;
	view.set(crLf2, offset); offset += crLf2.length;
	view.set(rawData, offset);

	return buf;
}

describe('解析木马请求 (parse Trojan request)', () => {
	const testPassword = 'my-secret-password';

	it('parses a valid Trojan request with IPv4', () => {
		const buf = buildTrojanRequest(testPassword, {
			cmd: 1,
			addressType: 1,
			hostname: '10.0.0.1',
			port: 8080,
		});

		const result = 解析木马请求(buf, testPassword);
		expect(result.hasError).toBe(false);
		expect(result.hostname).toBe('10.0.0.1');
		expect(result.port).toBe(8080);
		expect(result.addressType).toBe(1);
	});

	it('parses a valid Trojan request with domain', () => {
		const buf = buildTrojanRequest(testPassword, {
			cmd: 1,
			addressType: 3,
			hostname: 'example.com',
			port: 443,
		});

		const result = 解析木马请求(buf, testPassword);
		expect(result.hasError).toBe(false);
		expect(result.hostname).toBe('example.com');
		expect(result.port).toBe(443);
	});

	it('parses Trojan request with IPv6', () => {
		const buf = buildTrojanRequest(testPassword, {
			cmd: 1,
			addressType: 4,
			hostname: '::',
			port: 443,
		});

		const result = 解析木马请求(buf, testPassword);
		expect(result.hasError).toBe(false);
		expect(result.addressType).toBe(4);
		expect(result.hostname).toContain(':');
	});

	it('returns error for too-small buffer', () => {
		const buf = new ArrayBuffer(10);
		const result = 解析木马请求(buf, testPassword);
		expect(result.hasError).toBe(true);
		expect(result.message).toBe('invalid data');
	});

	it('returns error for wrong password', () => {
		const buf = buildTrojanRequest(testPassword);
		const result = 解析木马请求(buf, 'wrong-password');
		expect(result.hasError).toBe(true);
		expect(result.message).toBe('invalid password');
	});

	it('returns error for non-TCP command', () => {
		const buf = buildTrojanRequest(testPassword, { cmd: 2 });
		const result = 解析木马请求(buf, testPassword);
		expect(result.hasError).toBe(true);
		expect(result.message).toContain('unsupported command');
	});

	it('includes raw client data in result', () => {
		const buf = buildTrojanRequest(testPassword, {
			addressType: 1,
			hostname: '1.2.3.4',
			port: 80,
		});
		const result = 解析木马请求(buf, testPassword);
		expect(result.hasError).toBe(false);
		expect(result.rawClientData).toBeDefined();
		expect(result.rawClientData.byteLength).toBeGreaterThan(0);
	});
});
