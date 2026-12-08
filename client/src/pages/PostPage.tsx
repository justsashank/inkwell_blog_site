import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, Heart, MessageCircle, Share2 } from 'lucide-react';
import { api } from '../lib/api';
import { SiteShell } from '../components/SiteShell';
import type { Post } from '../lib/types';
import { PostCard } from '../components/PostCard';
import { useAuth } from '../lib/auth';
import { Avatar } from '../components/Avatar';

type CommentView = { _id:string; body:string; parent?:string|null; author:{_id?:string;displayName:string;username:string} };
type Node = { type?: string; text?: string; attrs?: Record<string, unknown>; marks?: Array<{type:string;attrs?:Record<string,unknown>}>; content?: Node[] };
function renderNode(node: Node, key: number): ReactNode {
  if (node.type === 'text') {
    let value: ReactNode = node.text;
    for (const mark of node.marks ?? []) {
      if (mark.type === 'bold') value = <strong>{value}</strong>;
      if (mark.type === 'italic') value = <em>{value}</em>;
      if (mark.type === 'strike') value = <s>{value}</s>;
      if (mark.type === 'code') value = <code>{value}</code>;
      if (mark.type === 'link' && typeof mark.attrs?.href === 'string') value = <a href={mark.attrs.href} rel="nofollow noopener noreferrer">{value}</a>;
    }
    return <span key={key}>{value}</span>;
  }
  const children = (node.content ?? []).map((child, index) => renderNode(child, index));
  if (node.type === 'heading') return <h2 key={key}>{children}</h2>;
  if (node.type === 'blockquote') return <blockquote key={key}>{children}</blockquote>;
  if (node.type === 'bulletList' || node.type === 'orderedList') { const Tag = node.type === 'bulletList' ? 'ul' : 'ol'; return <Tag key={key}>{children}</Tag>; }
  if (node.type === 'listItem') return <li key={key}>{children}</li>;
  if (node.type === 'codeBlock') return <pre key={key}><code>{children}</code></pre>;
  if (node.type === 'image') return typeof node.attrs?.src === 'string' ? <img key={key} loading="lazy" src={node.attrs.src} alt={typeof node.attrs.alt === 'string' ? node.attrs.alt : ''}/> : null;
  if (node.type === 'hardBreak') return <br key={key}/>;
  return <p key={key}>{children}</p>;
}

export function PostPage() {
  const { slug = '' } = useParams();
  const [comment, setComment] = useState('');
  const [replyTo, setReplyTo] = useState<string|null>(null);
  const currentUser = useAuth(state=>state.user);
  const client = useQueryClient();
  const postQuery = useQuery({ queryKey: ['post', slug], queryFn: async () => (await api.get(`/posts/${slug}`)).data.data.post as Post });
  const post = postQuery.data;
  const postId = post?._id ?? post?.id;
  const related = useQuery({ queryKey: ['related', slug], queryFn: async () => (await api.get(`/posts/${slug}/related`)).data.data.posts as Post[], enabled: Boolean(post) });
  const comments = useQuery({ queryKey: ['comments', slug], queryFn: async () => (await api.get(`/posts/${postId}/comments`)).data.data.comments as CommentView[], enabled: Boolean(postId) });
  const socialState = useQuery({ queryKey: ['post-state', postId], queryFn: async () => (await api.get(`/posts/${postId}/social-state`)).data.data as { liked: boolean; bookmarked: boolean }, enabled: Boolean(currentUser && postId) });
  const send = useMutation({ mutationFn: () => api.post(`/posts/${postId}/comments`, { body: comment, parent: replyTo??undefined }), onSuccess: () => { setComment(''); setReplyTo(null); void client.invalidateQueries({ queryKey: ['comments', slug] }); void client.invalidateQueries({ queryKey: ['post', slug] }); } });
  const like = useMutation({ mutationFn: () => api.post(`/posts/${postId}/like`), onSettled: () => { void client.invalidateQueries({ queryKey: ['post', slug] }); void client.invalidateQueries({ queryKey: ['post-state', postId] }); } });
  const save = useMutation({ mutationFn: () => api.post(`/posts/${postId}/bookmark`), onSettled: () => { void client.invalidateQueries({ queryKey: ['post-state', postId] }); } });
  const editComment = useMutation({mutationFn:({id,body}:{id:string;body:string})=>api.patch(`/comments/${id}`,{body}),onSuccess:()=>client.invalidateQueries({queryKey:['comments',slug]})});
  const deleteComment = useMutation({mutationFn:(id:string)=>api.delete(`/comments/${id}`),onSuccess:()=>client.invalidateQueries({queryKey:['comments',slug]})});
  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} — Inkwell`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.setAttribute('name', 'description'); document.head.appendChild(meta); }
    meta.setAttribute('content', post.excerpt);
    for (const [property,content] of [['og:title',post.title],['og:description',post.excerpt],['og:type','article']]) { let tag=document.querySelector(`meta[property="${property}"]`); if(!tag){tag=document.createElement('meta');tag.setAttribute('property',property);document.head.appendChild(tag)}tag.setAttribute('content',content); }
    const update = () => {
      const article = document.querySelector('.article-wrap'); const bar = document.getElementById('reading-progress');
      if (article && bar) { const rect = article.getBoundingClientRect(); const total = article.scrollHeight - window.innerHeight; const done = Math.max(0, Math.min(1, -rect.top / Math.max(1, total))); bar.style.width = `${done * 100}%`; }
    };
    window.addEventListener('scroll', update, { passive: true }); update();
    return () => window.removeEventListener('scroll', update);
  }, [post?.title, post?.excerpt]);
  const commentItems = Array.isArray(comments.data) ? comments.data : [];
  const [shareMessage, setShareMessage] = useState('');
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: post?.title, url: window.location.href });
        setShareMessage('Story shared');
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareMessage('Link copied');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareMessage('Could not share this link');
    }
  };
  useEffect(() => {
    if (!shareMessage) return;
    const timer = window.setTimeout(() => setShareMessage(''), 2600);
    return () => window.clearTimeout(timer);
  }, [shareMessage]);
  if (postQuery.isLoading) return <SiteShell><div className="article-wrap">Opening story…</div></SiteShell>;
  if (postQuery.isError || !post) return <SiteShell><div className="article-wrap">This story isn't available.</div></SiteShell>;
  return <SiteShell><div className="reading-progress" id="reading-progress"/><article className="article-wrap">
    <p className="eyebrow">A STORY ON INKWELL</p><h1>{post.title || 'Untitled story'}</h1>{post.excerpt && <p className="article-deck">{post.excerpt}</p>}
    <div className="article-author"><Avatar name={post.author?.displayName} src={post.author?.avatarUrl} size="small"/><span>{post.author?.username ? <Link to={`/u/${post.author.username}`}>{post.author.displayName || 'Inkwell writer'}</Link> : <strong>{post.author?.displayName || 'Inkwell writer'}</strong>}<small>{Number.isFinite(post.readTime) && post.readTime > 0 ? post.readTime : 1} min read · {post.publishedAt && !Number.isNaN(new Date(post.publishedAt).valueOf()) ? new Date(post.publishedAt).toLocaleDateString() : ''}</small></span></div>
    {post.coverImage && <img className="article-cover" loading="lazy" src={post.coverImage} alt=""/>}
    <div className="article-body">{Array.isArray(post.content?.content) ? post.content.content.map((node, index) => renderNode(node as Node, index)) : <p>This story’s text is unavailable.</p>}</div>
    <div className="article-toolbar">
      <button type="button" onClick={() => like.mutate()} disabled={!currentUser || socialState.isLoading || socialState.isError || like.isPending} aria-pressed={socialState.data?.liked ?? false}><Heart size={17} fill={socialState.data?.liked ? 'currentColor' : 'none'}/> {Number.isFinite(post.likesCount) ? post.likesCount : 0}</button>
      <a href="#comments"><MessageCircle size={17}/> {Number.isFinite(post.commentsCount) ? post.commentsCount : 0}</a>
      <button type="button" onClick={() => save.mutate()} disabled={!currentUser || socialState.isLoading || socialState.isError || save.isPending} aria-pressed={socialState.data?.bookmarked ?? false}><Bookmark size={17} fill={socialState.data?.bookmarked ? 'currentColor' : 'none'}/> {socialState.data?.bookmarked ? 'Saved' : 'Save'}</button>
      <button type="button" onClick={() => void share()}><Share2 size={17}/> Share</button>
    </div>
    {shareMessage && <p className="share-feedback article-share-feedback" role="status" aria-live="polite">{shareMessage}</p>}
    {(like.isError || save.isError || socialState.isError) && <p className="form-error" role="alert">Your story action couldn’t be updated. Please try again.</p>}
    <section className="comments" id="comments"><h2>Responses</h2>{comments.isError&&<p className="form-error" role="alert">Responses could not be loaded. {comments.error.message}</p>}{comments.isLoading&&<p className="muted" role="status">Loading responses…</p>}{currentUser?<form onSubmit={event => { event.preventDefault(); if (comment.trim()) send.mutate(); }}>{replyTo&&<p className="replying-note">Replying to a response <button type="button" onClick={()=>setReplyTo(null)}>Cancel</button></p>}<textarea placeholder={replyTo?'Write a reply…':'Add a thoughtful response…'} value={comment} onChange={event => setComment(event.target.value)}/>{send.isError&&<p className="form-error" role="alert">{send.error.message}</p>}<button className="primary-button" disabled={!comment.trim() || send.isPending}>{replyTo?'Reply':'Respond'}</button></form>:<p className="empty-copy"><Link to="/login">Sign in</Link> to join the conversation.</p>}{commentItems.filter(item=>!item.parent).map(item => <div className="comment-item" key={item._id}><strong>{item.author?.displayName ?? 'Writer'}</strong><p>{item.body}</p><div className="comment-tools"><button onClick={()=>setReplyTo(item._id)}>Reply</button>{currentUser?.username===item.author?.username&&<><button onClick={()=>{const next=window.prompt('Edit your response',item.body);if(next?.trim())editComment.mutate({id:item._id,body:next.trim()})}}>Edit</button><button onClick={()=>{if(window.confirm('Delete this response and its replies?'))deleteComment.mutate(item._id)}}>Delete</button></>}</div>{commentItems.filter(reply=>reply.parent===item._id).map(reply=><div className="comment-reply" key={reply._id}><strong>{reply.author?.displayName??'Writer'}</strong><p>{reply.body}</p>{currentUser?.username===reply.author?.username&&<button onClick={()=>{if(window.confirm('Delete this reply?'))deleteComment.mutate(reply._id)}}>Delete</button>}</div>)}</div>)}</section>{(related.data??[]).length>0&&<section className="related-stories"><h2>Keep reading</h2>{(related.data??[]).map(item=><PostCard key={item._id??item.id} post={item}/>)}</section>}
  </article></SiteShell>;
}
