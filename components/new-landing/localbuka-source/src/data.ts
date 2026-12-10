export type MenuItem = readonly [label: string, href: string];

export type PolicyKey =
  | "terms-of-service"
  | "privacy-policy"
  | "community-guidelines";

export type Feature = {
  title: string;
  image: string;
  text: string;
};

export type Testimonial = {
  name: string;
  image: string;
  text: string;
};

export type Post = {
  slug: string;
  title: string;
  image: string;
  alt: string;
  body: string;
  related?: string[];
};

export const menu: readonly MenuItem[] = [
  ["Home", "/"],
  ["About", "/#about"],
  ["Features", "/#features"],
  ["Testimonials", "/#testimonials"],
  ["Blog", "/blog"],
];

export const policies: Record<PolicyKey, string> = {
  "terms-of-service": "Terms of Service",
  "privacy-policy": "Privacy Policy",
  "community-guidelines": "Community Guidelines",
};

export const features: readonly Feature[] = [
  {
    title: "Easy Discovery",
    image: "discovery",
    text: "Localbuka simplifies the process of finding nearby restaurants and bukas. Whether you’re in a familiar neighborhood or exploring a new city, our app makes it easy to discover dining options, ensuring you never miss out on local culinary gems.",
  },
  {
    title: "Affordability Filter",
    image: "filter",
    text: "Enjoy great meals without breaking the bank. The Localbuka App lets you filter restaurants based on budget, ensuring that you find affordable options that match your financial preferences. Quality dining experiences shouldn’t come with a hefty price tag.",
  },
  {
    title: "Community Engagement",
    image: "community",
    text: "Share your dining adventures with the Localbuka community! Our app features a community space where you can post about your dining experiences, discover recommendations from fellow users, and connect with like-minded food enthusiasts.",
  },
];

export const testimonials: readonly Testimonial[] = [
  {
    name: "Chiamaka, Lagos",
    image: "chiamaka",
    text: "The Localbuka App has been a game-changer for my dining experiences! It led me to this hidden gem with amazing local dishes. The affordability filter is a lifesaver for a student like me.",
  },
  {
    name: "Ahmed M., Abuja",
    image: "ahmed",
    text: "Cleanliness and quality are my top priorities when dining out. Localbuka App not only helped me find the cleanest spots in Abuja but also connected me with a community of foodies sharing their favorite places.",
  },
 
];

export const sample =
  "Lorem ipsum dolor sit amet consectetur. Facilisi praesent adipiscing a convallis vulputate id tristique. Massa semper eu vel diam. Sagittis ornare eu eget non non aliquam sapien.";

const postAltTexts = [
  "Green produce arranged on a light green surface",
  "Pancakes with strawberries and coffee",
  "Mandarins with leaves",
  "Lemon slices in a glass",
  "Layer cake with berries",
  "Crimson apples",
  "Blueberries and a smoothie bowl",
  "Colorful macarons",
  "Citrus dishes on white plates",
] as const;

export const posts: readonly Post[] = postAltTexts.map((alt, index) => ({
  slug: `food-story-${index + 1}`,
  title: "Lorem ipsum dolor sit amet consectetur.",
  image: `food-${index + 1}`,
  alt,
  body: sample,
}));
