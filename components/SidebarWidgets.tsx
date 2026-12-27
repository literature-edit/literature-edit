import Image from "next/image";
import Link from "next/link";
import { getSiteContent } from "../lib/site-content";
import NewsletterForm from "./NewsletterForm";

export async function NewsletterWidget() {
  const { sharedSidebar: sidebar } = await getSiteContent();
  return (
    <div className="bg-[#FCFAF7] border border-[#C5A880]/35 rounded-2xl p-7 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-[#9E3E26] text-white flex items-center justify-center font-display font-black text-xs tracking-wider">
          LE
        </div>
        <div>
          <h3 className="font-display text-base font-extrabold text-[#2E2522]">
            {sidebar.newsletterTitle}
          </h3>
          <span className="font-serif-body text-xs text-[#2E2522]/70 italic block">
            {sidebar.newsletterSubtitle}
          </span>
        </div>
      </div>
      <p className="font-serif-body text-xs text-[#2E2522]/85 leading-relaxed mb-5 font-medium">
        {sidebar.newsletterText}
      </p>
      <NewsletterForm />
    </div>
  );
}

export async function FeaturedPathways({ excludeLink }: { excludeLink?: string }) {
  const { sharedSidebar: sidebar } = await getSiteContent();
  return (
    <div className="bg-[#FCFAF7] border border-[#C5A880]/35 rounded-2xl p-7 shadow-sm">
      <h3 className="font-display text-xs font-extrabold tracking-[0.2em] text-[#9E3E26] uppercase border-b border-[#C5A880]/30 pb-3 mb-5">
        {sidebar.pathwaysTitle}
      </h3>
      <div className="space-y-5">
        {sidebar.pathways
          .filter((item) => item.link !== excludeLink)
          .slice(0, excludeLink ? 3 : undefined)
          .map((item, index) => (
            <Link
              key={index}
              href={item.link}
              className="flex gap-4 group items-center"
            >
              <div className="relative w-16 h-16 rounded-md overflow-hidden flex-shrink-0 border border-[#C5A880]/25 shadow-sm">
                <Image sizes="64px"
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-serif-body text-[11px] text-[#2E2522]/60 font-medium mb-0.5">
                  {item.date}
                </span>
                <h4 className="font-display text-xs font-extrabold text-[#2E2522] group-hover:text-[#9E3E26] transition-colors leading-snug">
                  {item.title}
                </h4>
              </div>
            </Link>
          ))}
      </div>
    </div>
  );
}

export async function CuratedReads() {
  const { sharedSidebar: sidebar } = await getSiteContent();
  return (
    <div className="bg-[#FCFAF7] border border-[#C5A880]/35 rounded-2xl p-7 shadow-sm">
      <h3 className="font-display text-xs font-extrabold tracking-[0.2em] text-[#9E3E26] uppercase border-b border-[#C5A880]/30 pb-3 mb-4">
        {sidebar.readsTitle}
      </h3>
      <ul className="space-y-3 font-serif-body text-xs text-[#2E2522]">
        {sidebar.reads.map((item, index) => (
        <li key={index}>
          <Link
            href={item.link}
            className="hover:text-[#9E3E26] font-semibold leading-relaxed block transition-colors"
          >
            • {item.title}
          </Link>
        </li>
        ))}
      </ul>
    </div>
  );
}
