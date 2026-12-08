export default function SectionHeading({ title, children }) {
  return (
    <div className="mb-4 flex items-end justify-between px-5 sm:px-10">
      <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{title}</h2>
      {children}
    </div>
  );
}
