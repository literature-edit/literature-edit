import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import StudioSection from "../components/StudioSection";
import FeaturedProgrammes from "../components/FeaturedProgrammes";
import WhyLiteratureEdit from "../components/WhyLiteratureEdit";
import FromDesk from "../components/FromDesk";
import TestimonialsSection from "../components/TestimonialsSection";
import QuoteSection from "../components/QuoteSection";
import Footer from "../components/Footer";
import type { Metadata } from "next";
import { getContent } from "../lib/content";
import { getPageData } from "../lib/db-pages";
import { getSiteContent } from "../lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const { searchListing } = await getSiteContent();
  return { title: searchListing.browserTabTitle, description: searchListing.searchDescription };
}

export default async function Home() {
  const page = await getPageData("home");
  const content = getContent("home", page?.content);

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6F0]">
      <Navbar />

      <main className="flex-grow">
        <Hero
          content={content.hero}
          title={page?.title}
          eyebrow={page?.eyebrow}
          intro={page?.intro}
          image={page?.image}
          imageAlt={page?.imageAlt}
        />
        <StudioSection
          content={content.studio}
          title={page?.studioTitle}
          eyebrow={page?.studioEyebrow}
          paragraphs={page?.studioParagraphs}
        />
        <FeaturedProgrammes
          content={content.whatIOffer}
          title={page?.offerTitle}
          items={page?.offerItems}
        />
        <WhyLiteratureEdit
          content={content.approach}
          title={page?.myApproachTitle}
          items={page?.myApproachItems}
          whySub={page?.whySub}
          whyBody={page?.whyBody}
        />
        <FromDesk
          content={content.literaryDesk}
          title={page?.deskTitle}
          intro={page?.deskIntro}
          cards={page?.deskCards}
        />
        <TestimonialsSection
          content={content.testimonials}
          title={page?.testimonialsTitle}
          testimonials={page?.testimonials}
        />
        <QuoteSection
          content={content.closing}
          ctaTitle={page?.ctaTitle}
          ctaText={page?.ctaText}
        />
      </main>

      <Footer />
    </div>
  );
}
