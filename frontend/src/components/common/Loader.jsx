export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#F3EAFE] border-t-[#6415A8]" />
      <p className="text-sm font-medium text-[#756B80]">{label}</p>
    </div>
  );
}
