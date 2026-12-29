import Link from 'next/link';

export default function NotFound() {
  return <div className="wrap" data-page="lost"><h1>Page not found</h1><p>The address may be wrong, or the page may have moved.</p><Link className="btn" href="/">Go to home page</Link></div>;
}
