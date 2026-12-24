export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className = '',
}) {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-2xl ${alignment} ${className}`}>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-sky-900 sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-sky-900/70 sm:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
