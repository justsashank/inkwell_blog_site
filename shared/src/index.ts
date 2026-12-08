import { z } from 'zod';

export const registerSchema = z.object({
<<<<<<< HEAD
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/),
=======
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_-]+$/),
>>>>>>> 5fff9de (Update existing project files)
  displayName: z.string().trim().min(1).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});
export const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(128) });
export const updateProfileSchema = z.object({ displayName: z.string().trim().min(1).max(60).optional(), bio: z.string().trim().max(280).optional(), links: z.array(z.string().url()).max(5).optional() });
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ApiEnvelope<T> = { data: T | null; error: { code: string; message: string } | null; meta: Record<string, unknown> };

const tiptapMarkSchema = z.object({ type: z.enum(['bold', 'italic', 'strike', 'code', 'link']), attrs: z.record(z.unknown()).optional() }).strict();
<<<<<<< HEAD
export const tiptapNodeSchema: z.ZodType<{ type: string; text?: string; attrs?: Record<string, unknown>; marks?: z.infer<typeof tiptapMarkSchema>[]; content?: unknown[] }> = z.lazy(() => z.object({
=======
export type TiptapNode = {
  type: 'doc' | 'paragraph' | 'heading' | 'blockquote' | 'bulletList' | 'orderedList' | 'listItem' | 'codeBlock' | 'image' | 'hardBreak' | 'text';
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{ type: 'bold' | 'italic' | 'strike' | 'code' | 'link'; attrs?: Record<string, unknown> }>;
  content?: TiptapNode[];
};
export const tiptapNodeSchema: z.ZodType<TiptapNode> = z.lazy(() => z.object({
>>>>>>> 5fff9de (Update existing project files)
  type: z.enum(['doc','paragraph','heading','blockquote','bulletList','orderedList','listItem','codeBlock','image','hardBreak','text']),
  text: z.string().optional(), attrs: z.record(z.unknown()).optional(), marks: z.array(tiptapMarkSchema).optional(), content: z.array(tiptapNodeSchema).optional(),
}).strict());
export const postDraftSchema = z.object({ title: z.string().trim().max(160).default(''), content: tiptapNodeSchema, coverImage: z.string().url().max(2048).optional().or(z.literal('')), tags: z.array(z.string().trim().min(1).max(24)).max(5).default([]) });
export const postUpdateSchema = postDraftSchema.partial();
<<<<<<< HEAD
export type TiptapNode = z.infer<typeof tiptapNodeSchema>;
=======
>>>>>>> 5fff9de (Update existing project files)
