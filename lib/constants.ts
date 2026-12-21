import { TeamMember } from './types';
import type { IconType } from 'react-icons';
import {
  RiLinkedinFill,
  RiInstagramFill,
  RiTwitterXFill,
  RiTiktokFill,
  RiFacebookFill,
  RiYoutubeFill,
} from 'react-icons/ri';

// Navigation links configuration
export const NAV_LINKS = [
  { href: '/about-us', label: 'About Us' },
  { href: '/contact', label: 'Contact Us' },
  { href: '/blog', label: 'Blog' },
] as const;

// Sentinel value for restaurants without photos – used to trigger the icon placeholder in UI
export const RESTAURANT_PLACEHOLDER_IMG = '__no_photo__';

// Feature cards data
export const FEATURES = [
  {
    image: '/images/FindResturantsNearYou.png',
    title: 'Find Restaurants Near You',
  },
  {
    image: '/images/ShareYourFodReel.png',
    title: 'Share Your Food Reels',
  },
  {
    image: '/images/ChatWithBukaGenieAi.png',
    title: 'Chat with Buka Genie AI',
  },
  {
    image: '/images/FollowTopFoodCrerators.png',
    title: 'Follow Top Food Creators',
  },
] as const;

// Team members data
export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Obinna Nwachukwu',
    role: 'CEO',
    department: 'Operations',
    link: 'https://www.linkedin.com',
    image: '/images/1.png',
    details:
      'Obinna leads LocalBuka with a vision to revolutionize how people discover and experience local food culture.',
  },
  {
    name: 'Aisha Mohammed',
    role: 'CTO',
    department: 'Operations',
    link: 'https://www.linkedin.com',
    image: '/images/2.png',
    details:
      'Aisha oversees all technology and engineering efforts, ensuring LocalBuka delivers cutting-edge solutions.',
  },
  {
    name: 'Tunde Olaniyan',
    role: 'Senior Full-Stack Dev',
    department: 'Engineering',
    link: 'https://www.linkedin.com',
    image: '/images/3.png',
    details:
      'Tunde builds robust and scalable features across the entire LocalBuka platform.',
  },
  {
    name: 'Zainab Aliyu',
    role: 'Data Scientist',
    department: 'Engineering',
    link: 'https://www.linkedin.com',
    image: '/images/4.png',
    details:
      'Zainab analyzes user behavior and leverages data to personalize the LocalBuka experience.',
  },
  {
    name: 'Chinedu Okoro',
    role: 'Product Designer',
    department: 'Product',
    link: 'https://www.linkedin.com',
    image: '/images/5.png',
    details:
      'Chinedu designs beautiful, intuitive interfaces that delight LocalBuka users.',
  },
  {
    name: 'Kelechi Amadi',
    role: 'Product Manager',
    department: 'Product',
    link: 'https://www.linkedin.com',
    image: '/images/6.png',
    details:
      'Kelechi guides product strategy and ensures we build features that users love.',
  },
  {
    name: 'Fatima Balarabe',
    role: 'HR Specialist',
    department: 'Human Resource',
    link: 'https://www.linkedin.com',
    image: '/images/7.png',
    details:
      'Fatima nurtures our team culture and ensures LocalBuka attracts and retains top talent.',
  },
  {
    name: 'Kunle Adebayo',
    role: 'Financial Analyst',
    department: 'Brand & Finance',
    link: 'https://www.linkedin.com',
    image: '/images/8.png',
    details:
      'Kunle manages financial planning and ensures sustainable growth for LocalBuka.',
  },
  {
    name: 'Yinka Babatunde',
    role: 'Brand & Communications',
    department: 'Brand & Finance',
    link: 'https://www.linkedin.com',
    image: '/images/9.png',
    details:
      'Yinka crafts the LocalBuka brand story and connects with our growing community.',
  },
  {
    name: 'Ngozi Eze',
    role: 'Content Marketer',
    department: 'Brand & Finance',
    link: 'https://www.linkedin.com',
    image: '/images/10.png',
    details:
      'Ngozi creates compelling content that showcases the best of local food culture.',
  },
] as const;

// Testimonials data
export const TESTIMONIALS = [
  {
    title: 'Found exactly what I needed',
    text: 'The LocalBuka App has been a game-changer for my dining experiences! It led me to this hidden gem with amazing local dishes. The affordability filter is a lifesaver for a student like me.',
    author: 'Bolaji',
    location: 'Lagos',
    avatar: '/images/bolaji.webp',
  },
  {
    title: 'LocalBuka Empowered my decisions',
    text: 'When I’m unsure of what to eat, LocalBuka lets me see meals shared by other users and find good places, so I can make a decision.',
    author: 'Yemisi',
    location: 'Ikeja',
    avatar: '/images/yemisi.webp',
  },
  {
    title: 'Clean spots and foodies were a no-miss!',
    text: 'Cleanliness and quality are my top priorities when dining out. LocalBuka App not only helped me find the cleanest spots in Abuja but also connected me with a community of foodies sharing their favorite places.',
    author: 'Bankole',
    location: 'Abuja',
    avatar: '/images/bankole.webp',
  },
  {
    title: 'Established a community',
    text: 'I’ve been able to create a community where i don’t only socialize with my members but make money doing what i always loved, sharing food ideas.',
    author: 'Folakemi',
    location: 'Yaba',
    avatar: '/images/folakemi.webp',
  },
] as const;

// FAQ data
export const FAQS = [
  {
    question: 'What is LocalBuka?',
    answer:
      'LocalBuka is a platform that helps users discover nearby restaurants and bukas, plan meals, and engage with a vibrant foodie community.',
  },
  {
    question: 'How do I sign up for LocalBuka?',
    answer:
      'You can sign up using your email address or gmail accounts on our app',
  },
  {
    question: 'Is LocalBuka free to use?',
    answer:
      'Yes, LocalBuka is free to use to discover restaurants and engage with the community Account and Profile',
  },
  {
    question: 'How does LocalBuka protect my personal Information?',
    answer:
      'We use encryption and follow industry best practices to secure your data. Visit our Privacy Policy for more details.',
  },
  {
    question: 'Can I control what data LocalBuka collects?',
    answer: `Yes, you can manage your data preferences in your account's “Privacy Settings” section.`,
  },
] as const;

// Footer links
export const FOOTER_LINKS = {
  how: [{ href: '#app', label: 'Get the App' }],
  company: [{ href: '#', label: 'About' }],
} as const;

// Social media links
type SocialLink = { href: string; label: string; Icon: IconType };

export const SOCIAL_LINKS: ReadonlyArray<SocialLink> = [
  {
    href: 'https://www.linkedin.com/company/localbuka/',
    label: 'LinkedIn',
    Icon: RiLinkedinFill,
  },
  {
    href: 'https://www.instagram.com/localbuka_app',
    label: 'Instagram',
    Icon: RiInstagramFill,
  },
  {
    href: 'https://www.tiktok.com/@localbuka_app',
    label: 'Tiktok',
    Icon: RiTiktokFill,
  },
  { href: 'https://x.com/LocalBuka_app', label: 'Twitter/X', Icon: RiTwitterXFill },
  { href: 'https://web.facebook.com/people/Local-Buka/61569877310017/', label: 'Facebook', Icon: RiFacebookFill },
  { href: 'https://www.youtube.com/@LocalBuka__App', label: 'YouTube', Icon: RiYoutubeFill },
];

// Multilingual Hero Content for Buka Discovery Page
export interface BukaHeroLanguage {
  language: string;
  headline: string;
  body: string;
}

export const BUKA_HERO_LANGUAGES: BukaHeroLanguage[] = [
  {
    language: 'English',
    headline: 'What Are You Craving?!',
    body: 'From local favorites to top-rated spots, your next meal is right here.',
  },
  {
    language: 'Pidgin',
    headline: 'Wetin You Wan Chop Today?!',
    body: 'From correct local food wey people love to places wey people dey hype, your next chow dey here.',
  },
  {
    language: 'French',
    headline: "Qu'est-ce que tu veux manger aujourd'hui ?",
    body: 'Des favoris locaux aux endroits les mieux notés, votre prochain repas est juste ici.',
  },
  {
    language: 'Spanish',
    headline: '¿Qué quieres comer hoy?',
    body: 'Desde los favoritos locales hasta los mejores lugares, tu próxima comida está aquí.',
  },
  {
    language: 'Portuguese',
    headline: 'O que você quer comer hoje?',
    body: 'Dos favoritos locales aos melhores restaurantes, sua próxima refeição está aqui.',
  },
  {
    language: 'German',
    headline: 'Was möchtest du heute essen?',
    body: 'Von lokalen Favoriten bis hin zu Top-bewerteten Orten – deine nächste Mahlzeit ist genau hier.',
  },
  {
    language: 'Yoruba',
    headline: 'Kí Ni O Fẹ́ Jẹ Lónìí?',
    body: 'Láti àwọn ibi tí o fẹ́ràn jùlọ ní àdúgbò rẹ dé àwọn tí a fi ẹ̀tọ́ ṣàyẹ̀wò jùlọ, oúnjẹ rẹ tí ń bọ̀ ti wà níbí.',
  },
  {
    language: 'Igbo',
    headline: 'Kịnị Na-Agụ Gị Agụụ?!',
    body: 'Site n’ebe nri kacha mma gburugburu gị ruo ebe ndị mmadụ na-aja mma, nri gị dị njikere ebe a.',
  },
  {
    language: 'Hausa',
    headline: 'Me kake/kike so ka/ki ci yau?',
    body: 'Daga wuraren da ka fi so a yankinka zuwa wuraren da aka fi ƙima, abincinka na gaba yana nan.',
  },
];

