"use client";

import Link from "next/link";

export default function FooterCTA() {
  return (
    <footer className="bg-[#0B1320] px-5 pb-4 pt-12 text-white md:px-10 md:pt-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-white md:text-2xl">
                LocalBuka
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FBBE15] text-[10px] font-bold text-[#0B1320]">
                LB
              </span>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-gray-300">
              Decide what or where to eat without the endless search and guesswork.
            </p>

            <Link
              href="/"
              className="mt-6 inline-flex rounded-lg bg-[#FBBE15] px-6 py-3 text-sm font-semibold text-[#0B1320] transition hover:bg-[#E5AD13]"
            >
              Find food
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-400">Company</h4>
              <ul className="mt-4 space-y-3 text-sm font-medium text-white">
                <li>
                  <Link
                    href="/about-us"
                    className="transition-colors hover:text-[#FBBE15]"
                  >
                    About us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="transition-colors hover:text-[#FBBE15]"
                  >
                    Blogs
                  </Link>
                </li>
                <li>
                  <Link
                    href="/team"
                    className="transition-colors hover:text-[#FBBE15]"
                  >
                    Meet the team
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ambassadorship"
                    className="block leading-snug transition-colors hover:text-[#FBBE15]"
                  >
                    Ambassadorship Program
                  </Link>
                </li>
              </ul>

              <div className="mt-8">
                <h4 className="text-sm font-medium text-gray-400">Legal</h4>
                <ul className="mt-4 text-sm font-medium text-white">
                  <li>
                    <Link
                      href="/terms"
                      className="transition-colors hover:text-[#FBBE15]"
                    >
                      Terms &amp; Policies
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-400">Discover</h4>
              <ul className="mt-4 space-y-3 text-sm font-medium text-white">
                <li>
                  <Link
                    href="/"
                    className="transition-colors hover:text-[#FBBE15]"
                  >
                    Find food
                  </Link>
                </li>
                <li>
                  <Link
                    href="/for-restaurants"
                    className="transition-colors hover:text-[#FBBE15]"
                  >
                    For restaurants
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-gray-400">
          <span>&copy; 2026 LocalBuka. All rights reserved.</span>
          <button
            type="button"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
            className="transition-colors hover:text-white"
          >
            Back to top &uarr;
          </button>
        </div>

        <div className="mt-4 overflow-hidden pointer-events-none select-none">
          <img
            src={encodeURI("/images/aboutus/LocalBuka.png")}
            alt="LocalBuka"
            className="h-auto w-full object-contain opacity-10"
          />
        </div>
      </div>
    </footer>
  );
}