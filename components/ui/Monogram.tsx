export function Monogram({ size = 44 }: { size?: number }) {
  return (
    <span
      className="card relative grid place-items-center overflow-hidden rounded-xl font-mono text-[13px] tracking-wider text-fg"
      style={{ width: size, height: size }}
    >
      <span className="relative z-10">MAF</span>
      <span className="absolute inset-x-2 bottom-0 h-px bg-gradient-to-r from-transparent via-lime to-transparent opacity-70" />
    </span>
  );
}
