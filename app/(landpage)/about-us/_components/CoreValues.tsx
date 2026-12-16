const coreValues = [
  {
    number: "01",
    title: "Authentic Discovery",
    description:
      "Discovery should feel simple, genuine and trustworthy, through real reviews from everyday people.",
  },
  {
    number: "02",
    title: "Exploration",
    description:
      "Discover new restaurants, cuisines and tastes that enrich everyday life.",
  },
  {
    number: "03",
    title: "Simplicity",
    description:
      "Discovering, sharing and connecting should feel natural and intuitive.",
    underline: true,
  },
  {
    number: "04",
    title: "Community & Connection",
    description:
      "Food brings people together through shared moments.",
  },
  {
    number: "05",
    title: "Wellness & Better Living",
    description:
      "Mindful food choices and healthy habits make for a fuller life.",
  },
];

export default function CoreValues() {
  const topRow = coreValues.slice(0, 3);
  const bottomRow = coreValues.slice(3, 5);

  return (
    <section className="mx-auto max-w-5xl px-5 py-12 md:px-10 md:py-16">
      {/* Top Row: 01, 02, 03 */}
      <div className="grid grid-cols-1 gap-6 text-left sm:grid-cols-2 md:grid-cols-3 md:gap-8">
        {topRow.map((item) => (
          <div key={item.number} className="flex flex-col">
            <span className="mb-2 text-xs font-medium text-gray-500">
              {item.number}
            </span>
            <h3 className="mb-2 text-base font-semibold text-[#FBBE15] md:text-lg">
              {item.title}
            </h3>
            <p
              className={`text-sm leading-relaxed text-gray-600 ${
                item.underline ? "underline decoration-[#FBBE15] underline-offset-4" : ""
              }`}
            >
              {item.description}
            </p>
          </div>
        ))}
      </div>

      {/* Center Heading */}
      <div className="my-10 text-center md:my-14">
        <h2 className="text-3xl font-bold tracking-tight text-black md:text-4xl">
          Core Values
        </h2>
      </div>

      {/* Bottom Row: 04, 05 */}
      <div className="mx-auto grid max-w-3xl grid-cols-1 gap-8 text-left sm:grid-cols-2 md:gap-12">
        {bottomRow.map((item) => (
          <div key={item.number} className="flex flex-col">
            <span className="mb-2 text-xs font-medium text-gray-500">
              {item.number}
            </span>
            <h3 className="mb-2 text-base font-semibold text-[#FBBE15] md:text-lg">
              {item.title}
            </h3>
            <p className="text-sm leading-relaxed text-gray-600">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}