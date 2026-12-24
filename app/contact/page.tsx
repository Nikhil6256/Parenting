import type { Metadata } from 'next';
import ContactForm from './ContactForm';
import { site } from '@/lib/content';

export const metadata: Metadata = { title: 'संपर्क', description: 'रुपाली मॅडमशी फोन, ईमेल किंवा संदेशाद्वारे संपर्क साधा.' };

export default function ContactPage() {
  return (
    <>
      <section className="intro"><div className="wrap"><h1>मनात प्रश्न आहे? मोकळेपणाने विचारा.</h1><p>तुमच्या संदेशाला २४ तासांच्या आत उत्तर मिळेल.</p></div></section>
      <section className="contact"><div className="wrap"><ContactForm />
        <div className="ways"><h2>थेट बोलायचे असेल, तर</h2>
          <a href={`tel:${site.tel}`}><small>फोन</small>{site.phone}</a><a href={`mailto:${site.email}`}><small>ईमेल</small>{site.email}</a><a href={site.instagram}><small>इन्स्टाग्राम</small>@rupalidabade999</a><p><small>पत्ता</small>सांगली, महाराष्ट्र</p></div>
      </div></section>
    </>
  );
}
