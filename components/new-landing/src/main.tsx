"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  Menu,
  X,
  Utensils,
  Navigation,
  Wallet,
  Users,
  ArrowLeft,
  Search,
  Eye,
  EyeOff,
  LogOut,
  Quote,
  LockKeyhole,
} from "lucide-react";
import {
  menu,
  policies,
  features,
  testimonials,
  posts,
  sample,
  type Post,
} from "./data";
import "./style.css";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTiktok } from "react-icons/fa6";

const asset = (name: string) =>
  name.startsWith("data:image/") ? name : `/assets/${name}.webp`;

const path =
  typeof window === "undefined"
    ? "/"
    : decodeURI(window.location.pathname).replace(/\/$/, "") || "/";

const Logo = () => (
  <a className="brand" href="/" aria-label="LocalBuka home">
    <img src={asset("logo")} alt="LocalBuka" />
  </a>
);

const Img = ({
  name,
  alt,
  className = "",
  eager = false,
}: {
  name: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) => (
  <img
    className={className}
    src={asset(name)}
    alt={alt}
    loading={eager ? "eager" : "lazy"}
  />
);

function Header() {
  const [open, set] = useState(false);
  return (
    <header className="wrap header">
      <Logo />
      <button
        className="toggle"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-controls="nav"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav
        id="nav"
        className={open ? "open" : ""}
        aria-label="Main navigation"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            set(false);
            document.querySelector<HTMLButtonElement>(".toggle")?.focus();
          }
        }}
      >
        {menu.map(([name, url]) => (
          <a onClick={() => set(false)} key={name} href={url}>
            {name}
          </a>
        ))}
        {path === "/team" && (
          <a href="/team" aria-current="page">
            Our Team
          </a>
        )}
        <a className="button" onClick={() => set(false)} href="/#download">
          Get the App
        </a>
      </nav>
    </header>
  );
}

function StoreButtons({ cta = false, type = "download" }: { cta?: boolean; type?: "download" | "foot" }) {
  const imagePath = type === "foot" ? "/assets/download1.png" : "/assets/download1.png";
  
  return (
    <div className="stores">
      <a href={cta ? "#download-status" : "/#download"}>
        <img 
          src={imagePath} 
          alt="Get on App Store and Play Store" 
          className="store-badges-img" 
        />
      </a>
    </div>
  );
}

function Footer() {
  const [notice, set] = useState(false);
  return (
    <footer className="wrap footer">
      <div className="footer-grid">
        <div>
          <Logo />
          <nav aria-label="Explore">
            {menu.map(([n, u]) => (
              <a key={u} href={u}>
                {n}
              </a>
            ))}
            <a href="/team">Our Team</a>
          </nav>
        </div>
        <div className="footer-legal">
          <h3>Legal</h3>
          <nav aria-label="Legal">
            {Object.entries(policies).map(([key, name]) => (
              <a
                key={key}
                href={
                  key === "privacy-policy"
                    ? "/privacy#website-app-privacy"
                    : "/privacy#terms-of-service"
                }
              >
                {name}
              </a>
            ))}
          </nav>
        </div>
        <div>
          <h3>Contact Us</h3>
          <p className="muted">
          Email: info@localbuka.com
            <br />
           Phone: +1 (123) 456-7890 
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            set(true);
          }}
        >
          <h3>Subscribe to our Newsletter</h3>
          <label className="sr" htmlFor="newsletter">
            Email
          </label>
          <input
            id="newsletter"
            type="email"
            placeholder="Email address"
            required
          />
          <button className="button">Subscribe</button>
          {notice && (
            <p role="status">
              Newsletter signup isn’t connected in this preview.
            </p>
          )}
        </form>
      </div>
      <StoreButtons type="foot" />
      <nav className="social-media-icons" aria-label="Social media">
        <a href="https://www.facebook.com/LocalBuka" target="_blank" rel="noopener noreferrer" aria-label="LocalBuka on Facebook">
          <FaFacebookF />
        </a>
        <a href="https://www.instagram.com/LocalBuka" target="_blank" rel="noopener noreferrer" aria-label="LocalBuka on Instagram">
          <FaInstagram />
        </a>
        <a href="https://www.linkedin.com/company/localbuka" target="_blank" rel="noopener noreferrer" aria-label="LocalBuka on LinkedIn">
          <FaLinkedinIn />
        </a>
        <a href="https://www.tiktok.com/@localbuka" target="_blank" rel="noopener noreferrer" aria-label="LocalBuka on TikTok">
          <FaTiktok />
        </a>
      </nav>
      <small>© LocalBuka</small>
    </footer>
  );
}

function Badge() {
  return (
    <span className="badge">
      <Utensils size={14} /> Explore &amp; Connect
    </span>
  );
}

function Home() {
  return (
    <>
      <section className="wrap hero">
        <div className="hero-bg" />
        <Badge />
        <h1>
          Discover and Dine
          <br />
          with the Localbuka App
        </h1>
        <p>Connecting you to culinary delights near you</p>
        <p className="tagline">Uncover, Experience, Share</p>
        <Img
          name="hero-phones"
          alt="Three LocalBuka app screens showing community, discovery and filters"
          className="hero-phones"
          eager
        />
        <StoreButtons />
      </section>
      <section className="wrap about" id="about">
        <h2>About the App</h2>
        <div className="pair">
          <Img name="about-phone" alt="Yellow LocalBuka app screen" />
          <div>
            <p>
              Exploring the rich tapestry of local cuisine, particularly in
              unfamiliar cities, can pose a significant challenge, especially
              when it comes to finding nearby restaurants.
            </p>
            <p>
              This is precisely why we developed the Localbuka App, a
              specialized solution designed to simplify the process of
              discovering restaurants and bukas in your vicinity.
            </p>
            <p>
              Our focus is on delivering options that prioritize affordability,
              quality, and hygiene, ensuring a seamless and enjoyable dining
              experience.
            </p>
          </div>
        </div>
      </section>
      <section className="wrap features" id="features">
        <h2>Features</h2>
        {features.map(({ title, image, text }, i) => {
          const Icon = [Navigation, Wallet, Users][i];
          return (
            <div className={"pair feature f" + i} key={title}>
              <Img name={image} alt={`${title} app screen`} />
              <div>
                <span className="feature-icon">
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          );
        })}
      </section>
      <section id="download" className="download">
        <div className="wrap">
          <h2>Download the Localbuka App</h2>
          <p>
            Dive into a culinary adventure with the Buka App! Download now to
            discover nearby restaurants, filter by budget and quality, and join
            a vibrant community of food enthusiasts. Your taste buds will thank
            you!
          </p>
          <StoreButtons cta />
          <p id="download-status" className="download-status" tabIndex={-1}>
        
          </p>
        </div>
      </section>
      <section className="wrap testimonials" id="testimonials">
        <h2>Testimonials</h2>
        <div className="quotes">
          {testimonials.map((t) => (
            <article key={t.name}>
              <Quote size={32} fill="currentColor" />
              <blockquote>{t.text}</blockquote>
              <div>
                <Img name={t.image} alt="" />
                <strong>{t.name}</strong>
              </div>
            </article>
          ))}
        </div>
        <div className="dots" aria-hidden="true">
          ● <span>● ●</span>
        </div>
      </section>
    </>
  );
}

function BlogCard({ post, extra }: { post: Post; extra?: ReactNode }) {
  return (
    <article className="post">
      <a href={"/blog/" + post.slug}>
        <Img name={post.image} alt={post.alt} />
        <time dateTime="2024-03-10">10 March 2024</time>
        <h3>{post.title}</h3>
      </a>
      <p>{post.body.slice(0, 169)}</p>
      {extra}
    </article>
  );
}

function Blog() {
  return (
    <section className="wrap blog">
      <h1>Blog</h1>
      <div className="post-grid">
        {posts.map((p) => (
          <BlogCard key={p.slug} post={p} />
        ))}
      </div>
    </section>
  );
}

function Article({ post }: { post: Post }) {
  const related = posts.filter((p) => p.slug !== post.slug);
  return (
    <section className="wrap article">
      <div className="reading">
        <a className="back" href="/blog">
          <ArrowLeft size={16} /> Back to Blog
        </a>
        <time dateTime="2024-03-10">10 March 2024</time>
        <h1>{post.title} Aliquam odio eget eu arcu semper.</h1>
      </div>
      <Img
        name="fries"
        alt="Fries and chicken on a plate"
        className="article-cover"
        eager
      />
      <div className="reading prose">
        <p>{post.body}</p>
        <p>
          {sample} {sample}
        </p>
        <p>
          {sample} {sample}
        </p>
        <blockquote>
          Lorem ipsum dolor sit amet consectetur. Eu cras non nisl sollicitudin
          congue nunc donec risus ultrices.
        </blockquote>
        <p>{sample}</p>
        <p>
          {sample} {sample}
        </p>
        <Img name="ingredients" alt="Garlic, potatoes, and herbs" />
        <p>{sample}</p>
        <p>{sample}</p>
      </div>
      <div className="section-row">
        <h2>Similar Blogs</h2>
        <a href="/blog">View All</a>
      </div>
      <div className="post-grid related-desktop">
        {related.slice(-3).map((p) => (
          <BlogCard key={p.slug} post={p} />
        ))}
      </div>
      <div className="post-grid related-mobile">
        {related.slice(0, 3).map((p) => (
          <BlogCard key={p.slug} post={p} />
        ))}
      </div>
    </section>
  );
}

const sectionTitles = [
  "Terms of Service",
  "Privacy Policy (Integrated for Website and App)",
  "Community Guidelines & Explicitly Prohibited Content",
  "UGC Reporting, Moderation, and Violation System",
  "Health, Fitness, and Food Safety Disclaimer",
  "Payment, Financial, and Cryptocurrency Terms",
  "AI Features and User Content Policy",
  "How we protect your personal information",
];

function Legal({ kind }: { kind: keyof typeof policies }) {
  const title = policies[kind];
  const sections = kind === "privacy-policy" ? sectionTitles : [title];
  
  return (
    <section className="wrap legal">
      <div className="legal-banner">
        <h1>
          Our
          <br />
          {title}
        </h1>
        {kind === "privacy-policy" ? (
          <Img name="privacy-art" alt="" />
        ) : (
          <LockKeyhole size={64} />
        )}
      </div>
      <div className="legal-layout">
        <nav aria-label="On this page">
          {sections.map((s, i) => (
            <a key={s} href={"#section-" + i}>
              {i + 1}. {s}
            </a>
          ))}
        </nav>
        <div className="space-y-8">
          <p className="notice">
            The supplied policy screenshot is a layout reference. Approved,
            readable source text is needed before publication.
          </p>
          
          {/* ✅ Fixed: The text is now properly formatted inside the sections */}
          {sections.map((s, i) => (
            <section id={"section-" + i} key={s} className="mb-10">
              <h2 className="text-2xl font-bold text-[#0A192F] mb-4 border-b pb-2">
                {i + 1}. {s}
              </h2>
              <div className="text-gray-700 whitespace-pre-line leading-relaxed">
                {s === "Terms of Service" && (
                  <>
                    <strong>1.1. Acceptance of Terms</strong>
                    {"\n"}By downloading, accessing, or using the LocalBuka mobile application, website, and related services (the "Service"), you agree to be bound by these Terms of Service ("Terms"), our Privacy Policy, Community Guidelines, and all other policies incorporated herein by reference. By using our services, you also agree to any future updates or modifications to these Terms, as published on our website or within the app. Continued use of the Service after such updates constitutes your acceptance of the revised Terms.
                    
                    {"\n\n"}<strong>1.2. Eligibility and Age Restrictions</strong>
                    {"\n"}<strong>Minimum Age:</strong> You must be at least 13 years old to create an account and use the LocalBuka service.
                    {"\n"}<strong>Age-Restricted Features:</strong> Access to certain features is further restricted:
                    {"\n"}- <strong>Payment Features & Cryptocurrency:</strong> You must be at least 18 years old to make payments, conduct transactions, or use the Crypto LocalBuka app features, as these involve legally binding contracts.
                    {"\n"}- <strong>Advanced Community Features:</strong> Participation in certain user-generated content areas may be restricted to users 18 and over to mitigate exposure to mature content (e.g., discussions about culinary techniques involving alcohol).
                    {"\n"}- <strong>Parental Guidance:</strong> If you are under 18, you represent that you have your parent or guardian's permission to use the Service and that they have read and agreed to these Terms on your behalf. Parents/guardians are responsible for supervising their minor's use of the app.
                    
                    {"\n\n"}<strong>1.3. Account Registration and Verification</strong>
                    {"\n"}<strong>Account Creation:</strong> You can register using your email address or through third-party sign-in services like Google (Email verification with Google Sign In).
                    {"\n"}<strong>Verification:</strong> To enhance security and trust, we may require verification of your account using an OTP sent via SMS or email.
                    {"\n"}<strong>Account Accuracy:</strong> You agree to provide accurate and complete information during registration and to keep your Profile information updated.
                    
                    {"\n\n"}<strong>1.4. License to User-Generated Content</strong>
                    {"\n"}You retain ownership of the content you create and share on LocalBuka (e.g., reviews, photos, videos, posts, recipes, fitness logs). By posting content, you grant LocalBuka a worldwide, non-exclusive, royalty-free, sublicensable license to use, reproduce, and display that content in connection with the Service. This license ends when you delete the content, except where it has been shared with others (e.g., in a Community).
                    
                    {"\n\n"}<strong>1.5. Prohibited Activities</strong>
                    {"\n"}You agree not to:
                    {"\n"}- Use the Service for any illegal purpose.
                    {"\n"}- Post content that is harmful, fraudulent, defamatory, or infringes on intellectual property.
                    {"\n"}- Harass, bully, or intimidate other users.
                    {"\n"}- Use the Service to spread misinformation, especially regarding health (allergens, calorie data), food safety, or financial advice.
                    {"\n"}- Manipulate the review and rating system with fake or incentivized reviews.
                    {"\n"}- Interfere with the Service's security or use automated systems ("bots") to scrape data or create accounts.
                    {"\n"}- Attempt to exploit the gamification system (Daily Streaks, Badges, Rewards) through fraudulent means.
                    {"\n"}- Post any content that violates our explicit prohibitions outlined in Section 3.

                    {"\n\n"}<strong>1.6. Termination</strong>
                    {"\n"}We may suspend or terminate your account for violations of these Terms, in accordance with our moderation process outlined in Section 4. You may delete your account at any time via the app settings.

                    {"\n\n"}<strong>1.7. Disclaimer of Warranties</strong>
                    {"\n"}THE SERVICE, INCLUDING ALL AI FEATURES (BUKA GENIE, AI FOOD TRACKER, RECIPE CHECKER), IS PROVIDED "AS IS" AND "AS AVAILABLE." LOCALBUKA DISCLAIMS ALL WARRANTIES, INCLUDING THE ACCURACY OF USER-GENERATED CONTENT, NUTRITIONAL DATA FROM THE CALORIE TRACKER, OR RECOMMENDATIONS FROM THE MEAL PLANNER.

                    {"\n\n"}<strong>1.8. Limitation of Liability</strong>
                    {"\n"}LOCALBUKA SHALL NOT BE LIABLE FOR ANY DAMAGES ARISING FROM YOUR USE OF THE SERVICE, INCLUDING BUT NOT LIMITED TO:
                    {"\n"}- RELIANCE ON RESTAURANT LISTINGS, USER REVIEWS, OR AI-GENERATED ADVICE.
                    {"\n"}- ADVERSE HEALTH EFFECTS FROM FOLLOWING DIETARY OR FITNESS SUGGESTIONS.
                    {"\n"}- FINANCIAL LOSS FROM USING THE PAYMENT FEATURE OR CRYPTO LOCAL BUKA APP.
                    {"\n"}- DISRUPTIONS TO YOUR DAILY STREAK OR REWARDS SYSTEM DUE TO SERVICE DOWNTIME.
                  </>
                )}

                {s === "UGC Reporting, Moderation, and Violation System" && (
                  <>
                    <strong>4.1. Community-Driven Reporting</strong>
                    {"\n"}“Users can also report illegal content directly via our in-app ‘Report’ button or via support@localbuka.com for immediate review.”
                    {"\n\n"}<strong>4.2. Violation Notification (The Pop-Up)</strong>
                    {"\n"}If your content is removed for a violation, you will receive an in-app pop-up notification that clearly states:
                    {"\n"}- The specific content that was removed.
                    {"\n"}- The exact policy violated (e.g., "Section 3.3: Nudity and Sexually Explicit Content").
                    {"\n"}- The action taken (e.g., post removal, account suspension).
                    {"\n"}- Instructions on how to appeal the decision.
                    {"\n\n"}<strong>4.3. Appeal Process</strong>
                    {"\n"}You can appeal a moderation decision by contacting [support@localbuka.com]. Appeals will be reviewed by a separate moderator, and you will be notified of the outcome.
                  </>
                )}

                {s === "Health, Fitness, and Food Safety Disclaimer" && (
                  <>
                    <strong>5.1. General Disclaimer</strong>
                    {"\n"}LocalBuka is a discovery platform. We are not healthcare providers, nutritionists, or food safety inspectors. The Calorie Tracker, Meal Planner, Fitness Journey Tracker, and all health-related content are for informational purposes only.
                    {"\n\n"}<strong>5.2. User Responsibility</strong>
                    {"\n"}- <strong>Consult a Professional:</strong> Consult a doctor or dietitian before making significant dietary or exercise changes.
                    {"\n"}- <strong>Verify Allergens:</strong> Always confirm allergen information directly with restaurants. The AI Food Tracker is a guide, not a guarantee.
                    {"\n"}- <strong>Food Safety:</strong> We do not guarantee the hygiene or safety of any listed restaurant, food festival, or food course.
                  </>
                )}

                {s === "Payment, Financial, and Cryptocurrency Terms" && (
                  <>
                    <strong>6.1. Payment Processing</strong>
                    {"\n"}All transactions via the Payment Feature are processed by secure third-party gateways. We do not store your full financial details.
                    {"\n\n"}<strong>6.2. Cryptocurrency ("Crypto LocalBuka App")</strong>
                    {"\n"}- <strong>High Risk Acknowledgement:</strong> Cryptocurrency transactions are highly volatile and risky. You acknowledge that you are solely responsible for any gains or losses.
                    {"\n"}- <strong>No Investment Advice:</strong> LocalBuka does not provide financial advice. The ability to transact with crypto is a utility feature, not an investment platform.
                    {"\n"}- <strong>Wallet Security:</strong> You are responsible for the security of your cryptocurrency wallet.
                    {"\n"}- <strong>Age Restriction:</strong> This feature is restricted to users over 18 years of age and older.
                    {"\n\n"}<strong>6.3. Refunds</strong>
                    {"\n"}Refund policies are set by the individual vendors or event organizers (Food Festivals, Food Courses). LocalBuka facilitates but does not guarantee refunds.
                  </>
                )}

                {s === "AI Features and User Content Policy" && (
                  <>
                    <strong>7.1. AI-Generated Content</strong>
                    {"\n"}- <strong>Buka Genie, AI Food Tracker, Recipe Checker:</strong> These tools use artificial intelligence and machine learning. Their outputs are estimates and suggestions. They are not infallible and should be verified by the user.
                    {"\n"}- <strong>No Liability for AI Output:</strong> We are not liable for decisions made based on AI-generated content.
                    {"\n\n"}<strong>7.2. User Content for AI Training</strong>
                    {"\n"}By using the Service, you agree that your public, anonymized User Content may be used to improve and train our AI models.
                  </>
                )}

                {s === "How we protect your personal information" && (
                  <>
                    <strong>8.1. Gamification (Daily Streak, Badges, Rewards)</strong>
                    {"\n"}- The gamification system is designed to enhance user experience.
                    {"\n"}- LocalBuka reserves the right to modify, pause, or terminate the rewards system at any time.
                    {"\n"}- Any attempt to manipulate the system is a violation of these Terms.
                    {"\n\n"}<strong>8.2. Communications</strong>
                    {"\n"}- <strong>Push Notifications:</strong> You can control notifications for app updates, new messages, event reminders, and streak alerts in your device settings.
                    {"\n"}- <strong>Newsletters:</strong> You can unsubscribe from marketing Newsletter Subscription Emails at any time.
                    {"\n"}- <strong>Referrals:</strong> The referrals program will have its own specific terms, which will be presented at the time of use.
                    {"\n\n"}<strong>8.3. Monetization</strong>
                    {"\n"}LocalBuka may be monetized through advertising, promoted restaurant listings, premium features, or commissions on transactions. You will always be able to distinguish organic content from promotional content.
                  </>
                )}

                {(s === "Community Guidelines & Explicitly Prohibited Content" || s === "Privacy Policy (Integrated for Website and App)") && (
                  <p>Content for this section is currently being reviewed and will be updated shortly.</p>
                )}
              </div>
            </section>
          ))}

          <section id="contact-us" className="mt-12 pt-8 border-t">
            <h2 className="text-2xl font-bold text-[#0A192F] mb-4">Contact Us</h2>
            <p>
              For questions about these policies, your data, or to access our FAQs Section and Help Desk, contact us at: <br/>
              <strong>Email:</strong> support@localbuka.com <br/>
              <strong>In-App:</strong> Help Desk and Feedback section within the LocalBuka app.<br/><br/>
              For Account Appeals: If your account has been suspended, please use the appeal process outlined in the in-app notification or contact support@localbuka.com with the subject "Account Appeal."
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}

function Team() {
  return (
    <>
      <section className="team-intro">
        <Badge />
        <h1>Meet Our Team</h1>
        <p>The Culinary Tech Team</p>
      </section>
      <section className="team">
        <div className="wrap team-grid">
          {Array.from({ length: 16 }, (_, i) => (
            <article key={i}>
              <div
                className="portrait"
                aria-label="Photo placeholder"
                role="img"
              />
              <h3>Name pending</h3>
              <p>Position pending</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

const readDrafts = (): Post[] => {
  try {
    if (typeof window === "undefined") return [];
    return JSON.parse(localStorage.getItem("localbuka-preview-posts") || "[]") as Post[];
  } catch {
    return [];
  }
};

function Login() {
  const [show, set] = useState(false);
  return (
    <section className="login">
      <Logo />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sessionStorage.setItem("cms-preview", "1");
          location.href = "/cms/posts";
        }}
      >
        <h1 className="sr">CMS preview login</h1>
        <label>
          Email
          <input
            type="email"
            autoComplete="off"
            placeholder="editor@example.com"
            required
          />
        </label>
        <label className="password">
          <span className="sr">Password</span>
          <input
            type={show ? "text" : "password"}
            placeholder="Password"
            autoComplete="off"
            required
          />
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => set(!show)}
          >
            {show ? <Eye /> : <EyeOff />}
          </button>
        </label>
        <button className="button">Log In</button>
        <p className="muted">
          Local demo only. Use fictional credentials; nothing is sent or stored.
        </p>
      </form>
    </section>
  );
}

function CmsBar({ editor = false }: { editor?: boolean }) {
  return (
    <header className="wrap header cms-header">
      {editor ? (
        <a href="/cms/posts" aria-label="Back to posts">
          <ArrowLeft />
        </a>
      ) : (
        <Logo />
      )}
      <button
        type="button"
        aria-label="Leave CMS preview"
        onClick={() => {
          sessionStorage.removeItem("cms-preview");
          location.href = "/cms";
        }}
      >
        <LogOut />
      </button>
    </header>
  );
}

function CmsPosts() {
  const [query, set] = useState("");
  const [drafts, update] = useState(readDrafts);
  return (
    <>
      <CmsBar />
      <section className="wrap blog">
        <div className="section-row cms-actions">
          <h1>Posts</h1>
          <div>
            <label className="search">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search posts"
                aria-label="Search posts"
                value={query}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <a href="/cms/editor" className="button">
              Add a Blog Post
            </a>
          </div>
        </div>
        <p className="muted">
          Preview workspace · changes are saved only in this browser.
        </p>
        <div className="post-grid">
          {[...drafts, ...posts]
            .filter((p) =>
              (p.title + " " + p.alt)
                .toLowerCase()
                .includes(query.toLowerCase()),
            )
            .map((p) => (
              <article className="post" key={p.slug}>
                <a href={"/cms/editor?post=" + encodeURIComponent(p.slug)}>
                  <Img name={p.image} alt={p.alt} />
                  <h3>{p.title}</h3>
                </a>
                <p>{p.body.slice(0, 169)}</p>
                {drafts.some((d) => d.slug === p.slug) && (
                  <button
                    onClick={() => {
                      if (!confirm("Delete this local post?")) return;
                      const next = drafts.filter((d) => d.slug !== p.slug);
                      localStorage.setItem(
                        "localbuka-preview-posts",
                        JSON.stringify(next),
                      );
                      update(next);
                    }}
                  >
                    Delete local post
                  </button>
                )}
              </article>
            ))}
        </div>
        {![...drafts, ...posts].some((p) =>
          (p.title + " " + p.alt).toLowerCase().includes(query.toLowerCase()),
        ) && <p>No matching posts.</p>}
      </section>
    </>
  );
}

function Editor() {
  const id = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("post");
  const original = [...readDrafts(), ...posts].find((p) => p.slug === id);
  const [title, setTitle] = useState(original?.title || "");
  const [body, setBody] = useState(original?.body || "");
  const [image, setImage] = useState(original?.image || "cover");
  const [alt, setAlt] = useState(original?.alt || "");
  const [related, setRelated] = useState<string[]>(original?.related || []);
  const [status, setStatus] = useState("Local preview");
  const [slug] = useState(original?.slug || `local-${Date.now()}`);
  function save(e: FormEvent) {
    e.preventDefault();
    try {
      localStorage.setItem(
        "localbuka-preview-posts",
        JSON.stringify([
          { slug, title, body, image, alt, related },
          ...readDrafts().filter((p) => p.slug !== slug),
        ]),
      );
      setStatus("Saved in this browser");
    } catch {
      setStatus("Unable to save locally. Try a smaller cover image.");
    }
  }
  return (
    <>
      <CmsBar editor />
      <form className="wrap editor" onSubmit={save}>
        <div className="section-row">
          <div>
            <h1>{title || "New blog post"}</h1>
            <p role="status">{status}</p>
          </div>
          <button className="button">Save locally</button>
        </div>
        <div className="editor-grid">
          <div className="panel">
            <label>
              Post title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </label>
            <label>
              Article body
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </label>
          </div>
          <aside>
            <div className="panel">
              <h2>Cover Image</h2>
              <Img name={image} alt={alt} />
              <label>
                Replace cover image
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (
                      file.size > 1500000 ||
                      !["image/png", "image/jpeg", "image/webp"].includes(
                        file.type,
                      )
                    ) {
                      setStatus("Choose a PNG, JPEG or WebP under 1.5 MB.");
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => setImage(String(reader.result));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              <label>
                Alt text
                <input value={alt} onChange={(e) => setAlt(e.target.value)} />
              </label>
            </div>
            <div className="panel">
              <h2>Similar Blogs</h2>
              <label>
                Add related post
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value)
                      setRelated([...related, e.target.value]);
                  }}
                >
                  <option value="">Select</option>
                  {posts
                    .filter((p) => p.slug !== slug && !related.includes(p.slug))
                    .map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.alt}
                      </option>
                    ))}
                </select>
              </label>
              {related.map((s) => (
                <p key={s}>
                  {posts.find((p) => p.slug === s)?.alt}{" "}
                  <button
                    type="button"
                    onClick={() => setRelated(related.filter((r) => r !== s))}
                  >
                    Remove
                  </button>
                </p>
              ))}
            </div>
          </aside>
        </div>
      </form>
    </>
  );
}

function App() {
  let page: ReactNode;
  let title = "Page not found";
  if (path.startsWith("/cms")) {
    if (typeof document !== "undefined") {
      document.title = "Blog CMS Preview | LocalBuka";
    }
    if (
      path === "/cms" ||
      (typeof sessionStorage === "undefined" ||
        sessionStorage.getItem("cms-preview") !== "1")
    )
      return (
        <main className="bg-white">
          <Login />
        </main>
      );
    return <main className="bg-white">{path === "/cms/editor" ? <Editor /> : <CmsPosts />}</main>;
  }
  const post = posts.find((p) => path === "/blog/" + p.slug);
  const key = path.slice(1);
  if (path === "/") {
    page = <Home />;
    title = "Discover and Dine";
  } else if (path === "/blog") {
    page = <Blog />;
    title = "Blog";
  } else if (post) {
    page = <Article post={post} />;
    title = post.title;
  } else if (path === "/team") {
    page = <Team />;
    title = "Meet Our Team";
  } else if (Object.hasOwn(policies, key)) {
    title = policies[key as keyof typeof policies];
    page = <Legal kind={key as keyof typeof policies} />;
  } else {
    page = (
      <section className="wrap blog">
        <h1>Page not found</h1>
        <a href="/">Back to Home</a>
      </section>
    );
  }
  if (typeof document !== "undefined") {
    document.title = `${title} | LocalBuka`;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        path === "/"
          ? "Find nearby restaurants and bukas, filter by budget, and share your dining discoveries."
          : `${title} — LocalBuka`,
      );
  }
  
  return (
    // Added `bg-white` to ensure the entire wrapper background is white
    <div className="bg-white min-h-screen text-[#031e36]">
      <a href="#content" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="content">{page}</main>
      <Footer />
    </div>
  );
}

export default App;