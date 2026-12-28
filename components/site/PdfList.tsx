import type { PdfView } from '@/lib/course';

export default function PdfList({ pdfs }: { pdfs: PdfView[] }) {
  return <ul className="pdfs">{pdfs.map(p => <li key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer"><b aria-hidden="true">PDF</b>{p.name}</a></li>)}</ul>;
}
