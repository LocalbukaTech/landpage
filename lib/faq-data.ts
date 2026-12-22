export interface FAQ {
  question: string;
  answer: string;
}

export interface FAQCategory {
  category: string;
  faqs: FAQ[];
}

export const faqCategories: FAQCategory[] = [
  {
    category: 'General Questions',
    faqs: [
      {
        question: 'What is LocalBuka?',
        answer:
          'LocalBuka is a platform that helps users discover nearby restaurants and bukas, plan meals, and engage with a vibrant foodie community.',
      },
      {
        question: 'How do I sign up for LocalBuka?',
        answer:
          'Select "Sign up" and register with your email address or your Google account. You can browse restaurants, videos and articles without an account.',
      },
      {
        question: 'Is LocalBuka free to use?',
        answer:
          'Yes, LocalBuka is free to use to discover restaurants and engage with the community.',
      },
    ],
  },
  {
    category: 'Account and Profile',
    faqs: [
      {
        question: 'How do I reset my password?',
        answer:
          'Click on "Forgot Password" on the login page and follow the instructions to reset your password.',
      },
      {
        question: 'Can I update my profile information?',
        answer:
          'Yes, go to "My Profile" in the app or website, and you can edit your name, profile picture, and preferences.',
      },
      {
        question: 'How do I delete my LocalBuka account?',
        answer:
          'If you wish to delete your account, go to the "Profile" section, select the "3 bar icon on the top right corner of your screen," and click "Delete Account."',
      },
    ],
  },
  {
    category: 'Using the Platform',
    faqs: [
      {
        question: 'How do I search for restaurants or bukas?',
        answer:
          'Use the search bar to type the name, location, or cuisine. You can also filter by ratings, price, or distance.',
      },
      {
        question: 'Can I save my favorite restaurants?',
        answer:
          'Yes, click the "Save to Favorites" button on a restaurant\'s page to add it to your saved list.',
      },
    ],
  },
  {
    category: 'Community Features',
    faqs: [
      {
        question: 'Can I post reviews or share my dining experiences?',
        answer:
          'Yes, you can write posts about your experiences, upload photos, and tag the restaurant to share with the community.',
      },
    ],
  },
  {
    category: 'Technical Issues',
    faqs: [
      {
        question: 'Why am I not receiving my links for email verification?',
        answer:
          'Ensure that your email address is correct and check your spam folder. If the issue persists, click "Resend OTP."',
      },
      {
        question: 'The app is not loading properly. What should I do?',
        answer:
          'Try restarting the app, clearing your cache, or updating to the latest version. Contact support if the problem continues.',
      },
      {
        question: 'Can I use LocalBuka offline?',
        answer:
          'Some features, like viewing saved favorites, are accessible offline. However, searching for restaurants and watching videos require an internet connection.',
      },
    ],
  },
  {
    category: 'Privacy and Security',
    faqs: [
      {
        question: 'How does LocalBuka protect my personal information?',
        answer:
          'We use encryption and follow industry best practices to secure your data. Visit our Privacy Policy for more details.',
      },
      {
        question: 'Can I control what data LocalBuka collects?',
        answer:
          'Yes. You can turn off location access in your browser or device settings, choose "Essential Cookies Only" on the cookie notice, and delete your account at any time. Email support@localbuka.com if you would like a copy of your data or want it removed.',
      },
      {
        question: 'How do I report inappropriate content or behavior?',
        answer:
          'Use the "Report" option for the offending content or contact support directly.',
      },
    ],
  },
  {
    category: 'Advertising and Cookies',
    faqs: [
      {
        question: 'Does LocalBuka show ads?',
        answer:
          'LocalBuka is free to use, and some pages may show ads served by Google AdSense. Ads from Google are labelled "Advertisement" so you can tell them apart from restaurant listings, reviews and articles.',
      },
      {
        question: 'How are cookies used for advertising?',
        answer:
          'Google and its partners use cookies to show ads based on your visits to LocalBuka and other websites. Section 2.8 of our Privacy Policy explains this in full.',
      },
      {
        question: 'How do I turn off personalised ads?',
        answer:
          'Choose "Essential Cookies Only" on our cookie notice, or switch off personalised ads for your Google account at adssettings.google.com. You will still see ads, but they will not be based on your activity.',
      },
    ],
  },
  {
    category: 'Contact and Support',
    faqs: [
      {
        question: 'How do I contact LocalBuka?',
        answer:
          'Send a message through the form on our Contact page or email support@localbuka.com. Include the email address on your account if your question is about your account.',
      },
      {
        question: 'How do I add or correct a restaurant listing?',
        answer:
          'Restaurant owners can sign in and choose "List Restaurant" to add their buka or restaurant. To correct an existing listing, contact us with the restaurant name, its address and what needs to change.',
      },
    ],
  },
];

// Flattened FAQs for simpler use cases (like the landing page)
export const allFaqs: FAQ[] = faqCategories.flatMap(
  (category) => category.faqs
);
