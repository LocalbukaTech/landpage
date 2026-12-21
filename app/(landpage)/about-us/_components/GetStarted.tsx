import Link from "next/link";

export default function GetStarted() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-10 md:px-10">
      <div className="rounded-2xl bg-[#0B1320] dark:bg-[#111927] dark:border dark:border-white/10 px-6 py-12 text-center md:px-12 md:py-16">
        <h2 className="mx-auto max-w-xl text-2xl font-bold leading-tight text-white md:text-4xl">
          Ready to discover your next favourite meal?
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-gray-300 md:text-base">
          Join thousands of food lovers exploring the culinary landscape of Africa.
          Share your experiences and connect with a community that cares.
        </p>

        <Link
          href="/signup"
          className="mt-7 inline-flex rounded-full bg-[#FBBE15] px-10 py-3 text-sm font-semibold text-[#0B1320] transition hover:bg-[#E5AD13] active:scale-[0.98]"
        >
          Join LocalBuka &rarr;
        </Link>
      </div>
    </section>
  );
}