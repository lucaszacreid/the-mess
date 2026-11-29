// The four sides of THE MESS. Each gets its own page at /<slug>/.
// Copy here is only what's confirmed; the details still needed (classes, prices,
// timetables, booking) are listed in SEO_TODO.md. Keep wellness wording within
// docs/seo/06-compliance.md: relaxation, never treatment.

export interface Offering {
  slug: 'coffee' | 'interiors' | 'pilates' | 'wellness';
  name: string;        // page heading and nav label
  tag: string;         // label in the hero tagline
  sub: string;         // line under the heading
  copy: string;
  note?: string;       // small print (wellness disclaimer)
  title: string;       // <title>
  description: string; // meta description
  schemaType?: string; // schema.org type for the department (coffee is the business itself)
  schemaDesc: string;
  // Filled in as details are confirmed; each block only shows on the page once it has content.
  about?: string[];                 // extra paragraphs
  itemsTitle?: string;              // e.g. 'Classes', 'Sessions', 'Services'
  items?: OfferingItem[];
  timetable?: { day: string; time: string; name: string; length?: string }[];
  booking?: { url: string; label: string };
  faqs?: { q: string; a: string }[];
  cta?: { href: string; label: string }; // link under the intro
}

export interface OfferingItem {
  name: string;
  desc?: string;
  duration?: string; // e.g. '50 min'
  price?: number | string; // number = GBP; string for 'Enquire', 'From £x'
}

export const offerings: Offering[] = [
  {
    slug: 'coffee',
    name: 'Coffee',
    tag: 'Coffee',
    sub: 'Speciality coffee & artisan pastries',
    copy: 'Speciality coffee, served alongside artisan pastries.',
    title: 'Speciality Coffee & Pastries, Glasgow West End | THE MESS',
    description:
      "Speciality coffee served alongside artisan pastries at THE MESS, 37 Otago Street in Glasgow's West End. See the full drinks menu. Open daily 8am–6pm.",
    schemaDesc: 'Speciality coffee served alongside artisan pastries.',
    about: ['Oat, almond and soy milk, and skinny milk, are available with any drink.'],
    faqs: [
      { q: 'Do you have milk alternatives?', a: 'Yes: oat, almond and soy milk, and skinny milk.' },
      { q: 'Is there Wi-Fi?', a: 'Yes, Wi-Fi is available across the café.' },
      { q: 'Are dogs welcome?', a: 'Yes, dogs are welcome.' },
      { q: 'Do you take cash?', a: 'We accept card and cash.' },
      { q: 'Can I hire the café?', a: 'Yes, the café is available to hire in the evenings, along with the Mess Room and the Wellness Room. Send an enquiry from our Private Hire page.' },
    ],
    cta: { href: '/mess-room/?space=cafe-evening#enquire', label: 'Hire the café in the evening' },
  },
  {
    slug: 'interiors',
    name: 'Interiors',
    tag: 'Interiors',
    sub: 'One-off homeware & Taschen books',
    copy: 'One-off homeware pieces sourced from around the world, including a collection of Taschen books to choose from and buy. Interior design services available.',
    title: 'Interiors, Homeware & Taschen Books, Glasgow West End | THE MESS',
    description:
      'One-off homeware pieces sourced from around the world and a collection of Taschen books, in store at THE MESS, 37 Otago Street, Glasgow. Interior design services too.',
    schemaType: 'HomeGoodsStore',
    schemaDesc: 'One-off homeware pieces sourced from around the world, a collection of Taschen books, and interior design services. In store only.',
    about: [
      'Every piece is one of a kind, so what you see in store is what there is. Come in, take your time, and browse the Taschen collection over a coffee.',
    ],
    faqs: [
      { q: 'Can I buy online?', a: "No, there's no online shop. Everything is sold in person, in store at 37 Otago Street." },
      { q: 'Do you sell books?', a: 'Yes, we have a collection of Taschen books to choose from and buy in store.' },
      { q: 'Do you take cash?', a: 'We accept card and cash.' },
    ],
  },
  {
    slug: 'pilates',
    name: 'Pilates',
    tag: 'Pilates',
    sub: 'Reformer classes',
    copy: 'Reformer Pilates classes, guided with care.',
    title: 'Reformer Pilates, Glasgow West End | THE MESS',
    description:
      "Reformer Pilates classes, guided with care, at THE MESS on Otago Street in Glasgow's West End, a short walk from Kelvinbridge Subway.",
    schemaType: 'HealthClub',
    schemaDesc: 'Reformer Pilates classes.',
  },
  {
    slug: 'wellness',
    name: 'Wellness',
    tag: 'Wellbeing',
    sub: 'Time to relax, including Reiki',
    copy: 'Calm, quiet sessions to relax and unwind, including Reiki.',
    note: 'Our wellbeing sessions are for relaxation and are not a substitute for medical advice or treatment.',
    title: 'Wellbeing & Reiki, Glasgow West End | THE MESS',
    description:
      "Calm, quiet sessions to relax and unwind, including Reiki, at THE MESS, 37 Otago Street in Glasgow's West End.",
    schemaType: 'HealthAndBeautyBusiness',
    schemaDesc: 'Relaxation and wellbeing sessions, including Reiki, in the Wellness Room.',
    about: [
      'Reiki sessions take place in our Wellness Room with our resident Reiki practitioner.',
      'The Wellness Room is also available to hire.',
    ],
    cta: { href: '/mess-room/?space=wellness-room#enquire', label: 'Hire the Wellness Room' },
  },
];
