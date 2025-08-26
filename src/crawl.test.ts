import { expect, test } from 'vitest';
import { normalizeURL, getURLsFromHTML } from './crawl';

test('remove http:// from url.', () => {
  expect(normalizeURL('http://blog.boot.dev/path/')).toBe('blog.boot.dev/path');
});

test('remove https:// from url.', () => {
  expect(normalizeURL('https://blog.boot.dev/path/')).toBe(
    'blog.boot.dev/path'
  );
});

test('remove trailing / from url.', () => {
  expect(normalizeURL('https://blog.boot.dev/path/')).toBe(
    'blog.boot.dev/path'
  );
});

test('url just root path and a slash', () => {
  expect(normalizeURL('https://blog.boot.dev/')).toBe('blog.boot.dev');
});

test('url just root path no slash', () => {
  expect(normalizeURL('https://blog.boot.dev')).toBe('blog.boot.dev');
});

test('remove port', () => {
  expect(normalizeURL('https://blog.boot.dev:8080/path')).toBe(
    'blog.boot.dev/path'
  );
});

test('query params', () => {
  expect(normalizeURL('https://blog.boot.dev/path?param=value')).toBe(
    'blog.boot.dev/path'
  );
});

test('fragents / anchors', () => {
  expect(normalizeURL('https://blog.boot.dev/path#section')).toBe(
    'blog.boot.dev/path'
  );
});

test('relative URLs are converted to absolute URLs', () => {
  var htmlString = '<a href="/path/"><span>Go to Boot.dev</span></a>';
  expect(getURLsFromHTML(htmlString, 'http://blog.boot.dev')).toEqual([
    'http://blog.boot.dev/path/',
  ]);
});

test('find all anchor elements in body of html', () => {
  var htmlString = `<!DOCTYPE html><body><a href="/path/"><span>Go to Boot.dev</span></a><a href="/shop"></a></html>`;
  expect(getURLsFromHTML(htmlString, 'https://blog.boot.dev')).toEqual([
    'https://blog.boot.dev/path/',
    'https://blog.boot.dev/shop',
  ]);
});

// TODO: test for capitalization in urls - they should be treated as the same as lowercase versions.
