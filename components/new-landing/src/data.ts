export const menu = [['Home','/'],['About','/#about'],['Features','/#features'],['Testimonials','/#testimonials'],['Blog','/blog'],['Our Team','/team']] as const;
export const policies = {
  'terms-of-service': {
    name: 'Terms of Service',
    href: '/privacy#terms-of-service',
  },
  'privacy-policy': {
    name: 'Privacy Policy',
    href: '/privacy#website-app-privacy',
  },
  'community-guidelines': {
    name: 'Community Guidelines',
    href: '/privacy#prohibited-content',
  },
} as const;
export const features = [
 {title:'Easy Discovery',image:'discovery',text:'Localbuka simplifies the process of finding nearby restaurants and bukas. Whether you’re in a familiar neighborhood or exploring a new city, our app makes it easy to discover dining options, ensuring you never miss out on local culinary gems.'},
 {title:'Affordability Filter',image:'filter',text:'Enjoy great meals without breaking the bank. The Localbuka App lets you filter restaurants based on budget, ensuring that you find affordable options that match your financial preferences. Quality dining experiences shouldn’t come with a hefty price tag.'},
 {title:'Community Engagement',image:'community',text:'Share your dining adventures with the Localbuka community! Our app features a community space where you can post about your dining experiences, discover recommendations from fellow users, and connect with like-minded food enthusiasts.'}
];
export const testimonials = [
 {name:'Chiamaka, Lagos',image:'chiamaka',text:'The Localbuka App has been a game-changer for my dining experiences! It led me to this hidden gem with amazing local dishes. The affordability filter is a lifesaver for a student like me.'},
 {name:'Ahmed M., Abuja',image:'ahmed',text:'Cleanliness and quality are my top priorities when dining out. Localbuka App not only helped me find the cleanest spots in Abuja but also connected me with a community of foodies sharing their favorite places.'}
];
export const sample = 'Lorem ipsum dolor sit amet consectetur. Facilisi praesent adipiscing a convallis vulputate id tristique. Massa semper eu vel diam. Sagittis ornare eu eget non non aliquam sapien.';
export type Post = {slug:string;title:string;image:string;alt:string;body:string;related?:string[]};
export const posts:Post[]=['Green produce arranged on a light green surface','Pancakes with strawberries and coffee','Mandarins with leaves','Lemon slices in a glass','Layer cake with berries','Crimson apples','Blueberries and a smoothie bowl','Colorful macarons','Citrus dishes on white plates'].map((alt,i)=>({slug:`food-story-${i+1}`,title:'Lorem ipsum dolor sit amet consectetur.',image:`food-${i+1}`,alt,body:sample}));
