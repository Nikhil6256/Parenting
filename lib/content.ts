// All site copy lives here, separate from the layout. Rupali's own words and the articles are in Marathi; the rest is in English.

export const site = {
  email: 'rupsdabade@gmail.com',
  phone: '98221 76300',
  tel: '+919822176300',
  instagram: 'https://www.instagram.com/rupalidabade999/',
};

export const situations = [
  {
    id: 'hatta', tab: 'दुकानात हट्ट करतो',
    usual: 'गप्प बस! नाहीतर तुला इथेच सोडून जाईन.',
    better: 'तुला ते खेळणे खूप आवडले, हे मला समजते. पण आज आपण ते घेणार नाही. घरी गेल्यावर तुझ्या यादीत लिहून ठेवू.',
    why: 'आपली भावना कोणीतरी समजून घेतली, की मूल लवकर शांत होते. नकार मात्र बदलू नका.',
  },
  {
    id: 'mobile', tab: 'मोबाईल सोडत नाही',
    usual: 'दे तो मोबाईल! किती वेळ झाला बघतोयस!',
    better: 'अजून पाच मिनिटे बघ. मग मोबाईल ठेवू आणि सगळे मिळून जेवू.',
    why: 'आधी सांगितले, की मुलाच्या मनाची तयारी होते. अचानक मोबाईल हिसकावला, की भांडण वाढते.',
  },
  {
    id: 'abhyas', tab: 'अभ्यासाला बसत नाही',
    usual: 'शेजारचा रोहन बघ, किती अभ्यास करतो!',
    better: 'आज कोणता विषय अवघड वाटतोय? पहिली दहा मिनिटे आपण एकत्र बसू.',
    why: 'तुलना केली, की मुलाला कमीपणा वाटतो. सोबत मिळाली, की सुरुवात करणे सोपे जाते.',
  },
  {
    id: 'bhandan', tab: 'भावंडे भांडतात',
    usual: 'तू मोठा आहेस ना? मग तूच सोडून दे.',
    better: 'तुम्हा दोघांनाही राग आला आहे. आधी एक जण बोलेल, मग दुसरा. मी दोघांचेही ऐकणार आहे.',
    why: 'कोणाचीही बाजू न घेता ऐकले, की मुले स्वतःच मार्ग काढायला शिकतात.',
  },
];

/** The names match the chapter names in the course (without "Module 1:"). */
export const modules = [
  { title: 'Introduction', short: 'The basics of parenting, over the first three days.', count: 15 },
  { title: 'Calm Mother Blueprint', short: 'Feel less irritated and take care of yourself.', count: 6 },
  { title: 'Connected Parenting Blueprint', short: 'Build a bond where children share what is on their mind.', count: 6 },
  { title: 'Happy Learning Blueprint', short: 'Help children enjoy studying, without running after them.', count: 6 },
  { title: 'Smart Screen Blueprint', short: 'Reduce screen time without fights.', count: 10 },
  { title: 'Confident Child Blueprint', short: 'Help your child speak up and try things without fear.', count: 6 },
  { title: '21 Bonus Challenges', short: 'One small action every day that you can do right away.', count: 22 },
  { title: 'Easy Stress Management', short: 'Simple ways for parents to feel less stressed.', count: 15 },
];

// Pictures are cached for a year, so a changed picture needs a new file name.
export const chapterImage = (i: number) => `/images/chapters/chapter-${i + 1}.jpg`;

export const learn = [
  'How to stay calm even when you are angry',
  'How to talk so that children listen',
  'How to set rules with love, and keep them',
  'What children think and feel at each age',
  'How to have fewer fights over the phone',
  'How to build your child’s confidence',
];

// What parents wrote, word for word.
export const reviews = [
  { text: 'आम्ही मुलांच्या शिस्तीबाबत खूप चिंतेत होतो. पण रुपाली मॅडमच्या मार्गदर्शनानंतर मुलांशी सकारात्मक संवाद कसा साधावा हे समजले. घरातील वातावरण आता खूप प्रसन्न राहते.', name: 'सागर व प्रियांका देशपांडे', place: 'पुणे' },
  { text: 'मुलांच्या भावना समजून घेणे आणि त्यांना योग्य दिशा देणे मला रुपाली मॅडमच्या कोर्समुळे शक्य झाले. माझ्या मुलाचा आत्मविश्वास खूप वाढला आहे.', name: 'सुप्रिया कुलकर्णी', place: 'कोल्हापूर' },
  { text: 'रुपाली मॅडमची शिकवण्याची पद्धत अतिशय सोपी, व्यावहारिक आणि मनाला भिडणारी आहे. महाराष्ट्रातील प्रत्येक पालकाने हा कोर्स नक्की केला पाहिजे.', name: 'महेश व प्राजक्ता जोशी', place: 'नाशिक' },
];

export const faqs = [
  ['What language is the course in?', 'All the videos are in simple Marathi.'],
  ['What age of children is this course for?', 'It is for parents of children aged 1 to 18. There is guidance for every stage: toddlers (1 to 3 years), school children (4 to 12 years) and teenagers (13 to 18 years).'],
  ['Do I need to know anything before I start?', 'No. The course starts from the very beginning. It is easy to follow whether you are a new parent or an experienced one.'],
  ['How long can I watch the course?', 'For life. Watch it at your own time, as many times as you like.'],
  ['How do I pay? Is it safe?', 'Yes, it is safe. You can pay by UPI, Google Pay, PhonePe or card. Payments are handled securely by Razorpay.'],
  ['Can I get a refund?', 'No. This is an online course, so there are no refunds once it has started. If you have any doubts, please ask us before you buy.'],
  ['Who do I contact if I have a problem?', 'Contact us directly. Call 98221 76300 or email rupsdabade@gmail.com.'],
];

export type Block = [string | null, string];
export interface Post { slug: string; img: string; alt: string; date: string; topic: string; title: string; intro: string; body: Block[] }
export const posts: Post[] = [
  { slug: 'calm-during-meltdown', img: '/images/site/aai-bal.jpg', alt: 'A mother laughing and holding up her baby in a garden', date: '1 August 2026', topic: 'Anger and tantrums',
    title: 'मूल खूप चिडले असताना स्वतः शांत कसे राहावे?',
    intro: 'मूल रडत, ओरडत असताना शांत राहणे अवघड जाते. अशा वेळी उपयोगी पडणारे पाच सोपे उपाय.',
    body: [
      [null, 'मूल खूप चिडते, तेव्हा त्याला स्वतःच्या भावना सांभाळता येत नाहीत. अशा वेळी आपल्यालाही राग येतो आणि हे लगेच थांबावे असे वाटते. पण आपण शांत राहिलो, तर हाच प्रसंग मुलाशी नाते घट्ट करण्याची संधी ठरतो.'],
      ['1. थांबा आणि खोल श्वास घ्या', 'काहीही बोलण्याआधी तीन वेळा सावकाश, खोल श्वास घ्या. तुम्ही शांत दिसलात, की मुलालाही सुरक्षित वाटते.'],
      ['2. आवाज खाली आणा', 'हळू आवाजात बोला. खाली बसा, म्हणजे मुलाच्या डोळ्यांत पाहून बोलता येईल. मूल ओरडत असेल, तरी तुम्ही ओरडू नका.'],
      ['3. भावना समजून घ्या', '“तुला राग आला आहे, हे मला दिसते आहे. मी तुझ्याजवळच आहे,” असे म्हणा. भावना समजून घेणे म्हणजे चुकीच्या वागण्याला होकार देणे नव्हे.'],
      ['4. मूल सुरक्षित आहे ना, ते पाहा', 'लागेल अशी वस्तू जवळ असेल, तर ती बाजूला करा. मुलाला जवळ घेतलेले नको असेल, तर जबरदस्ती करू नका. फक्त शेजारी बसून राहा.'],
      ['5. आधी जवळ घ्या, मग समजवा', 'मूल पूर्ण शांत होईपर्यंत थांबा. त्यानंतरच काय झाले, यावर बोला. रागात असताना सांगितलेले मुलापर्यंत पोहोचत नाही.'],
    ] },
  { slug: 'screen-time-rethink', img: '/images/site/baba-mulga.jpg', alt: 'A father sitting and watching with his son', date: '28 July 2026', topic: 'Screen time',
    title: 'मूल किती वेळ पाहते, यापेक्षा काय पाहते हे महत्त्वाचे',
    intro: 'फक्त घड्याळ लावून उपयोग नाही. मूल काय पाहते आणि कोणासोबत पाहते, याकडेही लक्ष द्या.',
    body: [
      [null, 'मूल मोबाईल किंवा टीव्ही पाहते, म्हणून अनेक पालकांना अपराधी वाटते. पण केवळ वेळ मोजण्यापेक्षा मूल काय पाहते आणि त्यातून काय शिकते, याकडे लक्ष दिले, तर घरात चांगला समतोल साधता येतो.'],
      ['चांगले कार्यक्रम निवडा', 'ज्यातून काही शिकता येईल, असे शांत गतीचे कार्यक्रम निवडा. खूप वेगवान आणि गोंगाट असलेले व्हिडिओ टाळा.'],
      ['सोबत बसून पाहा', 'जमेल तेव्हा मुलासोबत बसा. “त्या मुलीला आता कसे वाटत असेल?”, “तू असतास तर काय केले असतेस?” असे प्रश्न विचारा.'],
      ['काही वेळ मोबाईलशिवाय ठेवा', 'जेवताना कोणीही मोबाईल पाहणार नाही, असा नियम सगळ्यांसाठी करा. झोपण्याच्या एक तास आधी मोबाईल आणि टीव्ही बंद करा. त्यामुळे झोप चांगली लागते.'],
    ] },
  { slug: 'discipline-indian-parents', img: '/images/site/kutumb.jpg', alt: 'Mother, father and child sitting together on a sofa', date: '20 July 2026', topic: 'Discipline',
    title: 'शिस्त म्हणजे शिक्षा नव्हे',
    intro: 'शिस्त लावणे म्हणजे धाक दाखवणे नाही, तर शिकवणे. हा एक बदल घरातली रोजची भांडणे कमी करतो.',
    body: [
      [null, 'आपल्याकडे शिस्त म्हटले, की धाक आणि सांगितलेले निमूटपणे ऐकणे असेच अनेकदा डोळ्यांसमोर येते. पण शिस्तीचा खरा अर्थ आहे शिकवणे.'],
      ['1. शिक्षा करण्याऐवजी मार्ग दाखवा', 'शिक्षेमुळे मुलाच्या मनात राग साठतो किंवा ते गोष्टी लपवू लागते. काय चुकले आणि पुढच्या वेळी काय करता येईल, हे शांतपणे सांगितले, तर मूल स्वतः विचार करायला शिकते.'],
      ['2. नियम स्पष्ट ठेवा', 'नियम मोजके आणि समजतील असे असावेत. आज एक आणि उद्या दुसरे, असे करू नका. नियम पाळायला लावताना आवाज चढवण्याची गरज नसते.'],
      ['3. आधी स्वतः तसे वागा', 'मुले आपण काय सांगतो यापेक्षा आपण कसे वागतो, ते पाहून शिकतात. आपण राग कसा आवरतो आणि चूक झाल्यावर माफी कशी मागतो, हे ती रोज पाहत असतात.'],
    ] },
];

export const privacy: Block[] = [
  [null, 'Keeping your information safe is our responsibility. This page explains what information we collect and how we use it.'],
  ['1. What information do we collect?', 'Only what you give us yourself: your name, your email address, the questions and comments you write, and the details needed for payment. Razorpay handles the payment details securely.'],
  ['2. What do we use it for?', 'Only to let you watch the course, pay safely and receive important messages. Your name is shown next to the comments you write under a video. Other parents who have the course can see them.'],
  ['3. How is it kept safe?', 'We take proper care to protect your information. We never store your card or bank details.'],
  ['4. Questions?', 'Email us at rupsdabade@gmail.com.'],
];

export const terms: Block[] = [
  [null, 'Welcome to Rise With Rupali. By using this website or buying a course, you agree to the terms below.'],
  ['1. Your access to the course', 'Once you buy a course, you can watch it for life. The course is for your personal use only.'],
  ['2. Refunds', 'This is an online course, so there are no refunds once you have been given access. If you have a technical problem opening the course, tell us at rupsdabade@gmail.com.'],
  ['3. Ownership', 'All videos and material in the course belong to Rise With Rupali. Sharing, selling or copying them is against the law.'],
  ['4. Questions?', 'Email us at rupsdabade@gmail.com.'],
];
