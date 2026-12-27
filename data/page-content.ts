// Wording, cards and images that each public page shows beyond its basic fields.
// The admin editor and API validation are generated from these shapes, so adding a
// field here makes it editable. These values appear until a page is edited.
//
// Naming matters: keys ending in "image" or "link" get image/link editing and checks.

type Text = string;
type Lines = string[];
type Card = Record<string, Text | Lines>;
export type ContentValue = Text | Lines | Card[];
export type PageContent = Record<string, Record<string, ContentValue>>;

export const contentDefaults = {
  home: {
    searchListing: {
      browserTabTitle: "Literature Edit | Asma Khan's Literary Studio",
      searchDescription: "A literary studio dedicated to thoughtful teaching, editorial excellence, and academic mentorship. For readers, writers, and thinkers.",
    },
    header: {
      announcement: "A LITERARY STUDIO FOR READERS, WRITERS AND THINKERS.",
      menu: [
        { label: "HOME", link: "/" },
        { label: "ABOUT", link: "/about" },
        { label: "LITERARY STUDIO", link: "/programmes" },
        { label: "EDITORIAL SERVICES", link: "/editorial-services" },
        { label: "RESOURCES", link: "/resources" },
        { label: "JOURNAL", link: "/journal" },
        { label: "CONTACT", link: "/contact" },
      ],
    },
    contactDetails: {
      email: "asmakhan@literatureedit.com",
      phone: "+91 8369663562",
      location: "Mumbai, India",
      instagramLink: "https://www.instagram.com/litedit_by_asma/",
      linkedinLink: "https://www.linkedin.com/in/asma-khan-716a39160/",
    },
    hero: {
      badge: "Asma Khan's Literary Studio",
      tags: ["IGCSE & IB English", "Academic Writing & Mentorship", "Editorial Services"],
      primaryButton: "Book a Consultation",
      primaryButtonLink: "/contact",
      secondaryButton: "Explore Programmes",
      secondaryButtonLink: "/programmes",
    },
    studio: {
      image: "/vintage-studio.png",
      imageDescription: "Vintage writing desk with a typewriter, quill and inkwell, open books, and a background bookshelf",
      linkText: "Learn more about Asma",
    },
    whatIOffer: {
      eyebrow: "What We Offer",
      description: "Carefully structured support for students, applicants, and writers who want rigour with a human pulse.",
      cardLinkText: "Learn More",
    },
    approach: {
      eyebrow: "Approach & Guidance",
      description: "A studio shaped by precision, empathy, and the belief that strong writing begins with better attention.",
      whyEyebrow: "Philosophy & Mentorship",
      whyTitle: "Why Literature Edit?",
    },
    literaryDesk: { eyebrow: "The Journal", cardLinkText: "Read More" },
    testimonials: { eyebrow: "Testimonials" },
    closing: { buttonText: "Book a Consultation" },
    footer: {
      brandName: "LITERATURE EDIT",
      navigationTitle: "Navigation",
      navigation: [
        { label: "About", link: "/about" },
        { label: "Literary Studio", link: "/programmes" },
        { label: "Editorial Services", link: "/editorial-services" },
        { label: "Resources", link: "/resources" },
        { label: "Journal", link: "/journal" },
        { label: "Contact", link: "/contact" },
      ],
      programmesTitle: "Programmes",
      programmes: [
        { label: "IGCSE English", link: "/igcse-english" },
        { label: "IB English", link: "/ib-english" },
        { label: "Literature in English", link: "/literature-in-english" },
        { label: "Academic Writing", link: "/academic-writing" },
        { label: "University Mentorship", link: "/university-mentorship" },
      ],
      contactTitle: "Contact",
    },
    sharedSidebar: {
      newsletterTitle: "Lit Hub Daily",
      newsletterSubtitle: "Weekly Curated Insights",
      newsletterText: "Subscribe to receive weekly essays, close reading notes, and academic revision strategies directly in your inbox.",
      pathwaysTitle: "Featured Pathways",
      pathways: [
        {
          title: "Cambridge & IB English",
          link: "/ib-english",
          image: "/Cambridge IB English.webp",
          date: "July 27, 2026",
        },
        {
          title: "Editorial Services",
          link: "/editorial-services",
          image: "/Editorial Services.webp",
          date: "July 26, 2026",
        },
        {
          title: "University Mentorship",
          link: "/university-mentorship",
          image: "/University Application (1).webp",
          date: "July 25, 2026",
        },
        {
          title: "Academic Writing",
          link: "/academic-writing",
          image: "/Research.png from Squoosh.webp",
          date: "July 24, 2026",
        },
      ],
      readsTitle: "Curated Reads",
      reads: [
        { title: "Why We Still Read Literature in an Age of Distraction", link: "/thoughtful-explorations" },
        { title: "Books That Stay With You: A Studio Reading List", link: "/curated-recommendations" },
        { title: "On Writing With Honesty: Moving Beyond Application Clichés", link: "/teaching-reflections" },
      ],
    },
    articlePages: {
      sourceLabel: "Via Literature Edit",
      highlightsTitle: "Article Focus • Highlights",
      tagsTitle: "Article Tags",
      latestTitle: "The Latest",
      latest: [
        {
          title: "Cambridge & IB English",
          category: "PROGRAMME",
          image: "/Cambridge IB English.webp",
          link: "/ib-english",
          excerpt: "Close reading, paper strategies, and examination excellence.",
        },
        {
          title: "Why We Still Read Literature",
          category: "ESSAY",
          image: "/hero-books.png",
          link: "/thoughtful-explorations",
          excerpt: "Slowing down on the page in an age of digital distraction.",
        },
        {
          title: "University Mentorship",
          category: "ADMISSIONS",
          image: "/University Application (1).webp",
          link: "/university-mentorship",
          excerpt: "Personal statements and essays with authentic intellectual voice.",
        },
        {
          title: "Books That Stay With You",
          category: "READING LIST",
          image: "/desk-books.png",
          link: "/curated-recommendations",
          excerpt: "Recommended literature across periods for deep reading.",
        },
      ],
      latestLinkText: "Read More",
      closingButton: "Book a Consultation",
    },
  },
  about: {
    buttons: { storyButton: "Our Story", contactButton: "Get In Touch", closingButton: "Join Our Community" },
    audience: { cardFooterText: "Learn More" },
    beyondTeaching: {
      image: "/vintage-studio.png",
      imageDescription: "Literature Edit Editorial Studio",
      captionTitle: "Editorial Studio & Research",
      captionText: "Where educational clarity meets publishing expertise.",
    },
  },
  programmes: {
    header: { eyebrow: "The Studio" },
    welcome: {
      eyebrow: "Heart of Literature Edit",
      title: "Welcome to The Literary Studio",
      text: "The Literary Studio is the heart of Literature Edit. Designed for readers, writers, researchers, and lifelong learners, our studio brings together personalised education, literary scholarship, and academic mentorship. Whether you're preparing for international examinations, developing research skills, or strengthening your writing, every programme is tailored to help you grow with confidence and clarity.",
    },
    learningPathways: {
      eyebrow: "Curriculum & Mentorship",
      title: "Our Learning Pathways",
      text: "Instead of fixed \"courses,\" we design individual learning pathways tailored to your academic and creative goals.",
      pathways: [
        {
          title: "International English",
          eyebrow: "For students pursuing international curricula",
          description:
            "Comprehensive preparation for international examinations and rigorous textual analysis.",
          idealFor: [
            "Cambridge IGCSE and World Literature",
            "IB Language & Literature",
            "IB Literature",
            "AS & A Level English",
            "University Foundation Programmes",
          ],
          focusAreas: [
            "Literary Analysis",
            "Close Reading",
            "Essay Writing",
            "Critical Thinking",
            "Examination Strategy",
            "Academic Vocabulary",
          ],
          includes: [],
          services: [],
        },
        {
          title: "Literary Foundations",
          eyebrow: "A strong beginning for younger learners (Grades 5–8)",
          description:
            "Designed for students in Grades 5–8, this pathway develops confident reading habits, expressive writing, vocabulary, grammar, and analytical thinking through novels, poetry, and creative texts.",
          focusAreas: [
            "Reading Comprehension",
            "Vocabulary Building",
            "Grammar in Context",
            "Creative Writing",
            "Public Speaking",
            "Critical Reading",
          ],
          idealFor: [],
          includes: [],
          services: [],
        },
        {
          title: "Academic Writing & Research",
          eyebrow: "For university students and aspiring researchers",
          description:
            "Develop the skills required for scholarly writing through structured guidance in research, critical analysis, and academic communication.",
          includes: [
            "Research Papers",
            "Literature Reviews",
            "Dissertations",
            "Essays",
            "Referencing & Citation",
            "Presentation Skills",
          ],
          idealFor: [],
          focusAreas: [],
          services: [],
        },
        {
          title: "University Admissions",
          eyebrow: "Supporting students as they prepare for higher education",
          description:
            "Guidance for crafting compelling application documents and developing a strong academic profile.",
          services: [
            "Personal Statements",
            "Statements of Purpose (SOPs)",
            "Supplemental Essays",
            "Interview Preparation",
            "Academic Profile Development",
          ],
          idealFor: [],
          focusAreas: [],
          includes: [],
        },
        {
          title: "Research Mentorship",
          eyebrow: "For students undertaking independent academic work",
          description:
            "Students receive individual mentorship on topic selection, research methods, source evaluation, structure, and scholarly writing.",
          idealFor: [
            "IB Extended Essay",
            "Theory of Knowledge",
            "IGCSE Global Perspectives",
            "Independent Research Projects",
            "Literary Research",
          ],
          focusAreas: [],
          includes: [],
          services: [],
        },
        {
          title: "Writing Studio",
          eyebrow: "For learners who simply want to become better writers",
          description:
            "Whether you're writing fiction, essays, articles, speeches, or personal projects, this pathway focuses on developing an authentic voice while strengthening structure, style, and expression.",
          focusAreas: [
            "Voice & Style",
            "Narrative Structure",
            "Essay Craft",
            "Reflective Editing",
          ],
          idealFor: [],
          includes: [],
          services: [],
        },
      ],
      buttonText: "Enquire About Pathway",
    },
    howLearningHappens: {
      eyebrow: "Methodology",
      title: "How Learning Happens",
      text: "Every learner receives personalised guidance built around active mentorship and detailed feedback.",
      points: [
        "Personalised learning plans",
        "One-to-one mentoring",
        "Annotated feedback",
        "Writing workshops",
        "Reading discussions",
        "Regular assessments",
        "Individual progress reports",
        "Resource recommendations",
      ],
    },
    audience: {
      eyebrow: "Our Community",
      title: "Who This Studio Is For",
      cards: [
        {
          icon: "📖",
          title: "School Students",
          description: "Grades 5–12 across international curricula.",
        },
        {
          icon: "🎓",
          title: "University Students",
          description: "Academic writing, literary studies, dissertations.",
        },
        {
          icon: "📝",
          title: "Researchers",
          description: "Publication support, editing, scholarly guidance.",
        },
        {
          icon: "✍️",
          title: "Writers",
          description: "Creative and professional writing mentorship.",
        },
      ],
    },
    philosophy: {
      eyebrow: "Our Philosophy",
      title: "Why Study With Literature Edit?",
      pillars: [
        {
          title: "Thoughtful over formulaic",
          description: "We prioritise understanding over memorisation.",
        },
        {
          title: "Personal over standardisation",
          description: "Every learner follows an individual learning journey.",
        },
        {
          title: "Literature beyond examinations",
          description:
            "Our goal is not simply higher grades, but stronger readers, clearer writers, and more confident thinkers.",
        },
      ],
    },
    closingQuote: {
      quote: "Great writing begins with careful reading, and careful reading begins with curiosity.",
      attribution: "Literature Edit",
    },
  },
  "editorial-services": {
    header: {
      sourceLabel: "Via Literature Edit",
      eyebrow: "Editorial Studio & Services",
      details: ["Professional Editing", "Academic Review", "Manuscript Feedback"],
    },
    services: {
      services: [
        {
          title: "Academic Editing & Scholarly Review",
          target: "For students, researchers, and academics",
          badge: "FEATURED SERVICE",
          image: "/Editorial Services.webp",
          weEdit: [
            "Essays",
            "Research Papers",
            "Literature Reviews",
            "Dissertations",
            "Theses",
            "Journal Submissions",
          ],
          focus: [
            "Argument structure & logical spine",
            "Academic tone & scholarly precision",
            "Paragraph coherence & transitions",
            "Citation consistency & bibliography audit",
            "Syntax accuracy & sentence variety",
          ],
        },
        {
          title: "Copy Editing & Prose Polish",
          target: "For polished, professional writing",
          badge: "PROSE & STYLE",
          image: "/desk-essay.png",
          weEdit: [
            "Articles & Essays",
            "Educational Content",
            "Website Copy",
            "Reports & Manuscripts",
          ],
          focus: [
            "Grammar & sentence flow",
            "Word choice & vocabulary tone",
            "Style consistency & rhythm",
            "Elimination of filler & repetition",
          ],
        },
        {
          title: "Final Proofreading & Formatting",
          target: "The final stage before submission or publication",
          badge: "FINAL STAGE",
          image: "/desk-books.png",
          weEdit: [
            "Final Drafts",
            "Published Submissions",
            "Academic Papers",
            "Portfolio Documents",
          ],
          focus: [
            "Spelling & punctuation check",
            "Formatting & margin alignment",
            "Typographical error correction",
            "Footnote & reference validation",
          ],
        },
        {
          title: "Developmental Editing",
          target: "For writers seeking in-depth structural feedback",
          badge: "MANUSCRIPT REVIEW",
          image: "/vintage-studio.png",
          weEdit: [
            "Book Manuscripts",
            "Creative Nonfiction",
            "Personal Essays",
            "Long-Form Articles",
          ],
          focus: [
            "Overall structure & narrative arc",
            "Argument & chapter development",
            "Voice consistency & tone pacing",
            "Comprehensive chapter critique",
          ],
        },
        {
          title: "Admissions & Application Documents",
          target: "High-stakes university & career statements",
          badge: "HIGH-STAKES",
          image: "/University Application (1).webp",
          weEdit: [
            "Statements of Purpose (SOPs)",
            "Personal Statements",
            "Motivation Letters",
            "Scholarship Essays",
          ],
          focus: [
            "Authentic voice audit",
            "Elimination of cliché phrasing",
            "Strategic narrative positioning",
            "Word count compliance",
          ],
        },
      ],
      featuredButton: "Inquire About Academic Editing",
      cardLinkText: "Inquire Service",
    },
    process: {
      eyebrow: "Our Workflow",
      title: "The Editorial Process",
      steps: [
        {
          title: "Review",
          description: "Understanding your document goals, target audience, and academic criteria.",
        },
        {
          title: "Edit",
          description: "Improving clarity, structure, academic tone, syntax, and sentence flow.",
        },
        {
          title: "Refine",
          description: "Line-by-line feedback, marginal comments, and track-changes edits that strengthen your voice.",
        },
        {
          title: "Deliver",
          description: "A polished, submission-ready document accompanied by an editor's summary note.",
        },
      ],
    },
    sidebar: { title: "Core Editorial Services", services: [
        {
          title: "Academic Editing",
          badge: "FEATURED",
          image: "/Editorial Services.webp",
        },
        {
          title: "Copy Editing & Style",
          badge: "PROSE",
          image: "/desk-essay.png",
        },
        {
          title: "Final Proofreading",
          badge: "FINAL",
          image: "/desk-books.png",
        },
        {
          title: "Developmental Editing",
          badge: "MANUSCRIPT",
          image: "/vintage-studio.png",
        },
      ] },
    closing: {
      eyebrow: "Submit Your Document",
      title: "Ready to Refine Your Writing?",
      text: "Share your manuscript, document type, and deadline with us for a custom editorial review and timeline.",
      buttonText: "Submit Document for Review",
    },
  },
  resources: {
    header: {
      sourceLabel: "Via Literature Edit",
      eyebrow: "Resource Library & Toolkits",
      details: ["Curated By Asma Khan", "Updated Regularly", "Free Studio Materials"],
    },
    resources: {
      author: "Asma Khan",
      resources: [
        {
          title: "Curated Reading Lists & Text Pairings",
          badge: "STUDIO LIBRARY",
          description:
            "Considered booklists and thematic text pairings designed to expand intellectual range and introduce classic and modern literary traditions.",
          image: "/books.webp",
          date: "July 27, 2026",
          deliverables: [
            "Age & level-appropriate list mappings",
            "Genre and period reference guides",
            "Text pairing & thematic guides",
            "Active annotation reference sheets",
          ],
        },
        {
          title: "Essay & Writing Frameworks",
          badge: "ACADEMIC WRITING",
          description:
            "Practical outlines, paragraph templates, thesis-writing worksheets, and syntax prompts that organize arguments without flattening writerly voice.",
          image: "/desk-essay.png",
          date: "July 26, 2026",
          deliverables: [
            "Thesis mapping & logic prompts",
            "Transition & paragraph layouts",
            "Unseen poetry annotation checklists",
            "Self-editing and proofing checklist",
          ],
        },
        {
          title: "Application & Portfolio Reflection Prompts",
          badge: "UNIVERSITY MENTORSHIP",
          description:
            "Self-reflection questionnaires and prompt worksheets that help students extract unique personal details for university statements and writing portfolios.",
          image: "/University Application (1).webp",
          date: "July 25, 2026",
          deliverables: [
            "Core personal statement questionnaires",
            "Oxbridge/Ivy reading log templates",
            "Academic interest exploration prompts",
            "Interview mindset reference sheets",
          ],
        },
        {
          title: "Close Reading & Micro-Textual Analysis Guide",
          badge: "TEACHING TOOLKIT",
          description:
            "A step-by-step analytical framework for unpacking poetic meter, prose rhythm, characterization, and narrative structure across school and university contexts.",
          image: "/desk-studio.png",
          date: "July 24, 2026",
          deliverables: [
            "Micro-textual annotation keys",
            "Structural turn analysis guides",
            "Rhetorical device reference sheets",
            "Sample candidate exemplar commentary",
          ],
        },
      ],
      featuredListTitle: "Included Materials & Toolkits",
      cardListTitle: "Key Deliverables",
      featuredButton: "Request Resource Access",
      cardLinkText: "Request Access",
    },
    designPrinciples: {
      eyebrow: "Our Methodology",
      title: "How We Design Materials",
      principles: [
        { title: "Invite Practice", description: "Built to be printed, marked up, and returned to during real writing.", image: "/personalised-mentorship.webp" },
        { title: "Depth Over Shortcuts", description: "Prompts target deep thinking and genuine intellectual identity.", image: "/academic-excellence.webp" },
        { title: "Writerly Autonomy", description: "Structures make ideas visible while leaving authorial ownership in student hands.", image: "/critikal-thinking.webp" },
      ],
    },
    closing: {
      eyebrow: "Access Resources & Handouts",
      title: "Resources should invite practice",
      text: "Reach out to request custom handouts, reading logs, or details of our academic writing outlines. We add fresh materials each term.",
      buttonText: "Request Access",
    },
  },
  journal: {
    header: {
      sourceLabel: "Via Literature Edit",
      eyebrow: "Bookmarks & Reviews",
      details: ["Curated Essays & Reviews", "By Asma Khan", "Literary Studio Desk"],
    },
    entries: {
      featuredAuthor: "Asma Khan",
      featuredQuote: "Literature is not a passive pastime; it is a discipline of attention. In an age of algorithmic noise, close reading reclaims patience on the page.",
      entries: [
        {
          badge: "★ RAVE REVIEW",
          title: "Why We Still Read Literature in an Age of Distraction",
          link: "/thoughtful-explorations",
          description:
            "A critical reflection on why long-form stories and close reading remain one of the deepest ways to cultivate sustained attention, empathy, and intellectual independence.",
          image: "/hero-books.png",
          date: "July 27, 2026",
          readTime: "6 min read",
          points: [
            "Stories as cognitive attention gyms",
            "How narrative builds deep empathy",
            "Resisting the shortcuts of speed-reading",
            "Reclaiming patience on the page",
          ],
        },
        {
          badge: "POSITIVE",
          title: "Books That Stay With You: A Studio Reading List",
          link: "/curated-recommendations",
          description:
            "A considered library list of recommended books across periods and genres that leave a lasting mark on young minds and mature scholars alike.",
          image: "/books.webp",
          date: "July 26, 2026",
          readTime: "8 min read",
          points: [
            "Classical prose & poetry selections",
            "Hidden modern literary masterpieces",
            "Diverse global voices & perspectives",
            "Annotated commentary on select works",
          ],
        },
        {
          badge: "EDITORIAL NOTE",
          title: "On Writing With Honesty: Moving Beyond Application Clichés",
          link: "/teaching-reflections",
          description:
            "An editorial perspective on how vulnerability, rigorous structure, and authentic voice meet on the personal statement and college essay page.",
          image: "/vintage-studio.png",
          date: "July 25, 2026",
          readTime: "5 min read",
          points: [
            "Moving past typical application clichés",
            "The vulnerability-structure equilibrium",
            "Draft-revision rhythms that work",
            "Auditing for authentic writerly voice",
          ],
        },
      ],
      featuredListTitle: "Key Essay Themes & Takeaways",
      cardListTitle: "Key Points",
      featuredButton: "Read Full Journal Essay",
      cardLinkText: "Read Review / Essay",
    },
    sidebar: { title: "Top Reviewed Essays", essays: [
        {
          title: "Why We Still Read Literature",
          badge: "★ RAVE",
          link: "/thoughtful-explorations",
          image: "/hero-books.png",
        },
        {
          title: "Books That Stay With You",
          badge: "POSITIVE",
          link: "/curated-recommendations",
          image: "/books.webp",
        },
        {
          title: "On Writing With Honesty",
          badge: "STUDIO NOTE",
          link: "/teaching-reflections",
          image: "/vintage-studio.png",
        },
      ] },
    closing: {
      eyebrow: "A Journal is a Thinking Room",
      title: "Reflections on Literature & Writing",
      text: "Expect reflections that are practical enough for students and expansive enough for readers who simply love language. Sign up for a consultation to get direct edits.",
      buttonText: "Book a Consultation",
    },
  },
  contact: {
    channels: { title: "Communication Channels", cards: [
        {
          title: "Email Inquiry",
          subtitle: "asmakhan@literatureedit.com",
          description: "Share the manuscript size, deadlines, learner goals, or specific texts you would like to review.",
          image: "/personalised-mentorship.webp",
        },
        {
          title: "Direct Contact / WhatsApp",
          subtitle: "+91 8369663562",
          description: "Reach out via call or message for quick programme queries or consultation scheduling.",
          image: "/academic-excellence.webp",
        },
        {
          title: "Studio Location",
          subtitle: "Mumbai & Japan",
          description: "Mentorship and editorial feedback are conducted remotely for authors and students globally.",
          image: "/critikal-thinking.webp",
        },
      ] },
    expectations: {
      eyebrow: "Expectations",
      title: "Begin with the question in front of you.",
      text: "Whether it is a difficult text, a draft that needs direction, or an application that has to sound human, the studio can help you find the next sentence. Reach out via the form, and we'll reply shortly.",
      steps: [
        { title: "Initial Review", description: "We read your message and review details regarding the syllabus, goals, or manuscript length." },
        { title: "Consultation Booking", description: "We schedule a brief, focused call to map requirements and agree on the support rhythm." },
        { title: "Actionable Plan", description: "We secure calendar slots, developmental deadlines, or class tracks, and begin our collaborative work." },
      ],
    },
  },
} satisfies Record<string, PageContent>;

export type ContentSlug = keyof typeof contentDefaults;
