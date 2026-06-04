import { describe, it, expect } from 'vitest';
import { 随机路径 } from '../src/utils.js';

describe('随机路径 (random path)', () => {
	it('returns a path starting with /', () => {
		const result = 随机路径('/');
		expect(result.startsWith('/')).toBe(true);
	});

	it('generates different paths on multiple calls', () => {
		const paths = new Set();
		for (let i = 0; i < 20; i++) {
			paths.add(随机路径('/'));
		}
		expect(paths.size).toBeGreaterThan(1);
	});

	it('appends the node path when not just /', () => {
		const result = 随机路径('/myendpoint');
		expect(result.startsWith('/')).toBe(true);
		expect(result.endsWith('/myendpoint')).toBe(true);
	});

	it('replaces /? with ? in the appended path', () => {
		const result = 随机路径('/?ed=2048');
		expect(result).toContain('?ed=2048');
		expect(result).not.toContain('/?ed=2048');
	});

	it('path segments are from common directory names', () => {
		const knownDirs = ["about", "account", "api", "app", "archive", "blog", "cart", "channel", "chat", "code", "contact", "data", "docs", "download", "event", "faq", "file", "forum", "game", "help", "home", "image", "index", "info", "item", "link", "list", "login", "map", "media", "message", "music", "news", "page", "photo", "post", "product", "project", "search", "service", "setting", "share", "shop", "status", "store", "support", "tag", "topic", "user", "video", "wiki"];
		for (let i = 0; i < 10; i++) {
			const result = 随机路径('/');
			const segments = result.slice(1).split('/');
			for (const seg of segments) {
				expect(knownDirs).toContain(seg);
			}
		}
	});

	it('generates 1-3 path segments', () => {
		for (let i = 0; i < 50; i++) {
			const result = 随机路径('/');
			const segments = result.slice(1).split('/');
			expect(segments.length).toBeGreaterThanOrEqual(1);
			expect(segments.length).toBeLessThanOrEqual(3);
		}
	});
});
