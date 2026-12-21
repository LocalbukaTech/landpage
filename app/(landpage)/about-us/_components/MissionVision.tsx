import Image from "next/image";

export default function MissionVision() {
  return (
    <section className="mx-auto max-w-6xl px-5 md:px-10">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid grid-cols-1 items-center gap-5 rounded-2xl bg-[#0B1320] dark:bg-[#111927] dark:border dark:border-white/10 p-5 text-white sm:grid-cols-2 md:p-6">
          <div>
            <h3 className="mb-3 text-lg font-semibold md:text-xl">Our Mission</h3>
            <p className="text-sm leading-relaxed text-gray-300">
              To connect people with authentic local food experiences, empowering communities and supporting local businesses.
            </p>
          </div>
          <div className="relative h-40 w-full overflow-hidden rounded-xl md:h-48"><Image src="/images/about-us/mission.webp" alt="Our mission" fill sizes="(min-width: 768px) 260px, 100vw" className="object-cover" /></div>
        </div>

        <div className="grid grid-cols-1 items-center gap-5 rounded-2xl bg-[#0B1320] dark:bg-[#111927] dark:border dark:border-white/10 p-5 text-white sm:grid-cols-2 md:p-6">
          <div>
            <h3 className="mb-3 text-lg font-semibold md:text-xl">Our Vision</h3>
            <p className="text-sm leading-relaxed text-gray-300">
              To become the most trusted platform for discovering and sharing local food culture across Africa.
            </p>
          </div>
          <div className="relative h-40 w-full overflow-hidden rounded-xl md:h-48"><Image src="/images/about-us/vision.webp" alt="Our vision" fill sizes="(min-width: 768px) 260px, 100vw" className="object-cover" /></div>
        </div>
      </div>
    </section>
  );
}