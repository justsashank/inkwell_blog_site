import { Link } from 'react-router-dom';
import { SiteShell } from '../components/SiteShell';
export function NotFoundPage(){return <SiteShell><div className="empty-feed"><p className="eyebrow">404 · PAGE NOT FOUND</p><h2>This page seems to have wandered off.</h2><p>The story you're looking for may have moved, or the address may be incomplete.</p><Link className="text-link" to="/">Return to your reading list →</Link></div></SiteShell>}
