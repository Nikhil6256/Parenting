import type { Metadata } from 'next';
import { Talk } from '@/components/site/Parts';

export const metadata: Metadata = { title: 'About Rupali', description: 'Rupali is a parenting coach from Sangli. Read about her journey and how she teaches.' };

const ways = [
  ['पालकांना दोष देत नाही', 'प्रत्येक पालक आपल्या परीने चांगलेच करत असतो. त्यामुळे चुका शोधण्यापेक्षा पुढे काय करता येईल, यावर मी बोलते.'],
  ['रोज वापरता येईल असेच सांगते', 'सकाळची घाई, जेवताना मोबाईल, अभ्यासाची टाळाटाळ. अशाच खऱ्या प्रसंगांवरचे उपाय कोर्समध्ये आहेत.'],
  ['आपल्या घरांना समजून घेते', 'आजी-आजोबा, एकत्र कुटुंब, नातेवाईकांचे सल्ले. आपल्या घरांतली परिस्थिती लक्षात घेऊनच मी मार्गदर्शन करते.'],
  ['सोप्या भाषेत बोलते', 'अवघड शब्द नाहीत आणि लांबलचक भाषणे नाहीत. घरातल्या कोणालाही समजेल, अशीच भाषा वापरते.'],
];

export default function AboutPage() {
  return (
    <>
      <section className="intro split" lang="mr"><div className="wrap"><div><h1>मुलांना बदलण्याआधी, त्यांना समजून घेऊया.</h1>
        <p>नमस्कार, मी रुपाली. दोन वर्षांहून अधिक काळ मी सांगली येथून पालकांना मार्गदर्शन करते आहे.</p></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/tutor/rupali-2.jpg" alt="Rupali standing in her office" width={682} height={1024} /></div></section>
      <section className="read" lang="mr"><div className="wrap narrow"><h2>हे काम मी का सुरू केले?</h2>
        <p>अनेक घरांमध्ये रोजच्या ओरडण्यामुळे आणि कटकटीमुळे पालक आणि मुले एकमेकांपासून दूर जातात. हे मी जवळून पाहिले आहे. कायमचा बदल हवा असेल, तर सुरुवात घरातूनच करावी लागते, हे तेव्हा मला जाणवले.</p>
        <p>सुरुवातीला मी एकेका पालकाला भेटून मार्गदर्शन करू लागले. ज्या घरांत आधी आरडाओरडा होता, तेथे प्रेमाने बोलणे सुरू झालेले पाहून मला खूप आनंद झाला. अधिक पालकांपर्यंत पोहोचता यावे, म्हणून मी हा कोर्स तयार केला.</p>
        <p>आज 1000 हून अधिक पालक Rise With Rupali सोबत जोडले गेले आहेत.</p></div></section>
      <section className="think" lang="mr"><div className="wrap"><h2>मी कशी शिकवते?</h2><dl>{ways.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div></section>
      <Talk />
    </>
  );
}
