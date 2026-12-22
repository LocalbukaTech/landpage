import StarIcon from "@/public/svg/StarIcon";

interface ISectionHeader {
  title: string;
  titleTwo?: string;
  icon?: React.ReactNode;
  /** Use 'h1' when this is the page title */
  as?: 'h1' | 'h2';
}
const SectionHeader = (p: ISectionHeader) => {
  const Heading = p.as ?? 'h2';
  return (
    <div className="space-y-6 relative">
      <div className="flex items-start">
        <div className="absolute -top-6 -left-4">
          {p.icon ? p.icon : <StarIcon />}
        </div>
        <Heading className="text-3xl md:text-4xl font-extrabold leading-tight z-10 text-secondary dark:text-white">
          {p.title}
          <br />
          {p.titleTwo}
        </Heading>
      </div>
    </div>
  );
};

export default SectionHeader;
