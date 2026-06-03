import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#1a1a1a] mt-auto">
      <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link href="/" className="font-black text-lg text-white font-mono">
            JA<span className="text-[#d4f600]">.</span>learn
          </Link>
          <p className="text-xs text-[#444] font-mono">
            © {new Date().getFullYear()} Jeevan Adhikari. Built for learning.
          </p>
        </div>

        <div className="flex gap-6 text-xs text-[#555] font-mono">
          <Link href="/" className="hover:text-[#d4f600] transition-colors">
            dashboard
          </Link>
          <Link href="/courses" className="hover:text-[#d4f600] transition-colors">
            courses
          </Link>
          <Link href="/stats" className="hover:text-[#d4f600] transition-colors">
            stats
          </Link>
          <a
            href="https://github.com/boyScavedo"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#d4f600] transition-colors"
          >
            github ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
