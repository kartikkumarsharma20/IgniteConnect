export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-purple-200 bg-white px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F3EAFE] text-[#6415A8]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#21152D]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-[#756B80]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
