export default function FeatureImage() {
  return (
    <section className="mx-auto my-10 max-w-6xl px-5 md:px-10">
      <img
        src={encodeURI("/images/aboutus/loacal.png")}
        alt="Serving local food"
        className="h-[320px] w-full rounded-2xl object-cover md:h-[440px] lg:h-[520px]"
      />
    </section>
  );
}