import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f7f5ef] flex flex-col items-center justify-center p-6 text-center">
      <h2 className="text-2xl font-extrabold text-[#ac632e] uppercase tracking-wide mb-2">
        Page Not Found
      </h2>
      <p className="text-xs text-neutral-600 mb-6 max-w-sm">
        The requested handicraft page or resource could not be found.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 bg-[#617b54] text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-[#4f6644] transition-colors shadow-sm"
      >
        Return Home
      </Link>
    </div>
  );
}
