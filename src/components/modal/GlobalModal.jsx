import { useEffect } from "react";
import { X } from "lucide-react";

export default function GlobalModal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  closeOnBackdrop = true,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-6xl",
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title || "Dialog"}
        className={`relative my-auto w-full ${sizes[size] || sizes.md} overflow-hidden rounded-3xl border border-gold/20 bg-[#101010] shadow-2xl shadow-black/70 animate-in fade-in zoom-in-95 duration-200`}
      >
        <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-crimson/15 blur-[100px]" />
        <div className="pointer-events-none absolute -right-20 top-10 h-56 w-56 rounded-full bg-gold/10 blur-[100px]" />

        {title && (
          <div className="relative flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
            <h2 className="font-display text-lg font-bold text-white">
              {title}
            </h2>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400 transition hover:border-gold/30 hover:bg-gold/10 hover:text-gold"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <div className="relative">{children}</div>
      </div>
    </div>
  );
}
