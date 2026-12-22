export default function EmptyState({ title, description, action, icon: Icon }) {
  return (
    <div className="border border-dashed border-[#D8C8B6] bg-[#FCF9F5] rounded-sm px-6 py-12 text-center">
      {Icon ? <Icon className="h-7 w-7 mx-auto text-[#826D73] mb-3" aria-hidden="true" /> : null}
      <h3 className="font-serif text-xl font-semibold text-[#24161A]">{title}</h3>
      {description ? (
        <p className="mt-1.5 text-sm text-[#5F4B51] max-w-md mx-auto leading-relaxed">{description}</p>
      ) : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
