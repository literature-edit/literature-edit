import Link from "next/link";
import CrowdCanvas from "../components/LazyCrowdCanvas";
import Navbar from "../components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF6F0] flex flex-col text-[#2E2522] relative overflow-x-clip">
      <Navbar />

      {/* 404 Hero Header */}
      <section className="flex flex-col items-center text-center relative px-6 pt-20 sm:pt-28 pb-10">
        <div className="max-w-2xl mx-auto space-y-5">
          <h1 className="font-display text-6xl sm:text-8xl lg:text-9xl font-extrabold text-[#2E2522] tracking-tight leading-none uppercase">
            404
          </h1>

          <h2 className="font-serif-body text-xl sm:text-2xl text-[#2E2522]/90 italic font-semibold">
            Page Lost in the Archives
          </h2>

          <p className="font-serif-body text-sm sm:text-base text-[#2E2522]/80 leading-relaxed font-medium max-w-lg mx-auto">
            The page or document you are looking for has been moved, renamed, or does not exist in our literary library.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="px-7 py-3 bg-[#9E3E26] hover:bg-[#80311e] text-[#FAF6F0] font-display text-xs font-bold uppercase tracking-[0.2em] rounded shadow-md transition-all duration-300"
            >
              Return to Homepage
            </Link>
            <Link
              href="/programmes"
              className="px-7 py-3 bg-[#FCFAF7] border border-[#C5A880]/40 hover:bg-[#2E2522] hover:text-[#FAF6F0] text-[#2E2522] font-display text-xs font-bold uppercase tracking-[0.2em] rounded shadow-sm transition-all duration-300"
            >
              Explore Programmes
            </Link>
          </div>
        </div>

      </section>

      {/* Scroll-revealed Crowd Canvas */}
      <section className="relative w-full h-[600px] bg-[#FAF6F0] overflow-hidden">
        {/* Animated Crowd Canvas */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <CrowdCanvas src="/images/peeps/all-peeps.png" rows={15} cols={7} />
        </div>
      </section>
    </div>
  );
}
