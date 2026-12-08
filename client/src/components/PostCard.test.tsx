import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { PostCard } from './PostCard';

const post = { id:'post-1', title:'A quieter internet', slug:'a-quieter-internet', excerpt:'A thoughtful place to begin.', content:{type:'doc',content:[]}, tags:['writing'], status:'published', readTime:3, likesCount:2, commentsCount:1, createdAt:new Date().toISOString(), author:{username:'mira',displayName:'Mira Sen'} };
describe('PostCard',()=>{it('renders the story title and writer',()=>{const client=new QueryClient();render(<QueryClientProvider client={client}><MemoryRouter><PostCard post={post}/></MemoryRouter></QueryClientProvider>);expect(screen.getByText('A quieter internet')).toBeTruthy();expect(screen.getByText('Mira Sen')).toBeTruthy();});});
