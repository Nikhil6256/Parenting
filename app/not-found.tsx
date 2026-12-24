import Link from 'next/link';

export default function NotFound() {
  return <div className="wrap" data-page="lost"><h1>हे पान सापडले नाही</h1><p>पत्ता चुकला असेल किंवा हे पान हलवले असेल.</p><Link className="btn" href="/">मुख्यपृष्ठावर जा</Link></div>;
}
