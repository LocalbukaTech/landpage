"use client";

import { useState } from "react";
import Link from "next/link";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-10">
        <Link href="/" className="flex items-center gap-1.5 text-lg font-bold text-black">
          <img
            src={encodeURI("/images/aboutus/Frame 50.png")}
            alt="LocalBuka logo"
            width={90}
            height={24}
          />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
          <Link href="/about-us" className="text-[#FBBE15]">About us</Link>
          <Link href="/contact" className="text-black transition-colors hover:text-[#FBBE15]">Contact us</Link>
          <Link href="/blog" className="text-black transition-colors hover:text-[#FBBE15]">Blog</Link>
        </nav>

        <button
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="flex flex-col gap-1.5 md:hidden"
        >
          <span className="h-0.5 w-5 bg-black" />
          <span className="h-0.5 w-5 bg-black" />
          <span className="h-0.5 w-5 bg-black" />
        </button>
      </div>

      {open && (
        <div className="absolute right-5 top-14 w-44 rounded-xl bg-white p-2 shadow-lg ring-1 ring-black/5">
          <Link
            href="/about-us"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-[#F5C518]"
          >
            About us
          </Link>
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-black"
          >
            Contact us
          </Link>
          <Link
            href="/blog"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-black"
          >
            Blog
          </Link>
        </div>
      )}
    </header>
  );
}