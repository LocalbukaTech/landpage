export default function AboutSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 md:px-10">
      <h2 className="mb-5 text-center text-lg font-semibold text-black md:text-2xl">
        About LocalBuka
      </h2>

      {/* Relative container holds both the image and the overlay text */}
      <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-2xl">
        {/* Illustration Image */}
        <img
          src={encodeURI("/images/aboutus/africa.png")}
          alt="Map and chef illustration"
          className="h-auto w-full object-cover"
        />

        {/* Text Overlay on top of the image */}
        <div className="absolute inset-0 z-10 flex flex-col justify-start p-5 md:p-10 lg:p-14">
          <p className="max-w-xl text-xs leading-relaxed text-gray-800 md:text-base lg:text-lg">
            LocalBuka is a community-driven platform that connects food lovers with
            the best local restaurants and hidden culinary gems. We believe every
            meal tells a story, and we&apos;re here to help you discover, share,
            and celebrate the rich flavors of your community.
          </p>
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-gray-800 md:text-base lg:text-lg">
            Whether you&apos;re craving a home-style dish or looking for a new
            favorite spot, LocalBuka brings people together over food, culture, and
            shared experiences.
          </p>
        </div>
      </div>
    </section>
  );
}