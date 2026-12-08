import { describe, expect, it } from 'vitest';
import { cleanContent, getExcerpt, getPlainText, getReadTime, makeSlug } from './postContent';

describe('post content helpers', () => {
  it('creates stable readable slugs', () => { expect(makeSlug('A Thoughtful, Small World')).toBe('a-thoughtful-small-world'); });
  it('extracts text and estimates reading time', () => { const doc = { type: 'doc' as const, content: [{ type: 'paragraph' as const, content: [{ type: 'text' as const, text: 'Hello from Inkwell' }] }] }; const text = getPlainText(doc); expect(text).toBe('Hello from Inkwell'); expect(getExcerpt(text)).toBe(text); expect(getReadTime(text)).toBe(1); });
  it('removes unsafe links and unsupported nodes', () => { const doc = { type: 'doc' as const, content: [{ type: 'paragraph' as const, content: [{ type: 'text' as const, text: 'safe', marks: [{ type: 'link' as const, attrs: { href: 'javascript:alert(1)' } }] }] }] }; const clean = cleanContent(doc); expect(clean.content?.[0]?.content?.[0]?.marks).toEqual([]); });
});
