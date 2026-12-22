export default function SectionHeading({
  kicker,
  title,
  description,
  align = 'left',
  action,
  className = '',
}) {
  const isCentered = align === 'center';
  return (
    <div
      className={`flex flex-col ${
        isCentered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
      } gap-4 mb-10 ${className}`}
    >
      <div className={isCentered ? 'max-w-2xl' : 'max-w-2xl'}>
        {kicker ? (
          <p className="text-xs font-medium tracking-wide text-[#9A7432] mb-2">{kicker}</p>
        ) : null}
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#24161A] leading-tight">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-[15px] text-[#5F4B51] leading-relaxed">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
