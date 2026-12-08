export default function Avatar({ name = 'U', src = '', size = 'md' }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-16 w-16 text-xl',
    xl: 'h-20 w-20 text-2xl',
  };
  const initials = String(name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  if (src) {
    return (
      <img
        src={src}
        alt={`${name} avatar`}
        className={`${sizes[size] || sizes.md} shrink-0 rounded-full border border-purple-200 object-cover`}
      />
    );
  }

  return (
    <div
      className={`${
        sizes[size] || sizes.md
      } flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6415A8] to-[#3D086F] font-bold text-white shadow-sm`}
    >
      {initials || 'U'}
    </div>
  );
}
