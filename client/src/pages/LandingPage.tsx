import { useQuery } from '@tanstack/react-query';
import { ArrowDownRight, ArrowRight, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { api } from '../lib/api';
import type { Post } from '../lib/types';

type FeedResponse = {
  data?: { posts?: Post[] };
};

function BotanicalBranch() {
  return (
    <svg className="landing-botanical" viewBox="0 0 270 390" fill="none" aria-hidden="true">
      <path d="M18 380C79 299 117 225 146 21" />
      <path d="M90 270C48 262 30 233 34 202C65 207 91 225 90 270Z" />
      <path d="M107 229C147 210 163 179 153 150C123 163 105 190 107 229Z" />
      <path d="M123 177C83 162 67 132 80 103C109 119 126 146 123 177Z" />
      <path d="M137 119C173 98 183 66 168 39C140 57 128 86 137 119Z" />
      <path d="M73 298C101 304 120 322 124 347C99 342 80 326 73 298Z" />
    </svg>
  );
}

function LandingStory({ post, isLoading, isError }: { post?: Post; isLoading: boolean; isError: boolean }) {
  if (!post) {
    return (
      <article className="landing-story-card landing-story-invitation">
        <div className="landing-story-art" aria-hidden="true">
          <Leaf size={31} strokeWidth={1} />
          <span>INKWELL · VOL. 01</span>
        </div>
        <div className="landing-story-copy">
          <p className="eyebrow">A PLACE FOR YOUR NEXT IDEA</p>
          <h2>Good writing begins with a little room.</h2>
          <p className="landing-preview-state" role="status">
            {isError
              ? 'Recent stories are unavailable right now. You can still explore the reading room.'
              : isLoading
                ? 'Finding a story for the reading room…'
                : 'Find a new perspective, or bring one of your own.'}
          </p>
          <Link className="landing-story-link" to="/explore">Explore the reading room <ArrowRight size={15} /></Link>
        </div>
      </article>
    );
  }

  return (
    <article className="landing-story-card">
      <Link to={`/post/${encodeURIComponent(post.slug)}`} className="landing-story-image" aria-label={`Read ${post.title}`}>
        {post.coverImage ? <img src={post.coverImage} alt="" /> : <div className="landing-story-art" aria-hidden="true"><Leaf size={31} strokeWidth={1} /><span>INKWELL · VOL. 01</span></div>}
      </Link>
      <div className="landing-story-copy">
        <p className="eyebrow">A RECENT COMMUNITY STORY</p>
        <Link className="landing-story-title" to={`/post/${encodeURIComponent(post.slug)}`}>{post.title || 'Untitled story'}</Link>
        {post.excerpt && <p>{post.excerpt}</p>}
        <div className="landing-story-byline">
          <Avatar name={post.author?.displayName} src={post.author?.avatarUrl} size="small" />
          <span>{post.author?.displayName || 'Inkwell writer'}</span>
          <span aria-hidden="true">·</span>
          <span>{Number.isFinite(post.readTime) && post.readTime > 0 ? post.readTime : 1} min read</span>
        </div>
      </div>
    </article>
  );
}

export function LandingPage() {
  const stories = useQuery({
    queryKey: ['landing', 'discover'],
    queryFn: async () => (await api.get('/feed', { params: { tab: 'discover' } })).data as FeedResponse,
  });
  const featuredPost = stories.data?.data?.posts?.[0];

  return (
    <main className="landing-page">
      <header className="landing-header">
        <Link to="/" className="wordmark"><span className="mark"><Leaf size={17} strokeWidth={1.7} /></span> inkwell</Link>
        <nav className="landing-nav" aria-label="Main navigation">
          <Link to="/explore">Explore</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/register" className="landing-nav-join">Join Inkwell <ArrowRight size={14} /></Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <p className="landing-kicker"><span>01</span> A JOURNAL FOR THE CURIOUS</p>
          <h1>Stories worth <em>staying</em> for.</h1>
          <p className="landing-intro">A home for thoughtful writing, interesting people, and ideas worth sharing.</p>
          <div className="landing-actions">
            <Link to="/register" className="primary-button">Find your place <ArrowRight size={16} /></Link>
            <Link to="/explore" className="landing-text-link">Browse the stories <ArrowDownRight size={16} /></Link>
          </div>
          <p className="landing-note"><span>READ SLOWLY</span><i /> <span>THINK DEEPLY</span><i /> <span>SHARE GENEROUSLY</span></p>
        </div>

        <div className="landing-visual">
          <BotanicalBranch />
          <div className="landing-visual-caption"><span>THE INKWELL READING ROOM</span><span>EST. FOR THE CURIOUS</span></div>
          <LandingStory post={featuredPost} isLoading={stories.isLoading} isError={stories.isError} />
          <div className="landing-visual-seal" aria-hidden="true">A<br />GOOD<br />READ</div>
        </div>
      </section>

      <div className="landing-rule">
        <span>INDEPENDENT WORDS</span>
        <i />
        <span>SHARED HERE</span>
        <i />
        <span>ALWAYS IN GOOD COMPANY</span>
      </div>

      <section className="landing-invitation">
        <div className="landing-invitation-heading">
          <p className="eyebrow">A MORE HUMAN KIND OF SOCIAL</p>
          <h2>Less noise.<br /><em>More meaning.</em></h2>
        </div>
        <div className="landing-invitation-copy">
          <p>Follow the writers who make you pause. Keep the stories you want to return to. Share your own when the words are ready.</p>
          <Link to="/register" className="landing-story-link">Make yourself at home <ArrowRight size={15} /></Link>
        </div>
        <span className="landing-invitation-number" aria-hidden="true">02</span>
      </section>
    </main>
  );
}
