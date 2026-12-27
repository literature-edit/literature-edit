"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { pageMap, type SitePage, type FeatureCard } from "../../data/site";
import ListEditor from "../../components/admin/ListEditor";
import Submissions from "../../components/admin/Submissions";
import ContentEditor from "../../components/admin/ContentEditor";
import type { PageContent } from "../../data/page-content";
import { getContent, hasContent } from "../../lib/content";
import { SESSION_EXPIRED, uploadImage } from "../../lib/upload-image";
type OfferItem = NonNullable<SitePage["offerItems"]>[number];
type ApproachItem = NonNullable<SitePage["myApproachItems"]>[number];
type TestimonialItem = NonNullable<SitePage["testimonials"]>[number];
type AudienceCard = NonNullable<SitePage["audienceCards"]>[number];
type DeskCard = NonNullable<SitePage["deskCards"]>[number];

const splitParagraphs = (value: string) => value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

// next/image throws on unsupported sources, which would crash the editor mid-typing.
const canPreview = (src: string) => /^\/(?!\/)[^\\]+$/.test(src) || /^https:\/\/res\.cloudinary\.com\/.+/.test(src);

type ImageTarget = "image" | "founderImage" | "authorImage";
const defaultImage = (slug: string, field: ImageTarget) => pageMap.get(slug)?.[field] || (field === "authorImage" ? "/asma-khan.png" : field === "founderImage" ? "/about.webp" : "/hero-books.png");

// Each public page only renders some fields. Offer (and save) just those.
function editableSections(slug: string) {
  const isHome = slug === "home";
  const isAbout = slug === "about";
  const isPolicy = slug === "privacy-policy" || slug === "terms-of-service";
  const isCategory = ["programmes", "editorial-services", "resources", "journal", "contact"].includes(slug);
  const usesArticleLayout = !isHome && !isAbout && !isCategory;
  return {
    isHome,
    isAbout,
    title: !isAbout,
    eyebrow: isHome || usesArticleLayout,
    body: usesArticleLayout,
    articleDetails: usesArticleLayout && !isPolicy,
    heroImage: isHome || slug === "contact" || usesArticleLayout,
    highlightsAndClosing: usesArticleLayout,
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const [showSubmissions, setShowSubmissions] = useState(false);
  const [mobilePages, setMobilePages] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [pages, setPages] = useState<SitePage[]>([]);
  const [selectedPage, setSelectedPage] = useState<SitePage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [content, setContent] = useState<PageContent>({});

  // For changes that do not raise a form change event, such as a finished image upload.
  const edit = <T,>(update: (value: T) => void) => (value: T) => { update(value); setDirty(true); };
  const [saveStatus, setSaveStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Standard Form State
  const [label, setLabel] = useState("");
  const [eyebrow, setEyebrow] = useState("");
  const [title, setTitle] = useState("");
  const [intro, setIntro] = useState("");
  const [image, setImage] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [highlights, setHighlights] = useState<FeatureCard[]>([]);
  const [closingTitle, setClosingTitle] = useState("");
  const [closingText, setClosingText] = useState("");

  // LitHub Article State
  const [author, setAuthor] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [authorImage, setAuthorImage] = useState("");
  const [authorBio, setAuthorBio] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [readTime, setReadTime] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [pullquote, setPullquote] = useState("");
  const [pullquote2, setPullquote2] = useState("");
  const [articleParagraphsText, setArticleParagraphsText] = useState("");

  // Home Page State
  const [studioTitle, setStudioTitle] = useState("");
  const [studioEyebrow, setStudioEyebrow] = useState("");
  const [studioParagraphsText, setStudioParagraphsText] = useState("");

  const [offerTitle, setOfferTitle] = useState("");
  const [offerItems, setOfferItems] = useState<OfferItem[]>([]);

  const [myApproachTitle, setMyApproachTitle] = useState("");
  const [myApproachItems, setMyApproachItems] = useState<ApproachItem[]>([]);

  const [whySub, setWhySub] = useState("");
  const [whyBody, setWhyBody] = useState("");

  const [deskCards, setDeskCards] = useState<DeskCard[]>([]);
  const [deskTitle, setDeskTitle] = useState("");
  const [deskIntro, setDeskIntro] = useState("");

  const [testimonialsTitle, setTestimonialsTitle] = useState("");
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);

  const [ctaTitle, setCtaTitle] = useState("");
  const [ctaText, setCtaText] = useState("");

  const [footerTagline, setFooterTagline] = useState("");
  const [footerSubtagline, setFooterSubtagline] = useState("");

  // About Page Rich Sections Form State
  const [founderTitle, setFounderTitle] = useState("");
  const [founderSub, setFounderSub] = useState("");
  const [founderBioText, setFounderBioText] = useState("");
  const [founderImage, setFounderImage] = useState("");

  const [storyEyebrow, setStoryEyebrow] = useState("");
  const [storyTitle, setStoryTitle] = useState("");
  const [storyParagraphsText, setStoryParagraphsText] = useState("");

  const [approachEyebrow, setApproachEyebrow] = useState("");
  const [approachTitle, setApproachTitle] = useState("");
  const [approachIntro, setApproachIntro] = useState("");
  const [approachPoints, setApproachPoints] = useState<string[]>([]);
  const [approachOutro, setApproachOutro] = useState("");

  const [audienceEyebrow, setAudienceEyebrow] = useState("");
  const [audienceTitle, setAudienceTitle] = useState("");
  const [audienceCards, setAudienceCards] = useState<AudienceCard[]>([]);

  const [beyondEyebrow, setBeyondEyebrow] = useState("");
  const [beyondTitle, setBeyondTitle] = useState("");
  const [beyondParagraphsText, setBeyondParagraphsText] = useState("");

  const [quote, setQuote] = useState("");

  const handleSelectPage = useCallback((page: SitePage) => {
    setShowSubmissions(false);
    setMobilePages(false);
    setSelectedPage(page);
    setContent(hasContent(page.slug) ? getContent(page.slug, page.content) : {});
    setLabel(page.label || "");
    setEyebrow(page.eyebrow || "");
    setTitle(page.title || "");
    setIntro(page.intro || "");
    setImage(page.image || "");
    setImageAlt(page.imageAlt || "");
    setHighlights(page.highlights || []);
    setClosingTitle(page.closingTitle || "");
    setClosingText(page.closingText || "");

    // LitHub Article Fields State
    setAuthor(page.author || "Asma Khan");
    setAuthorRole(page.authorRole || "Founder & Lead Mentor");
    setAuthorImage(page.authorImage || "/asma-khan.png");
    setAuthorBio(
      page.authorBio ||
        "Asma Khan is an English Language and Literature educator, editor, and researcher with a passion for thoughtful learning and meaningful writing."
    );
    setPublishDate(page.publishDate || "July 27, 2026");
    setReadTime(page.readTime || "6 min read");
    setTagsText(page.tags ? page.tags.join(", ") : "");
    setPullquote(page.pullquote || "");
    setPullquote2(page.pullquote2 || "");
    setArticleParagraphsText(
      page.articleParagraphs && page.articleParagraphs.length > 0
        ? page.articleParagraphs.join("\n\n")
        : ""
    );

    // Home Page Sections State
    setStudioEyebrow(page.studioEyebrow || "About the Studio");
    setStudioTitle(page.studioTitle || "More Than Tutoring");
    setStudioParagraphsText(
      page.studioParagraphs && page.studioParagraphs.length > 0
        ? page.studioParagraphs.join("\n\n")
        : "Literature Edit was created with the belief that education should cultivate independent thinkers rather than simply prepare students for examinations.\n\nEvery lesson is designed to encourage close reading, thoughtful discussion, and purposeful writing. Beyond the classroom, the studio offers editorial support, university guidance, and research mentoring—helping learners become articulate readers, confident writers, and critical thinkers."
    );

    setOfferTitle(page.offerTitle || "What I Offer");
    setOfferItems(
      page.offerItems || [
        {
          title: "Cambridge & IB English",
          description:
            "Personalised support for IGCSE, IB, AS & A Level English Language and Literature, focused on analytical reading, structured writing, and examination success.",
          link: "/programmes",
          image: "/Cambridge IB English.webp",
        },
        {
          title: "Editorial Services",
          description:
            "Developmental editing, academic editing, proofreading, content review, and manuscript feedback for students, researchers, and writers.",
          link: "/editorial-services",
          image: "/Editorial Services.webp",
        },
        {
          title: "University Applications",
          description:
            "Personal statements, college essays, interview preparation, Extended Essays, Internal Assessments, and academic writing guidance.",
          link: "/university-mentorship",
          image: "/University Application (1).webp",
        },
        {
          title: "Research & Academic Writing",
          description:
            "Research mentoring, essay planning, source evaluation, and academic writing support for school and university learners.",
          link: "/academic-writing",
          image: "/Research.png from Squoosh.webp",
        },
      ]
    );

    setMyApproachTitle(page.myApproachTitle || "My Approach");
    setMyApproachItems(
      page.myApproachItems || [
        {
          title: "Personalised",
          description:
            "Every learner brings a different perspective, pace, and goal. Lessons are designed around individual strengths while building lasting confidence.",
          image: "/personalised-mentorship.webp",
        },
        {
          title: "Rigorous",
          description:
            "Academic excellence is achieved through consistency, careful feedback, and meaningful engagement—not memorisation.",
          image: "/academic-excellence.webp",
        },
        {
          title: "Thoughtful",
          description:
            "Students are encouraged to question, analyse, interpret, and communicate ideas with clarity.",
          image: "/critikal-thinking.webp",
        },
        {
          title: "Beyond the Classroom",
          description:
            "The aim isn't simply better grades—it's developing readers and writers who continue learning long after the examination ends.",
          image: "/editorial-precision.webp",
        },
      ]
    );

    setWhySub(page.whySub || "Because language shapes the way we understand the world.");
    setWhyBody(
      page.whyBody ||
        "Here, literature is explored not only as a subject, but as a way of thinking. Every lesson, editorial project, and mentoring session is guided by patience, precision, and an enduring appreciation for ideas."
    );

    setDeskCards(page.deskCards || []);
    setDeskTitle(page.deskTitle || "From the Literary Desk");
    setDeskIntro(
      page.deskIntro ||
        "A space for essays, reflections, reading recommendations, and conversations about literature, language, and culture."
    );

    setTestimonialsTitle(page.testimonialsTitle || "A Few Words from Students");
    setTestimonials(
      page.testimonials || [
        {
          quote:
            "Asma made literature feel less like an examination subject and more like something worth returning to.",
          author: "Student",
        },
      ]
    );

    setCtaTitle(page.ctaTitle || "Ready to Begin?");
    setCtaText(
      page.ctaText ||
        "Whether you're preparing for examinations, refining your writing, or seeking long-term academic mentorship, I'd be delighted to work with you."
    );

    setFooterTagline(page.footerTagline || "A Literary Studio for Readers, Writers & Thinkers.");
    setFooterSubtagline(
      page.footerSubtagline ||
        "IGCSE • IB • AS & A Level • University Mentorship • Editorial Services"
    );

    // About sections state population
    setFounderTitle(page.founderTitle || "Meet Asma Khan");
    setFounderSub(page.founderSub || "Founder & Lead Mentor");
    setFounderBioText(
      page.founderBio && page.founderBio.length > 0
        ? page.founderBio.join("\n\n")
        : "Literature Edit was founded by Asma Khan, an English Language and Literature educator, editor, and researcher with a passion for thoughtful learning and meaningful writing.\n\nWith experience spanning international curricula, academic mentoring, publishing, and editorial work, she has worked with students, researchers, and writers across different stages of their academic and creative journeys. Her teaching combines close reading, critical inquiry, and structured writing to help learners develop confidence, clarity, and intellectual independence.\n\nWhat began as a commitment to helping students move beyond memorisation has grown into a literary studio dedicated to nurturing readers, writers, and thinkers."
    );
    setFounderImage(
      page.founderImage && page.founderImage !== "/asma-khan.png"
        ? page.founderImage
        : page.image && page.image !== "/asma-khan.png"
        ? page.image
        : "/about.webp"
    );

    setStoryEyebrow(page.storyEyebrow || "The Story Behind Literature Edit");
    setStoryTitle(page.storyTitle || "Why Literature Edit?");
    setStoryParagraphsText(
      page.storyParagraphs && page.storyParagraphs.length > 0
        ? page.storyParagraphs.join("\n\n")
        : "Literature Edit was created from a simple belief: that literature is more than an academic subject—it is a way of understanding people, ideas, and the world around us.\n\nIn a learning environment often focused on examinations and model answers, Literature Edit offers a different approach. Here, students are encouraged to question, analyse, interpret, and write with originality. Every lesson is designed to cultivate curiosity, strengthen communication, and inspire a lifelong engagement with language and literature.\n\nAs the studio evolved, it expanded beyond teaching to include editorial services, academic research support, and writing mentorship, bringing together education and publishing under one roof."
    );

    setApproachEyebrow(page.approachEyebrow || "What Makes Us Different");
    setApproachTitle(page.approachTitle || "Our Approach");
    setApproachIntro(
      page.approachIntro ||
        "Every learner arrives with different strengths, challenges, and ambitions. Our teaching is designed around the individual rather than a fixed curriculum."
    );
    setApproachPoints(
      page.approachPoints || [
        "Close reading of literary and non-literary texts",
        "Guided discussions that develop analytical thinking",
        "Personalised writing workshops with detailed feedback",
        "Research-based learning beyond examination requirements",
        "Structured preparation for international curricula and university writing",
      ]
    );
    setApproachOutro(
      page.approachOutro ||
        "Our goal extends beyond examination success. We aim to help students become confident readers, articulate writers, and independent thinkers."
    );

    setAudienceEyebrow(page.audienceEyebrow || "Who We Work With");
    setAudienceTitle(page.audienceTitle || "Learners We Support");
    setAudienceCards(
      page.audienceCards || [
        {
          title: "School Students",
          subtitle: "IGCSE • IB • AS & A Level • ICSE • CBSE",
          description: "Structured preparation and textual analysis across international curricula.",
        },
        {
          title: "University Students",
          subtitle: "Academic Writing & Research",
          description: "Academic writing, dissertations, literary research, presentations.",
        },
        {
          title: "Researchers",
          subtitle: "Publication & Scholarly Support",
          description: "Editing, publication support, literature reviews, scholarly writing.",
        },
        {
          title: "Writers",
          subtitle: "Editorial & Manuscript Review",
          description: "Developmental editing, proofreading, manuscript feedback.",
        },
      ]
    );

    setBeyondEyebrow(page.beyondEyebrow || "Beyond Teaching");
    setBeyondTitle(page.beyondTitle || "More Than a Classroom");
    setBeyondParagraphsText(
      page.beyondParagraphs && page.beyondParagraphs.length > 0
        ? page.beyondParagraphs.join("\n\n")
        : "Literature Edit combines academic teaching with professional editorial experience.\n\nAlongside our educational programmes, we support writers, researchers, and institutions through editorial services including manuscript editing, academic proofreading, content development, and research guidance.\n\nThis integration of teaching and publishing allows students to learn from the perspective of both an educator and an editor—understanding not only how great writing is analysed, but how it is refined and brought to life.\n\nWhether you're preparing for international examinations, writing your first dissertation, editing a manuscript, or simply hoping to become a stronger reader and writer, Literature Edit is a place where thoughtful learning is valued above hurried achievement.\n\nWe invite you to join a community built on curiosity, precision, and a genuine love for language."
    );

    setQuote(
      page.quote ||
        "The purpose of literature is not merely to teach us what to think, but to help us discover how to think."
    );

    setSaveStatus(null);
    setDirty(false);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const choosePage = (page: SitePage) => {
    // Returning to the open page (for example from the inbox) keeps edits in progress.
    if (page.slug === selectedPage?.slug) {
      setShowSubmissions(false);
      setMobilePages(false);
      return;
    }
    if (dirty && !window.confirm("You have unsaved changes on this page. Discard them?")) return;
    handleSelectPage(page);
  };

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/admin/pages", { signal: controller.signal, cache: "no-store" });
        if (response.status === 401) { router.replace("/admin/login"); return; }
        if (!response.ok) throw new Error("Unable to load pages. Please reload to try again.");
        const data: SitePage[] = await response.json();
        setPages(data);
        if (data.length) handleSelectPage(data[0]);
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : "Unable to load pages");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [router, handleSelectPage]);

  // Upload and remove both publish the picture straight away.
  const publishImage = async (field: ImageTarget, getUrl: () => Promise<string>, success: string) => {
    if (!selectedPage || uploading || saving) return;
    const slug = selectedPage.slug;
    setUploading(true);
    setSaveStatus(null);
    try {
      const url = await getUrl();
      const response = await fetch("/api/admin/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, [field]: url }),
      });
      if (response.status === 401) throw new Error(SESSION_EXPIRED);
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "The image could not be saved to the page. Please try again.");
      }

      setPages(previous => previous.map(page => page.slug === slug ? { ...page, [field]: url } : page));
      setSelectedPage(previous => previous?.slug === slug ? { ...previous, [field]: url } : previous);
      router.refresh();
      ({ image: setImage, founderImage: setFounderImage, authorImage: setAuthorImage })[field](url);
      setSaveStatus({ type: "success", msg: success });
    } catch (err: unknown) {
      setSaveStatus({ type: "error", msg: err instanceof Error ? err.message : "The image could not be saved" });
    } finally {
      setUploading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: ImageTarget) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    await publishImage(field, () => uploadImage(file), "Image saved to the page successfully!");
    input.value = "";
  };

  const removeButton = (field: ImageTarget, current: string, name: string) => {
    if (!selectedPage) return null;
    const original = defaultImage(selectedPage.slug, field);
    if (!current || current === original) return null;
    return <button
      type="button"
      aria-label={`Remove ${name}`}
      disabled={uploading || saving}
      onClick={() => publishImage(field, async () => original, "Image removed. The default picture is showing again.")}
      className="block mt-2 text-sm text-[#9E3E26] underline disabled:opacity-50"
    >Remove image</button>;
  };

  const handleTestimonialChange = (index: number, key: keyof TestimonialItem, value: string) => {
    const updated = [...testimonials];
    updated[index] = { ...updated[index], [key]: value };
    setTestimonials(updated);
  };

  const addTestimonial = () => {
    setTestimonials([...testimonials, { quote: "", author: "Student" }]);
  };

  const removeTestimonial = (index: number) => {
    setTestimonials(testimonials.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPage || uploading || saving) return;

    setSaving(true);
    // Cleared up front so edits typed while the request is running still count as unsaved.
    setDirty(false);
    setSaveStatus(null);

    const sections = editableSections(selectedPage.slug);
    const payload: Partial<SitePage> & { slug: string } = { slug: selectedPage.slug, intro };
    // The home page tab title has its own field, under "Search listing".
    if (selectedPage.slug !== "home") payload.label = label;
    if (hasContent(selectedPage.slug)) payload.content = content;
    if (sections.title) payload.title = title;
    if (sections.eyebrow) payload.eyebrow = eyebrow;
    if (sections.heroImage) Object.assign(payload, { image, imageAlt });
    if (sections.highlightsAndClosing) Object.assign(payload, { highlights, closingTitle, closingText });
    if (sections.body) payload.articleParagraphs = splitParagraphs(articleParagraphsText);
    if (sections.articleDetails) {
      Object.assign(payload, {
        author, authorRole, authorImage, authorBio, publishDate, readTime, pullquote, pullquote2,
        tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      });
    }

    if (selectedPage.slug === "home") {
      payload.studioTitle = studioTitle;
      payload.studioEyebrow = studioEyebrow;
      payload.studioParagraphs = splitParagraphs(studioParagraphsText);

      payload.offerTitle = offerTitle;
      payload.offerItems = offerItems;

      payload.myApproachTitle = myApproachTitle;
      payload.myApproachItems = myApproachItems;

      payload.whySub = whySub;
      payload.whyBody = whyBody;

      payload.deskTitle = deskTitle;
      payload.deskIntro = deskIntro;
      payload.deskCards = deskCards;

      payload.testimonialsTitle = testimonialsTitle;
      payload.testimonials = testimonials;

      payload.ctaTitle = ctaTitle;
      payload.ctaText = ctaText;

      payload.footerTagline = footerTagline;
      payload.footerSubtagline = footerSubtagline;
    }

    if (selectedPage.slug === "about") {
      payload.founderTitle = founderTitle;
      payload.founderSub = founderSub;
      payload.founderBio = splitParagraphs(founderBioText);
      payload.founderImage = founderImage;

      payload.storyEyebrow = storyEyebrow;
      payload.storyTitle = storyTitle;
      payload.storyParagraphs = splitParagraphs(storyParagraphsText);

      payload.approachEyebrow = approachEyebrow;
      payload.approachTitle = approachTitle;
      payload.approachIntro = approachIntro;
      payload.approachPoints = approachPoints.filter((p) => p.trim() !== "");
      payload.approachOutro = approachOutro;

      payload.audienceEyebrow = audienceEyebrow;
      payload.audienceTitle = audienceTitle;
      payload.audienceCards = audienceCards;

      payload.beyondEyebrow = beyondEyebrow;
      payload.beyondTitle = beyondTitle;
      payload.beyondParagraphs = splitParagraphs(beyondParagraphsText);

      payload.quote = quote;
    }

    try {
      const res = await fetch("/api/admin/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (res.status === 401) throw new Error(SESSION_EXPIRED);
      if (!res.ok) {
        throw new Error(data?.error || "Failed to save page");
      }

      setSaveStatus({ type: "success", msg: "Page content saved successfully!" });

      // Update local pages list
      setPages((previous) => previous.map((p) => (p.slug === payload.slug ? { ...p, ...payload } : p)));
      setSelectedPage((previous) => (previous?.slug === payload.slug ? { ...previous, ...payload } : previous));
    } catch (err: unknown) {
      setDirty(true);
      setSaveStatus({ type: "error", msg: err instanceof Error ? err.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (dirty && !window.confirm("You have unsaved changes on this page. Sign out anyway?")) return;
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error("Unable to sign out. Please try again.");
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      setSaveStatus({ type: "error", msg: err instanceof Error ? err.message : "Unable to sign out" });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#FAF6F0] justify-center items-center font-display text-xl text-[#9E3E26]">
        Loading dashboard...
      </div>
    );
  }

  const sections = editableSections(selectedPage?.slug ?? "");
  const isHomePage = sections.isHome;
  const isAboutPage = sections.isAbout;

  return (
    <div className="flex flex-col md:flex-row h-dvh bg-[#FAF6F0] relative overflow-hidden">
      {/* Background texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-0 opacity-15"
        style={{
          backgroundImage: "url('/bg.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />
      {/* Sidebar - Pages list */}
      <aside className={`${mobilePages ? "h-[45dvh]" : "h-auto"} md:h-full w-full md:w-64 overflow-y-auto bg-[#FAF6F0]/90 backdrop-blur-sm border-r border-[#2E2522]/10 p-6 flex flex-col justify-between relative z-10 shrink-0`}>
        <button type="button" className="md:hidden text-left text-[#9E3E26]" aria-expanded={mobilePages} onClick={() => setMobilePages(open => !open)}>Choose a page</button>
        <div className={mobilePages ? "" : "hidden md:block"}>
          {/* Brand */}
          <div className="flex items-center gap-3 mb-8">
            <svg className="w-5 h-5 text-[#9E3E26]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2v20M2 12h20M5 5l14 14M5 19L19 5" strokeLinecap="round" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
            <span className="font-sans font-black text-base tracking-[0.15em] text-[#9E3E26] uppercase">
              Edit Admin
            </span>
          </div>

          <h2 className="text-[10px] font-sans font-black text-[#2E2522]/60 mb-4">
            Pages
          </h2>
          <button type="button" className="mb-4 text-sm text-[#9E3E26]" onClick={() => { setShowSubmissions(true); setMobilePages(false); }}>Inquiries &amp; subscribers</button>
          <nav className="space-y-1">
            {pages.map((page) => (
              <button
                key={page.slug}
                disabled={uploading || saving}
                onClick={() => choosePage(page)}
                className={`w-full text-left px-4 py-2.5 rounded font-serif-body font-bold text-sm transition-colors ${
                  selectedPage?.slug === page.slug
                    ? "bg-[#9E3E26] text-[#FAF6F0]"
                    : "text-[#2E2522] hover:bg-[#2E2522]/5"
                }`}
              >
                {page.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-[#2E2522]/10 mt-6">
          <button
            onClick={handleLogout}
            className="w-full py-2 border border-[#9E3E26]/40 hover:bg-[#9E3E26] hover:text-[#FAF6F0] text-[#9E3E26] transition-colors rounded text-xs font-display font-bold tracking-[0.18em] uppercase"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content - Page form */}
      <main className="flex-1 min-h-0 min-w-0 md:h-full overflow-y-auto p-6 md:p-10 max-w-5xl relative z-10">
        {loadError && <p role="alert" className="text-[#9E3E26]">{loadError}</p>}
        <button type="button" className="md:hidden mb-4 text-sm text-[#9E3E26]" onClick={() => setShowSubmissions(value => !value)}>{showSubmissions ? "Back to editor" : "Inquiries & subscribers"}</button>
        {showSubmissions ? <Submissions /> : selectedPage ? (
          <div>
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-[#2E2522]/10">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#2E2522]">
                  Edit: {selectedPage.label}
                </h1>
                <p className="font-serif-body text-[#2E2522]/60 text-xs italic mt-1">
                  Slug: /{selectedPage.slug === "home" ? "" : selectedPage.slug}
                </p>
              </div>

              <Link
                href={selectedPage.slug === "home" ? "/" : `/${selectedPage.slug}`}
                target="_blank"
                className="px-4 py-2 border border-[#2E2522]/30 hover:border-[#2E2522] hover:bg-[#2E2522] hover:text-[#FAF6F0] text-xs font-sans font-black transition-all rounded"
              >
                View Live Page
              </Link>
            </div>

            {saveStatus && (
              <div
                role={saveStatus.type === "success" ? "status" : "alert"}
                className={`sticky top-0 z-20 shadow-sm mb-6 p-4 rounded text-xs font-serif-body border-l-4 ${
                  saveStatus.type === "success"
                    ? "bg-green-50 border-green-500 text-green-700"
                    : "bg-red-50 border-red-500 text-red-700"
                }`}
              >
                {saveStatus.msg}
              </div>
            )}

            <form
              onSubmit={handleSave}
              // Uploads save themselves; every other field, and Add/Remove buttons, need a save.
              onChange={(e) => { if (!(e.target as HTMLElement).matches("input[type=file]")) setDirty(true); }}
              onClick={(e) => { if ((e.target as HTMLElement).closest('button[type="button"]')) setDirty(true); }}
              className="space-y-8"
            >
              {/* Header & Hero Text Content */}
              <div className="bg-[#FAF6F0] border border-[#2E2522]/10 rounded-lg p-6 space-y-6">
                <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2">
                  Hero Section
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {selectedPage.slug !== "home" && <div>
                    <label htmlFor="admin-input-672" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                      Page Name (admin list & browser tab)
                    </label>
                    <input id="admin-input-672"
                      type="text"
                      required
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                    />
                  </div>}

                  {sections.eyebrow && <div>
                    <label htmlFor="admin-input-685" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                      Eyebrow / Subtitle Accent
                    </label>
                    <input id="admin-input-685"
                      type="text"
                      value={eyebrow}
                      onChange={(e) => setEyebrow(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                    />
                  </div>}
                </div>

                {sections.title && <div>
                  <label htmlFor="admin-input-698" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                    Hero Title
                  </label>
                  <input id="admin-input-698"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                  />
                </div>}

                <div>
                  <label htmlFor="admin-input-711" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                    {isAboutPage ? "Search Description" : "Hero Introductory / Overview Text"}
                  </label>
                  <textarea id="admin-input-711"
                    rows={4}
                    required
                    value={intro}
                    onChange={(e) => setIntro(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                  />
                </div>
              </div>

              {/* LITHUB ARTICLE CONTENT & DETAILS (FOR ALL DETAIL PAGES) */}
              {sections.body && (
                <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                  <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                    LitHub Article Content & Details
                  </h3>

                  {sections.articleDetails && <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="admin-input-733" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Author Name
                      </label>
                      <input id="admin-input-733"
                        type="text"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                    <div>
                      <label htmlFor="admin-input-744" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Author Role / Subtitle
                      </label>
                      <input id="admin-input-744"
                        type="text"
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="admin-input-758" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Publish Date
                      </label>
                      <input id="admin-input-758"
                        type="text"
                        value={publishDate}
                        onChange={(e) => setPublishDate(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                    <div>
                      <label htmlFor="admin-input-769" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Read Time (e.g. 5 min read)
                      </label>
                      <input id="admin-input-769"
                        type="text"
                        value={readTime}
                        onChange={(e) => setReadTime(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="admin-input-782" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                      Author Avatar Image Path / URL
                    </label>
                    <input id="admin-input-782"
                      type="text"
                      value={authorImage}
                      onChange={(e) => setAuthorImage(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                    />
                    <label className="block text-xs mt-3">Upload author avatar<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" disabled={uploading || saving} onChange={e => handleImageUpload(e, "authorImage")} className="block w-full mt-2" /></label>
                    {removeButton("authorImage", authorImage, "author avatar")}
                  </div>

                  <div>
                    <label htmlFor="admin-input-795" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                      Author Biography Text
                    </label>
                    <textarea id="admin-input-795"
                      rows={3}
                      value={authorBio}
                      onChange={(e) => setAuthorBio(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-input-807" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                      Article Tags (Comma-separated)
                    </label>
                    <input id="admin-input-807"
                      type="text"
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                      placeholder="e.g. IB English, Cambridge IGCSE, Close Reading"
                      className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-input-820" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                      Primary Pullquote (Red Border Quote)
                    </label>
                    <textarea id="admin-input-820"
                      rows={2}
                      value={pullquote}
                      onChange={(e) => setPullquote(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-input-832" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                      Secondary Pullquote
                    </label>
                    <textarea id="admin-input-832"
                      rows={2}
                      value={pullquote2}
                      onChange={(e) => setPullquote2(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                    />
                  </div>
                  </>}

                  <div>
                    <label htmlFor="admin-input-844" className="block text-[10px] font-sans font-black text-[#9E3E26] mb-2 uppercase tracking-wider font-bold">
                      Full Article Body Paragraphs (leave a blank line between paragraphs)
                    </label>
                    <textarea id="admin-input-844"
                      rows={10}
                      value={articleParagraphsText}
                      onChange={(e) => setArticleParagraphsText(e.target.value)}
                      placeholder="First paragraph (shown with a large drop cap)"
                      className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                    />
                  </div>
                </div>
              )}

              {/* SPECIAL SECTIONS FOR HOME PAGE */}
              {isHomePage && (
                <>
                  {/* Section 2: More Than Tutoring */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 2 — More Than Tutoring
                    </h3>

                    <div>
                      <label htmlFor="admin-input-868" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Section Title
                      </label>
                      <input id="admin-input-868"
                        type="text"
                        value={studioTitle}
                        onChange={(e) => setStudioTitle(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-input-880" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Paragraphs (Separate paragraphs with double newlines)
                      </label>
                      <textarea id="admin-input-880"
                        rows={5}
                        value={studioParagraphsText}
                        onChange={(e) => setStudioParagraphsText(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>

                  {/* Section 3: What I Offer */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 3 — What I Offer
                    </h3>

                    <div>
                      <label htmlFor="admin-input-899" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Section Title
                      </label>
                      <input id="admin-input-899"
                        type="text"
                        value={offerTitle}
                        onChange={(e) => setOfferTitle(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <ListEditor title="Offer cards" items={offerItems} onChange={edit(setOfferItems)} empty={{ title: "", description: "", link: "", image: "" }} fields={[{ key: "title", label: "Title" }, { key: "description", label: "Description", multiline: true }, { key: "link", label: "Link" }, { key: "image", label: "Image URL" }]} />
                  </div>

                  {/* Section 4: My Approach */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 4 — My Approach
                    </h3>

                    <div>
                      <label htmlFor="admin-input-942" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Approach Section Title
                      </label>
                      <input id="admin-input-942"
                        type="text"
                        value={myApproachTitle}
                        onChange={(e) => setMyApproachTitle(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <ListEditor title="Approach cards" items={myApproachItems} onChange={edit(setMyApproachItems)} empty={{ title: "", description: "", image: "" }} fields={[{ key: "title", label: "Title" }, { key: "description", label: "Description", multiline: true }, { key: "image", label: "Image URL" }]} />
                  </div>

                  {/* Section 5: Why Literature Edit? */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 5 — Why Literature Edit?
                    </h3>

                    <div>
                      <label htmlFor="admin-input-985" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Subtitle / Tagline
                      </label>
                      <input id="admin-input-985"
                        type="text"
                        value={whySub}
                        onChange={(e) => setWhySub(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-input-997" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Section 5 Body Text
                      </label>
                      <textarea id="admin-input-997"
                        rows={3}
                        value={whyBody}
                        onChange={(e) => setWhyBody(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>

                  {/* Section 6: From the Literary Desk */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 6 — From the Literary Desk
                    </h3>

                    <div>
                      <label htmlFor="admin-input-1016" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Section Title
                      </label>
                      <input id="admin-input-1016"
                        type="text"
                        value={deskTitle}
                        onChange={(e) => setDeskTitle(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-input-1028" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Desk Overview Intro
                      </label>
                      <textarea id="admin-input-1028"
                        rows={2}
                        value={deskIntro}
                        onChange={(e) => setDeskIntro(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>

                  {/* Section 7: A Few Words from Students */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <div className="flex justify-between items-center border-b border-[#2E2522]/10 pb-2">
                      <h3 className="font-sans text-xs font-black text-[#9E3E26] uppercase tracking-wider">
                        Section 7 — A Few Words from Students (Testimonials)
                      </h3>
                      <button
                        type="button"
                        onClick={addTestimonial}
                        className="text-xs font-display font-bold text-[#9E3E26] uppercase"
                      >
                        + Add Testimonial
                      </button>
                    </div>

                    <div>
                      <label htmlFor="admin-input-1056" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Testimonials Section Title
                      </label>
                      <input id="admin-input-1056"
                        type="text"
                        value={testimonialsTitle}
                        onChange={(e) => setTestimonialsTitle(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <div className="space-y-4">
                      {testimonials.map((t, idx) => (
                        <div key={idx} className="relative p-4 border border-[#2E2522]/15 rounded bg-white space-y-3">
                          <button
                            type="button"
                            onClick={() => removeTestimonial(idx)}
                            className="absolute top-2 right-2 text-xs text-red-500 hover:text-red-700"
                          >
                            Remove
                          </button>
                          <div>
                            <label htmlFor={`admin-input-1078-${idx}`} className="block text-[9px] font-sans font-black text-[#2E2522]/80 mb-1">
                              Student Quote
                            </label>
                            <textarea id={`admin-input-1078-${idx}`}
                              rows={2}
                              value={t.quote}
                              onChange={(e) => handleTestimonialChange(idx, "quote", e.target.value)}
                              className="w-full px-3 py-1.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-xs rounded"
                            />
                          </div>
                          <div>
                            <label htmlFor={`admin-input-1089-${idx}`} className="block text-[9px] font-sans font-black text-[#2E2522]/80 mb-1">
                              Author Credit / Role
                            </label>
                            <input id={`admin-input-1089-${idx}`}
                              type="text"
                              value={t.author}
                              onChange={(e) => handleTestimonialChange(idx, "author", e.target.value)}
                              className="w-full px-3 py-1.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-xs rounded"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Final CTA & Footer Tagline */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Final CTA &amp; Footer Branding
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="admin-input-1112" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Final CTA Title
                        </label>
                        <input id="admin-input-1112"
                          type="text"
                          value={ctaTitle}
                          onChange={(e) => setCtaTitle(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-input-1123" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Footer Main Tagline
                        </label>
                        <input id="admin-input-1123"
                          type="text"
                          value={footerTagline}
                          onChange={(e) => setFooterTagline(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-input-1136" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Final CTA Body Text
                      </label>
                      <textarea id="admin-input-1136"
                        rows={2}
                        value={ctaText}
                        onChange={(e) => setCtaText(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-input-1148" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Footer Sub-tagline / Bullet List
                      </label>
                      <input id="admin-input-1148"
                        type="text"
                        value={footerSubtagline}
                        onChange={(e) => setFooterSubtagline(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* SPECIAL SECTIONS FOR ABOUT PAGE */}
              {isAboutPage && (
                <>
                  {/* Section 1: Meet the Founder */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 1 — Meet the Founder
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="admin-input-1173" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Founder Section Title
                        </label>
                        <input id="admin-input-1173"
                          type="text"
                          value={founderTitle}
                          onChange={(e) => setFounderTitle(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-input-1184" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Founder Role / Subtitle
                        </label>
                        <input id="admin-input-1184"
                          type="text"
                          value={founderSub}
                          onChange={(e) => setFounderSub(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-input-1197" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Founder Bio Paragraphs (Separate paragraphs with double newlines)
                      </label>
                      <textarea id="admin-input-1197"
                        rows={6}
                        value={founderBioText}
                        onChange={(e) => setFounderBioText(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-input-1210" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Founder Image URL
                      </label>
                      <div className="flex gap-4 items-center">
                        <input id="admin-input-1210"
                          type="text"
                          value={founderImage}
                          onChange={(e) => setFounderImage(e.target.value)}
                          className="flex-1 px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/gif,image/webp"
                          disabled={uploading || saving}
                          onChange={(e) => handleImageUpload(e, "founderImage")}
                          className="text-xs text-[#2E2522]/80 file:mr-2 file:py-2 file:px-3 file:rounded file:border-0 file:text-xs file:font-display file:font-bold file:bg-[#9E3E26] file:text-[#FAF6F0] cursor-pointer"
                        />
                      </div>
                      {removeButton("founderImage", founderImage, "founder image")}
                    </div>
                  </div>

                  {/* Section 2: The Story Behind Literature Edit */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 2 — The Story Behind Literature Edit
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="admin-input-1238" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Story Eyebrow
                        </label>
                        <input id="admin-input-1238"
                          type="text"
                          value={storyEyebrow}
                          onChange={(e) => setStoryEyebrow(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-input-1249" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Story Section Title
                        </label>
                        <input id="admin-input-1249"
                          type="text"
                          value={storyTitle}
                          onChange={(e) => setStoryTitle(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-input-1262" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Story Paragraphs (Separate paragraphs with double newlines)
                      </label>
                      <textarea id="admin-input-1262"
                        rows={6}
                        value={storyParagraphsText}
                        onChange={(e) => setStoryParagraphsText(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>

                  {/* Section 3: What Makes Us Different */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 3 — What Makes Us Different
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="admin-input-1282" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Approach Eyebrow
                        </label>
                        <input id="admin-input-1282"
                          type="text"
                          value={approachEyebrow}
                          onChange={(e) => setApproachEyebrow(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-input-1293" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Approach Title
                        </label>
                        <input id="admin-input-1293"
                          type="text"
                          value={approachTitle}
                          onChange={(e) => setApproachTitle(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-input-1306" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Approach Intro Text
                      </label>
                      <textarea id="admin-input-1306"
                        rows={2}
                        value={approachIntro}
                        onChange={(e) => setApproachIntro(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-input-1318" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Approach Outro Statement
                      </label>
                      <textarea id="admin-input-1318"
                        rows={2}
                        value={approachOutro}
                        onChange={(e) => setApproachOutro(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>

                  {/* Section 4: Who We Work With */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 4 — Who We Work With
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="admin-input-1338" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Audience Eyebrow
                        </label>
                        <input id="admin-input-1338"
                          type="text"
                          value={audienceEyebrow}
                          onChange={(e) => setAudienceEyebrow(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-input-1349" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Audience Title
                        </label>
                        <input id="admin-input-1349"
                          type="text"
                          value={audienceTitle}
                          onChange={(e) => setAudienceTitle(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 5: Beyond Teaching */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Section 5 — Beyond Teaching
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="admin-input-1370" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Beyond Teaching Eyebrow
                        </label>
                        <input id="admin-input-1370"
                          type="text"
                          value={beyondEyebrow}
                          onChange={(e) => setBeyondEyebrow(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-input-1381" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                          Beyond Teaching Title
                        </label>
                        <input id="admin-input-1381"
                          type="text"
                          value={beyondTitle}
                          onChange={(e) => setBeyondTitle(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-input-1394" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Beyond Teaching Paragraphs (Separate paragraphs with double newlines)
                      </label>
                      <textarea id="admin-input-1394"
                        rows={6}
                        value={beyondParagraphsText}
                        onChange={(e) => setBeyondParagraphsText(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>

                  {/* Section 6: Quote at the End */}
                  <div className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-6">
                    <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2 uppercase tracking-wider">
                      Quote at the End
                    </h3>

                    <div>
                      <label htmlFor="admin-input-1413" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Closing Quote Text
                      </label>
                      <textarea id="admin-input-1413"
                        rows={3}
                        value={quote}
                        onChange={(e) => setQuote(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Image & Asset Management via Cloudinary */}
              {sections.heroImage && <div className="bg-[#FAF6F0] border border-[#2E2522]/10 rounded-lg p-6 space-y-6">
                <h3 className="font-sans text-xs font-black text-[#9E3E26] border-b border-[#2E2522]/10 pb-2">
                  Hero Image & Media (Cloudinary)
                </h3>

                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  {canPreview(image) && (
                    <div className="relative w-48 h-32 overflow-hidden border border-[#2E2522]/10 rounded">
                      <Image
                        fill
                        sizes="192px"
                        src={image}
                        alt="Preview"
                        className="object-cover w-full h-full"
                      />
                    </div>
                  )}

                  <div className="flex-1 space-y-4">
                    <div>
                      <label htmlFor="admin-input-1448" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Image URL
                      </label>
                      <input id="admin-input-1448"
                        type="text"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        placeholder="Cloudinary secure URL"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-input-1461" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Image Alternative Text (SEO & Accessibility)
                      </label>
                      <input id="admin-input-1461"
                        type="text"
                        value={imageAlt}
                        onChange={(e) => setImageAlt(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-[#2E2522]/15 text-[#2E2522] font-serif-body text-sm rounded focus:outline-none focus:border-[#9E3E26]"
                        placeholder="Describe the image"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-input-1474" className="block text-[10px] font-sans font-black text-[#2E2522]/90 mb-2">
                        Upload New Hero Image to Cloudinary
                      </label>
                      <input id="admin-input-1474"
                        type="file"
                        accept="image/png,image/jpeg,image/gif,image/webp"
                        onChange={(e) => handleImageUpload(e, "image")}
                        className="text-xs font-serif-body text-[#2E2522]/80 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs file:font-display file:font-bold file:tracking-wider file:bg-[#9E3E26] file:text-[#FAF6F0] file:hover:bg-[#85321E] cursor-pointer"
                        disabled={uploading || saving}
                      />
                      <p className="mt-2 text-xs font-serif-body text-[#2E2522]/70">PNG, JPEG, GIF or WebP, up to 5 MB. Uploading automatically saves this image to the page.</p>
                      {removeButton("image", image, "hero image")}
                      {uploading && <span className="text-xs italic text-[#9E3E26] ml-2">Updating image...</span>}
                    </div>
                  </div>
                </div>
              </div>}

              {sections.highlightsAndClosing && <>
              <ListEditor title="Highlights" items={highlights} onChange={setHighlights} empty={{ title: "", eyebrow: "", description: "" }} fields={[{ key: "title", label: "Title" }, { key: "eyebrow", label: "Eyebrow" }, { key: "description", label: "Description", multiline: true }]} />
              <section className="space-y-4 border border-[#C5A880]/40 rounded p-6">
                <label className="block">Closing title<input value={closingTitle} onChange={e => setClosingTitle(e.target.value)} className="block w-full p-2 border rounded" /></label>
                <label className="block">Closing text<textarea value={closingText} onChange={e => setClosingText(e.target.value)} className="block w-full p-2 border rounded" /></label>
              </section>
              </>}
              {isHomePage && <>
                <label className="block">Studio eyebrow<input value={studioEyebrow} onChange={e => setStudioEyebrow(e.target.value)} className="block w-full p-2 border rounded" /></label>
                <ListEditor title="Desk cards" items={deskCards} onChange={edit(setDeskCards)} empty={{ label: "", title: "", excerpt: "", image: "", link: "" }} fields={[{ key: "label", label: "Label" }, { key: "title", label: "Title" }, { key: "excerpt", label: "Excerpt", multiline: true }, { key: "image", label: "Image URL" }, { key: "link", label: "Link" }]} />
              </>}
              {isAboutPage && <>
                <div><label htmlFor="admin-approach-points" className="block">Approach points (one per line)</label><textarea id="admin-approach-points" value={approachPoints.join("\n")} onChange={e => setApproachPoints(e.target.value.split("\n"))} rows={5} className="block w-full p-2 border rounded" /></div>
                <ListEditor title="Audience cards" items={audienceCards} onChange={setAudienceCards} empty={{ title: "", subtitle: "", description: "" }} fields={[{ key: "title", label: "Title" }, { key: "subtitle", label: "Subtitle" }, { key: "description", label: "Description", multiline: true }]} />
              </>}

              {hasContent(selectedPage.slug) && <section className="space-y-4">
                <h3 className="font-serif-body text-xl text-[#2E2522]">{isHomePage ? "More home page and site-wide content" : "More page content"}</h3>
                <p className="text-xs">{isHomePage ? "Open a section to edit it. Header, contact details, footer, shared sidebar and article page settings apply across the website." : "Open a section to edit it."}</p>
                <ContentEditor key={selectedPage.slug} slug={selectedPage.slug} content={content} onChange={edit(setContent)} />
              </section>}

              {/* Submit Buttons */}
              <div className="flex justify-end items-center gap-4 pt-4">
                {dirty && <span className="text-xs italic text-[#9E3E26]">Unsaved changes</span>}
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-8 py-4 bg-[#9E3E26] text-[#FAF6F0] hover:bg-[#85321E] transition-colors rounded text-xs font-display font-bold tracking-[0.2em] uppercase disabled:bg-gray-400 cursor-pointer"
                >
                  {saving ? "Saving Changes..." : "Save Page Content"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="text-center font-serif-body italic py-20 text-[#2E2522]/50">
            Select a page from the sidebar to edit its content.
          </div>
        )}
      </main>
    </div>
  );
}
