import React, { useState, type FormEvent, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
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
  Play,
  Apple,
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
const asset = (name: string) =>
  name.startsWith("data:image/") ? name : `/assets/${name}.webp`;
const path = decodeURI(location.pathname).replace(/\/$/, "") || "/";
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
function StoreButtons({ cta = false }: { cta?: boolean }) {
  return (
    <div className="stores">
      <a href={cta ? "#download-status" : "/#download"}>
        <Apple size={17} fill="currentColor" /> Get on App Store
      </a>
      <a href={cta ? "#download-status" : "/#download"}>
        <Play size={16} fill="#61d3a5" color="#61d3a5" /> Get on Play Store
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
        <div>
          <h3>Legal</h3>
          <nav aria-label="Legal">
            {Object.entries(policies).map(([key, name]) => (
              <a key={key} href={"/" + key}>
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
      <StoreButtons />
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
        <div>
          <p className="notice">
            The supplied policy screenshot is a layout reference. Approved,
            readable source text is needed before publication.
          </p>
          {sections.map((s, i) => (
            <section id={"section-" + i} key={s}>
              <h2>
                {i + 1}. {s}
              </h2>
              <p>Approved text not supplied.</p>
            </section>
          ))}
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
    return JSON.parse(localStorage.getItem("localbuka-preview-posts") || "[]");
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
  const id = new URLSearchParams(location.search).get("post");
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
    document.title = "Blog CMS Preview | LocalBuka";
    if (path === "/cms" || sessionStorage.getItem("cms-preview") !== "1")
      return (
        <main>
          <Login />
        </main>
      );
    return <main>{path === "/cms/editor" ? <Editor /> : <CmsPosts />}</main>;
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
  document.title = `${title} | LocalBuka`;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      "content",
      path === "/"
        ? "Find nearby restaurants and bukas, filter by budget, and share your dining discoveries."
        : `${title} — LocalBuka`,
    );
  return (
    <>
      <a href="#content" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="content">{page}</main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
