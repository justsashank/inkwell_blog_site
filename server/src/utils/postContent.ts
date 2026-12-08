import type { TiptapNode } from '@inkwell/shared';
const allowedMarks = new Set(['bold', 'italic', 'strike', 'code', 'link']);
const allowedNodes = new Set(['doc','paragraph','heading','blockquote','bulletList','orderedList','listItem','codeBlock','image','hardBreak','text']);
const safeHref = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  try { const url = new URL(value); return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.toString() : undefined; } catch { return undefined; }
};
export function cleanContent(node: TiptapNode): TiptapNode {
  const result: TiptapNode = { type: allowedNodes.has(node.type) ? node.type : 'paragraph' };
  if (node.type === 'text' && typeof node.text === 'string') result.text = node.text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  if (node.attrs) {
    const attrs: Record<string, unknown> = {};
    if (node.type === 'heading' && [1,2,3].includes(Number(node.attrs.level))) attrs.level = Number(node.attrs.level);
    if (node.type === 'image') { const src = safeHref(node.attrs.src); if (src) attrs.src = src; if (typeof node.attrs.alt === 'string') attrs.alt = node.attrs.alt.slice(0, 300); }
    if (node.type === 'orderedList' && Number.isInteger(node.attrs.start)) attrs.start = Number(node.attrs.start);
    if (Object.keys(attrs).length) result.attrs = attrs;
  }
<<<<<<< HEAD
  if (node.marks) result.marks = node.marks.flatMap(mark => {
    if (!allowedMarks.has(mark.type)) return [];
    if (mark.type === 'link') { const href = safeHref(mark.attrs?.href); return href ? [{ type: 'link', attrs: { href } }] : []; }
    return [{ type: mark.type }];
  });
=======
  if (node.marks) {
    const marks: NonNullable<TiptapNode['marks']> = [];
    for (const mark of node.marks) {
      if (!allowedMarks.has(mark.type)) continue;
      if (mark.type === 'link') {
        const href = safeHref(mark.attrs?.href);
        if (href) marks.push({ type: 'link', attrs: { href } });
      } else {
        marks.push({ type: mark.type });
      }
    }
    result.marks = marks;
  }
>>>>>>> 5fff9de (Update existing project files)
  if (node.content) result.content = node.content.map(child => cleanContent(child as TiptapNode));
  return result;
}
export function getPlainText(node: TiptapNode): string {
  return [node.text ?? '', ...(node.content ?? []).map(child => getPlainText(child as TiptapNode))].filter(Boolean).join(' ');
}
export function getExcerpt(text: string): string { return text.replace(/\s+/g, ' ').trim().slice(0, 240); }
export function getReadTime(text: string): number { return Math.max(1, Math.ceil(text.trim().split(/\s+/).filter(Boolean).length / 220)); }
export function makeSlug(title: string): string {
  const base = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
  return base || 'untitled';
}
