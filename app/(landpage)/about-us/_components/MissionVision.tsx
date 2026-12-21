export default function MissionVision() {
  return (
    <section className="mx-auto max-w-6xl px-5 md:px-10">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid grid-cols-1 items-center gap-5 rounded-2xl bg-[#0B1320] p-5 text-white sm:grid-cols-2 md:p-6">
          <div>
            <h3 className="mb-3 text-lg font-semibold md:text-xl">Our Mission</h3>
            <p className="text-sm leading-relaxed text-gray-300">
              To connect people with authentic local food experiences, empowering communities and supporting local businesses.
            </p>
          </div>
          <img src={encodeURI("/images/aboutus/mission.png")} alt="Our mission" className="h-40 w-full rounded-xl object-cover md:h-48" />
        </div>

        <div className="grid grid-cols-1 items-center gap-5 rounded-2xl bg-[#0B1320] p-5 text-white sm:grid-cols-2 md:p-6">
          <div>
            <h3 className="mb-3 text-lg font-semibold md:text-xl">Our Vision</h3>
            <p className="text-sm leading-relaxed text-gray-300">
              To become the most trusted platform for discovering and sharing local food culture across Africa.
            </p>
          </div>
          <img src={encodeURI("/images/aboutus/vission.png")} alt="Our vision" className="h-40 w-full rounded-xl object-cover md:h-48" />
        </div>
      </div>
    </section>
  );
}