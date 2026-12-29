import type { Metadata } from 'next';
import ContactForm from './ContactForm';
import { site } from '@/lib/content';

export const metadata: Metadata = { title: 'Contact', description: 'Contact Rupali by phone, email or message.' };

export default function ContactPage() {
  return (
    <>
      <section className="intro"><div className="wrap"><h1>Have a question? Just ask.</h1><p>You will get a reply within 24 hours.</p></div></section>
      <section className="contact"><div className="wrap"><ContactForm />
        <div className="ways"><h2>Talk to us directly</h2>
          <a href={`tel:${site.tel}`}><small>Phone</small>{site.phone}</a><a href={`mailto:${site.email}`}><small>Email</small>{site.email}</a><a href={site.instagram}><small>Instagram</small>@rupalidabade999</a><p><small>Address</small>Sangli, Maharashtra</p></div>
      </div></section>
    </>
  );
}
