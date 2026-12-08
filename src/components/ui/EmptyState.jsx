export default function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      <span className="mb-5 grid h-16 w-16 place-items-center rounded-full border border-white/10 bg-ink-surface text-gold"><Icon size={26} /></span>
      <h2 className="font-display text-2xl text-white">{title}</h2>
      <p className="mt-2 text-zinc-400">{text}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}
