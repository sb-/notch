import { test, expect } from 'bun:test';
import { renderMarkdown } from './markdown';

test('preserves extra blank lines between list groups without adding bullets', () => {
  const html = renderMarkdown('- a\n\n\n\n- b\n- c\n- d\n\n\n\n- e');
  expect(html.match(/<li>/g)).toHaveLength(5);
  expect(html.match(/class="markdown-list-gap"/g)).toHaveLength(2);
  expect(html.match(/height:2lh/g)).toHaveLength(2);
  expect(html).toMatch(/a<\/p>\s*<div class="markdown-list-gap"/);
  expect(html).toMatch(/d<\/p>\s*<div class="markdown-list-gap"/);
  expect(html).not.toMatch(/[bc]<\/p>\s*<div/);
});

test('normal tight and loose lists keep their existing spacing', () => {
  expect(renderMarkdown('- a\n- b')).toBe('<ul>\n<li>a</li>\n<li>b</li>\n</ul>\n');
  expect(renderMarkdown('- a\n\n- b')).toBe('<ul>\n<li><p>a</p>\n</li>\n<li><p>b</p>\n</li>\n</ul>\n');
  expect(renderMarkdown('- a\n\n\n\n')).not.toContain('markdown-list-gap');
});

test('gaps preserve ordered starts and task checkboxes', () => {
  const ordered = renderMarkdown('3. a\n\n\n4. b\n5. c');
  expect(ordered).toContain('<ol start="3">');
  expect(ordered.match(/<li>/g)).toHaveLength(3);
  expect(ordered).toContain('height:1lh');
  const tasks = renderMarkdown('- [x] done\n\n\n- [ ] pending');
  expect(tasks).toContain('checked=""');
  expect(tasks.match(/type="checkbox"/g)).toHaveLength(2);
  expect(tasks.match(/class="markdown-list-gap"/g)).toHaveLength(1);
});

test('nested gaps are counted once and fenced list-like text is untouched', () => {
  const nested = renderMarkdown('- parent\n  - child a\n\n\n  - child b\n\n\n- sibling');
  expect(nested.match(/class="markdown-list-gap"/g)).toHaveLength(2);
  expect(nested.match(/<ul>/g)).toHaveLength(2);
  expect(renderMarkdown('```text\n- a\n\n\n- b\n```')).not.toContain('markdown-list-gap');
  expect(renderMarkdown('- item\n\n  ```text\n  - a\n\n\n  - b\n  ```')).not.toContain('markdown-list-gap');
});

test('whitespace-only blank lines and CRLF retain the same gaps', () => {
  const html = renderMarkdown('- a\r\n  \r\n\t\r\n- b');
  expect(html.match(/class="markdown-list-gap"/g)).toHaveLength(1);
  expect(html).toContain('height:1lh');
});

test('renders width-only size suffix `=300x`', () => {
  const html = renderMarkdown('![cat](https://example.com/cat.png =300x)');
  expect(html).toContain('src="https://example.com/cat.png"');
  expect(html).toContain('width="300"');
  expect(html).not.toContain('height=');
});

test('renders width and height `=300x200`', () => {
  const html = renderMarkdown('![cat](https://example.com/cat.png =300x200)');
  expect(html).toContain('width="300"');
  expect(html).toContain('height="200"');
});

test('renders height-only size suffix `=x200`', () => {
  const html = renderMarkdown('![cat](https://example.com/cat.png =x200)');
  expect(html).toContain('height="200"');
  expect(html).not.toContain('width=');
});

test('preserves alt text and title alongside size', () => {
  const html = renderMarkdown('![a cat](https://example.com/cat.png =300x "Tabby")');
  expect(html).toContain('alt="a cat"');
  expect(html).toContain('title="Tabby"');
  expect(html).toContain('width="300"');
});

test('escaped `]` in alt is supported and unescaped', () => {
  const html = renderMarkdown('![a \\] b](https://example.com/cat.png =400x)');
  expect(html).toContain('alt="a ] b"');
  expect(html).toContain('width="400"');
});

test('plain images without a size suffix are unaffected', () => {
  const html = renderMarkdown('![cat](https://example.com/cat.png)');
  expect(html).toContain('src="https://example.com/cat.png"');
  expect(html).not.toContain('width=');
  expect(html).not.toContain('height=');
});

test('`=x` with no dimensions is not treated as a size suffix', () => {
  // The bare `=x` should not produce width/height attributes. (marked's
  // built-in image rule drops the image because of the space, which is the
  // pre-existing behavior for a malformed suffix.)
  const html = renderMarkdown('![cat](https://example.com/cat.png =x)');
  expect(html).not.toContain('width=');
  expect(html).not.toContain('height=');
});
