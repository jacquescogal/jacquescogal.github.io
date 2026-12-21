import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { FaAws } from "@react-icons/all-files/fa/FaAws";
import { FaMicrosoft } from "@react-icons/all-files/fa/FaMicrosoft";
import { SiLinuxfoundation } from "@react-icons/all-files/si/SiLinuxfoundation";
import {
  IconBrandGithubFilled,
  IconBrandLinkedin,
  IconDownload,
  IconExternalLink,
  IconMail,
  IconRefresh,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AchievementCenter } from "../achievements/AchievementCenter";
import { useAchievements } from "../achievements/useAchievements";
import AssistantDock from "./AssistantDock";
import HeroAtmosphere, { Goggles, Pool, useSubjectParallaxStyle } from "./Atmosphere";
import { MissionProgress } from "./ServiceBoard";
import { cn } from "@/lib/utils";
import remarkGfm from "remark-gfm";
import { getCertifications } from "../../api/certificationApi";
import { getExperiences } from "../../api/experienceApi";
import { getProjects } from "../../api/projectApi";
import { useRetryableRequest } from "../../hooks/useRetryableRequest";
import { useCountUp } from "../../hooks/useCountUp";
import { useInViewOnce } from "../../hooks/useInViewOnce";
import { useReducedMotion } from "../../hooks/useReducedMotion";

const emptyExperiences = {
  work: [],
  education: [],
  hackathons: [],
};

/* ── Lanes ───────────────────────────────────────────────────────────────
   The page is five lanes, numbered like starting blocks. Pool blue is the
   only colour in the model, so sections are told apart by their number and
   name, not by a hue each: a palette that asserts a category it does not
   have would be decoration pretending to be information. */
const MODULES = [
  { id: "profile", label: "Profile", target: "profile" },
  { id: "experiences", label: "Experience", target: "experiences" },
  { id: "certifications", label: "Certifications", target: "certifications" },
  { id: "projects", label: "Projects", target: "projects" },
  { id: "contact", label: "Contact", target: "contact" },
];

const slugifyHeading = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "section";

const createHeadingSlugFactory = () => {
  const counts = new Map();

  return (value) => {
    const baseSlug = slugifyHeading(value);
    const count = counts.get(baseSlug) || 0;
    counts.set(baseSlug, count + 1);
    return count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;
  };
};

const cleanMarkdownHeading = (value) =>
  value
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();

const extractMarkdownHeadings = (markdown = "") => {
  const makeSlug = createHeadingSlugFactory();
  const headings = [];
  const headingPattern = /^(#{1,6})\s+(.+?)\s*#*\s*$/gm;
  let match;

  while ((match = headingPattern.exec(markdown)) !== null) {
    const depth = match[1].length;
    const text = cleanMarkdownHeading(match[2]);
    if (!text) continue;

    headings.push({
      depth,
      text,
      slug: makeSlug(text),
    });
  }

  return headings;
};

const normalizeRepoUrl = (value = "") =>
  String(value)
    .trim()
    .replace(/\.git$/i, "")
    .replace(/\/+$/g, "")
    .toLowerCase();

const textFromMarkdownChildren = (children) =>
  React.Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") return child;
      if (React.isValidElement(child)) return textFromMarkdownChildren(child.props.children);
      return "";
    })
    .join("");

const GithubButtonMark = () => (
  <span className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden">
    <IconBrandGithubFilled
      aria-hidden="true"
      color="currentColor"
      size={15}
      className="size-[15px] stroke-none"
    />
  </span>
);

const MarkdownHeading = ({
  as: Component,
  children,
  activeHeadingSlug,
  makeSlug,
  onHeadingRef,
  className,
  ...props
}) => {
  const headingText = textFromMarkdownChildren(children);
  const slug = makeSlug(headingText);
  const baseSlug = slugifyHeading(headingText);
  const isActive = activeHeadingSlug === slug || activeHeadingSlug === baseSlug;

  return (
    <Component
      id={`project-archive-${slug}`}
      ref={(node) => onHeadingRef?.(slug, node)}
      data-project-heading-slug={slug}
      data-project-heading-base-slug={baseSlug}
      className={cn(
        "scroll-mt-5 font-stamp uppercase tracking-stamp text-ink transition-colors",
        isActive && "-mx-3 border-l-2 border-paint bg-paint/10 px-3 py-1 text-paint-dim",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};

/* Inside the analysis view the console grammar relaxes: headings stay in
   console caps, but body copy is set in Archivo at a real measure, because a
   visitor came here to read a README rather than to admire a terminal. */
const createArchiveMarkdownComponents = (activeHeadingSlug, onHeadingRef) => {
  const makeSlug = createHeadingSlugFactory();

  const heading = (as, className) => ({ children, ...props }) => (
    <MarkdownHeading
      as={as}
      activeHeadingSlug={activeHeadingSlug}
      makeSlug={makeSlug}
      onHeadingRef={onHeadingRef}
      className={className}
      {...props}
    >
      {children}
    </MarkdownHeading>
  );

  return {
    h1: heading("h1", "mt-0 border-b border-ink/15 pb-3 text-title font-bold leading-tight"),
    h2: heading("h2", "mt-10 border-b border-ink/15 pb-2 text-lede font-bold leading-snug first:mt-0"),
    h3: heading("h3", "mt-8 text-body font-bold leading-6"),
    h4: heading("h4", "mt-6 text-caption font-bold leading-6"),
    h5: heading("h5", "mt-6 text-caption font-bold leading-6"),
    h6: heading("h6", "mt-6 text-data font-bold leading-6 text-ink-soft"),
    p: ({ ...props }) => <p className="mt-4 font-read text-lede leading-[1.75] text-ink/90 first:mt-0" {...props} />,
    ul: ({ ...props }) => <ul className="mt-4 list-disc space-y-2 pl-5 font-read text-lede leading-[1.75] text-ink/90" {...props} />,
    ol: ({ ...props }) => <ol className="mt-4 list-decimal space-y-2 pl-5 font-read text-lede leading-[1.75] text-ink/90" {...props} />,
    li: ({ ...props }) => <li className="pl-1 marker:text-paint-dim" {...props} />,
    strong: ({ ...props }) => <strong className="font-bold text-ink" {...props} />,
    em: ({ ...props }) => <em className="italic text-ink/90" {...props} />,
    a: ({ ...props }) => (
      <a
        className="font-semibold text-paint-dim underline decoration-paint/40 underline-offset-4 hover:decoration-paint"
        target="_blank"
        rel="noreferrer"
        {...props}
      />
    ),
    blockquote: ({ ...props }) => (
      <blockquote
        className="mt-5 border-l-2 border-paint bg-paint/8 px-4 py-3 font-read text-lede leading-[1.75] text-ink/85"
        {...props}
      />
    ),
    code: ({ className, ...props }) => (
      <code
        className={cn(
          "rounded-unit border border-ink/15 bg-recess px-1.5 py-0.5 font-stamp text-[0.76em] text-paint-dim",
          className
        )}
        {...props}
      />
    ),
    pre: ({ ...props }) => (
      <pre
        className="mt-5 overflow-x-auto rounded-unit border border-ink/15 bg-recess p-4 font-stamp text-data leading-6 text-ink/85 [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit"
        {...props}
      />
    ),
    table: ({ ...props }) => (
      <div className="mt-5 overflow-x-auto rounded-unit border border-ink/15">
        <table className="w-full min-w-max border-collapse text-sm" {...props} />
      </div>
    ),
    th: ({ ...props }) => (
      <th
        className="border-b border-ink/15 bg-paper-3 px-3 py-2 text-left font-stamp text-label font-bold uppercase tracking-stamp text-ink"
        {...props}
      />
    ),
    td: ({ ...props }) => (
      <td className="border-b border-ink/15 px-3 py-2 align-top font-read text-body text-ink/85 last:border-b-0" {...props} />
    ),
    img: ({ ...props }) => (
      <img
        className="mt-5 max-h-[28rem] w-auto max-w-full rounded-unit border border-ink/15 object-contain"
        loading="lazy"
        {...props}
      />
    ),
    hr: ({ ...props }) => <hr className="my-8 border-0 border-t border-ink/15" {...props} />,
  };
};

const highlightTargetMap = {
  profile: "profile",
  resume: "profile",
  experiences: "experiences",
  experience: "experiences",
  certifications: "certifications",
  certification: "certifications",
  projects: "projects",
  project: "projects",
  contact: "contact",
};

const highlightDurationMs = 1800;
const experienceTabAliases = {
  work: "work",
  education: "education",
  hackathon: "achievements",
  hackathons: "achievements",
  achievements: "achievements",
};

/* Three depths of the same water, far to near, so the tabs stay inside the
   one-colour rule while still being told apart at a glance. */
const EXPERIENCE_CHANNELS = {
  work: "#2C6E8E",
  education: "#6FA3BA",
  achievements: "#A9CBD9",
};

/* What the composer opens with. Shown as placeholders so nothing has to be
   deleted, and used as the fallback when a field is left untouched. */
const DEFAULT_CONTACT_SUBJECT = "Hello";
const DEFAULT_CONTACT_MESSAGE = "Hi there";

const EXPERIENCE_LOG_CAPTIONS = {
  work: "Work log",
  education: "Education log",
  achievements: "Hackathon log",
};

const normalizeNavigationTarget = (target) => {
  if (typeof target === "object" && target !== null) {
    return {
      where: target.where,
      experienceTab: target.experienceTab || null,
      certificationSlug: target.certificationSlug || null,
    };
  }

  if (typeof target === "string") {
    const certificationMatch = target.match(/^certification:(.+)$/i);
    if (certificationMatch) {
      return {
        where: "certifications",
        experienceTab: null,
        certificationSlug: certificationMatch[1].trim(),
      };
    }

    const experienceMatch = target.match(/^(?:experience|experiences):(.+)$/i);
    if (experienceMatch) {
      const experienceTab = experienceTabAliases[experienceMatch[1].toLowerCase()] || null;
      return { where: "experiences", experienceTab, certificationSlug: null };
    }
    return { where: target, experienceTab: null, certificationSlug: null };
  }

  return { where: null, experienceTab: null, certificationSlug: null };
};

const PortfolioShell = () => {
  const achievementsState = useAchievements();
  const { unlockAchievement } = achievementsState;
  const reducedMotion = useReducedMotion();
  const subjectParallaxStyle = useSubjectParallaxStyle();
  const profileRef = useRef(null);
  const experienceRef = useRef(null);
  const certificationsRef = useRef(null);
  const projectRef = useRef(null);
  const contactRef = useRef(null);
  const highlightTimeoutRef = useRef(null);
  const heroPlateRef = useRef(null);
  const projectArchiveBodyRef = useRef(null);
  const projectArchiveHeadingRefs = useRef(new Map());
  const [highlightedSection, setHighlightedSection] = useState(null);
  const [currentSection, setCurrentSection] = useState("profile");
  const [experienceTab, setExperienceTab] = useState("work");
  const [projectArchiveOpen, setProjectArchiveOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeProjectHeadingSlug, setActiveProjectHeadingSlug] = useState(null);
  const [selectedCertificationTitle, setSelectedCertificationTitle] = useState(null);
  const [contactForm, setContactForm] = useState({
    name: "",
    subject: "",
    message: "",
  });
  const {
    data: projects,
    loading: projectsLoading,
    error: projectsError,
    attempt: projectsAttempt,
    retry: retryProjects,
  } = useRetryableRequest({
    load: getProjects,
    initialData: [],
  });
  const {
    data: certifications,
    loading: certificationsLoading,
    error: certificationsError,
    attempt: certificationsAttempt,
    retry: retryCertifications,
  } = useRetryableRequest({
    load: getCertifications,
    initialData: [],
  });
  const {
    data: experiences,
    loading: experiencesLoading,
    error: experiencesError,
    attempt: experiencesAttempt,
    retry: retryExperiences,
  } = useRetryableRequest({
    load: getExperiences,
    initialData: emptyExperiences,
  });

  const refs = useMemo(
    () => ({
      profile: profileRef,
      resume: profileRef,
      experiences: experienceRef,
      experience: experienceRef,
      certifications: certificationsRef,
      certification: certificationsRef,
      projects: projectRef,
      project: projectRef,
      contact: contactRef,
    }),
    []
  );

  const projectArchiveHeadings = useMemo(
    () => extractMarkdownHeadings(selectedProject?.readmeContent),
    [selectedProject?.readmeContent]
  );

  const registerProjectArchiveHeading = (slug, node) => {
    if (node) {
      projectArchiveHeadingRefs.current.set(slug, node);
    } else {
      projectArchiveHeadingRefs.current.delete(slug);
    }
  };

  const resolveProjectHeadingSlug = (slug) => {
    if (!slug) return null;
    const normalizedSlug = slugifyHeading(slug);
    if (normalizedSlug === "overview") return "overview";

    const matchingHeading = projectArchiveHeadings.find(
      (heading) => heading.slug === normalizedSlug || slugifyHeading(heading.text) === normalizedSlug
    );

    return matchingHeading?.slug || normalizedSlug;
  };

  const scrollProjectArchiveToSlug = (slug) => {
    const scrollContainer = projectArchiveBodyRef.current;
    const resolvedSlug = resolveProjectHeadingSlug(slug);
    if (!scrollContainer || !resolvedSlug) return;

    if (resolvedSlug === "overview") {
      scrollContainer.scrollTop = 0;
      return;
    }

    const heading =
      projectArchiveHeadingRefs.current.get(resolvedSlug) ||
      document.getElementById(`project-archive-${resolvedSlug}`) ||
      scrollContainer.querySelector(`[data-project-heading-base-slug="${resolvedSlug}"]`);
    if (!scrollContainer || !heading) return;

    const targetTop = Math.max(
      scrollContainer.scrollTop +
        heading.getBoundingClientRect().top -
        scrollContainer.getBoundingClientRect().top -
        20,
      0
    );

    scrollContainer.scrollTop = targetTop;
  };

  const scrollToProjectHeading = (slug) => {
    const resolvedSlug = resolveProjectHeadingSlug(slug);
    setActiveProjectHeadingSlug(resolvedSlug);
    scrollProjectArchiveToSlug(resolvedSlug);
  };

  useEffect(
    () => () => {
      if (highlightTimeoutRef.current) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    },
    []
  );

  /* The header rail tracks the real reading position. */
  useEffect(() => {
    const sectionNodes = MODULES.map((module) => ({
      id: module.id,
      node: refs[module.id]?.current,
    })).filter((entry) => entry.node);

    if (!sectionNodes.length || typeof IntersectionObserver !== "function") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio);
        if (!visible.length) return;
        const match = sectionNodes.find((entry) => entry.node === visible[0].target);
        if (!match) return;
        setCurrentSection(match.id);
      },
      { rootMargin: "-15% 0px -55% 0px", threshold: [0.05, 0.25, 0.5] }
    );

    sectionNodes.forEach((entry) => observer.observe(entry.node));
    return () => observer.disconnect();
  }, [refs]);

  useEffect(() => {
    if (!projects.length) return;
    const selectedProjectStillExists = projects.some(
      (project) => normalizeRepoUrl(project.url) === normalizeRepoUrl(selectedProject?.url)
    );
    if (!selectedProjectStillExists) {
      setSelectedProject(projects[0]);
    }
  }, [projects, selectedProject]);

  useEffect(() => {
    if (!certifications.length) return;
    const selectedCertificationStillExists = certifications.some(
      (certification) => certification.title === selectedCertificationTitle
    );
    if (!selectedCertificationStillExists) {
      const firstActive =
        certifications.find((certification) => certification.status !== "expired") ||
        certifications[0];
      setSelectedCertificationTitle(firstActive?.title || null);
    }
  }, [certifications, selectedCertificationTitle]);

  useEffect(() => {
    if (!projectArchiveOpen || !activeProjectHeadingSlug) return;
    window.requestAnimationFrame(() => {
      scrollProjectArchiveToSlug(activeProjectHeadingSlug);
    });
  }, [projectArchiveOpen, activeProjectHeadingSlug, selectedProject]);

  const openProjectArchive = (project, headingSlug = null) => {
    unlockAchievement("proof-reader");
    projectArchiveHeadingRefs.current.clear();
    setSelectedProject(project);
    setActiveProjectHeadingSlug(headingSlug);
    setProjectArchiveOpen(true);
  };

  const openProjectFromLink = ({ repoUrl, headingSlug } = {}) => {
    const normalizedRepoUrl = normalizeRepoUrl(repoUrl);
    const linkedProject =
      projects.find((project) => normalizeRepoUrl(project.url) === normalizedRepoUrl) ||
      projects[0];
    if (linkedProject) {
      openProjectArchive(linkedProject, headingSlug);
      return;
    }
    scrollTo("projects", { highlight: true });
  };

  const downloadResume = () => {
    unlockAchievement("kept-on-file");
    fetch("/resume_Jacques.pdf").then((response) => {
      response.blob().then((blob) => {
        const fileURL = window.URL.createObjectURL(blob);
        const alink = document.createElement("a");
        alink.href = fileURL;
        alink.download = "Resume_CogalJacques.pdf";
        alink.click();
      });
    });
  };

  const scrollTo = (target, { highlight = false } = {}) => {
    const {
      where,
      experienceTab: targetExperienceTab,
      certificationSlug: targetCertificationSlug,
    } = normalizeNavigationTarget(target);
    if (!where) return;

    if (targetExperienceTab) {
      setExperienceTab(targetExperienceTab);
    }

    if (targetCertificationSlug) {
      const matchingCertification = certifications.find(
        (certification) => certification.slug === targetCertificationSlug
      );
      if (matchingCertification) {
        setSelectedCertificationTitle(matchingCertification.title);
      }
    }

    if (where === "resume") {
      downloadResume();
    }
    refs[where]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });

    /* The flash is reserved for arrivals the engine caused. A visitor who
       clicked the rail already knows where they are going; a visitor the
       assistant sent needs to be shown which record answered them. */
    const sectionKey = highlightTargetMap[where];
    if (!sectionKey || !highlight) return;

    if (highlightTimeoutRef.current) {
      window.clearTimeout(highlightTimeoutRef.current);
    }
    setHighlightedSection(sectionKey);
    highlightTimeoutRef.current = window.setTimeout(() => {
      setHighlightedSection(null);
      highlightTimeoutRef.current = null;
    }, highlightDurationMs);
  };

  const navigateFromAssistant = (target) => scrollTo(target, { highlight: true });

  const getSectionClassName = (sectionKey) =>
    cn(
      "scroll-mt-24 rounded-unit transition-shadow duration-300",
      highlightedSection === sectionKey && "shadow-[0_0_0_2px_theme(colors.paint.DEFAULT)]"
    );

  const renderExperienceContent = (items) => {
    if (experiencesLoading) {
      return (
        <LoadingStateCard
          label="Loading experience"
          message={experiencesAttempt > 1 ? "Retrying experience feed" : "Acquiring experience feed"}
        />
      );
    }

    if (experiencesError) {
      return (
        <ErrorStateCard
          message="Experience feed offline."
          retryLabel="Retry experience"
          onRetry={retryExperiences}
        />
      );
    }

    return (
      <ExperienceLog
        items={items}
        channel={EXPERIENCE_CHANNELS[experienceTab]}
        caption={EXPERIENCE_LOG_CAPTIONS[experienceTab]}
        markCurrent={experienceTab === "work"}
      />
    );
  };

  /* The greeting used to be prepended here as well as offered in the field.
     Now the message field opens with it, so the visitor writes their own and
     the composer never doubles it up. */
  const sendEmail = () => {
    unlockAchievement("direct-line");
    const subject = encodeURIComponent(contactForm.subject || DEFAULT_CONTACT_SUBJECT);
    const message = contactForm.message.trim() || DEFAULT_CONTACT_MESSAGE;
    const body = encodeURIComponent(`${message}\n\nRegards,\n${contactForm.name}`);
    window.open(`mailto:jacques.tracy@gmail.com?subject=${subject}&body=${body}`);
  };

  return (
    <div className="relative min-h-screen bg-backdrop text-ink">
      {/* The model's walls. The header below is the fourth. */}
      <span aria-hidden="true" className="wall wall-l" />
      <span aria-hidden="true" className="wall wall-r" />
      <span aria-hidden="true" className="wall wall-b" />

      {/* ── Top wall ────────────────────────────────────────────────────── */}
      <header className="flap sticky top-0 z-40">
        <div className="mx-auto flex max-w-[86rem] items-center justify-between gap-3 px-4 py-2.5 sm:px-7 lg:px-9">
          <button
            type="button"
            onClick={() => scrollTo("profile")}
            className="flex min-w-0 items-center gap-2.5 rounded-unit py-0.5 pr-2 text-left"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-unit bg-paint font-display text-body font-extrabold text-paper-2 shadow-raise"
            >
              J
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-lede font-extrabold leading-tight text-ink">
                Jacques Cogal
              </span>
              <span className="hidden truncate font-stamp text-micro uppercase tracking-stamp text-ink-faint min-[380px]:block">
                Software engineer · Singapore
              </span>
            </span>
          </button>

          <nav aria-label="Modules" className="hidden items-center gap-1 lg:flex">
            {MODULES.map((module, index) => (
              <button
                key={module.id}
                type="button"
                onClick={() => scrollTo(module.target)}
                aria-current={currentSection === module.id ? "true" : undefined}
                className={cn(
                  "flex items-baseline gap-1.5 rounded-unit px-2.5 py-1.5 font-stamp text-label font-semibold uppercase tracking-stamp transition-[background-color,color,box-shadow]",
                  currentSection === module.id
                    ? "bg-paper-2 text-ink shadow-raise"
                    : "text-ink-soft hover:bg-paper-2/60 hover:text-ink"
                )}
              >
                <span className="tabular text-micro opacity-60">{index + 1}</span>
                {module.label}
              </button>
            ))}
          </nav>

          <div className="flex min-w-0 shrink-0 items-center gap-2">
            <AchievementCenter {...achievementsState} />
            <Button type="button" size="sm" onClick={downloadResume}>
              <IconDownload />
              <span className="hidden sm:inline">Resume</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[86rem] gap-6 px-3 py-5 sm:px-6 sm:py-7 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-7 lg:px-8">
        <main className="min-w-0 space-y-12 sm:space-y-16">
          {/* ── The scene ──────────────────────────────────────────────── */}
          <section ref={profileRef} className={getSectionClassName("profile")}>
            <div className="overflow-hidden rounded-unit shadow-plate">
              {/* One sheet of white card with the pool along its foot. The
                  portrait is mounted on it at real size, level with the
                  headline, and the water is the only thing on the page with
                  ambient motion. The bottom padding is the pool's depth: the
                  content stops where the lane rope starts. */}
              <div
                ref={heroPlateRef}
                className="grain relative isolate grid gap-8 overflow-hidden bg-paper-1 px-5 pb-40 pt-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10 sm:px-9 sm:pt-10 lg:gap-12"
              >
                <HeroAtmosphere plateRef={heroPlateRef} />
                <SubjectPortrait style={subjectParallaxStyle} />

                <div className="relative z-10 min-w-0">
                  <div className="t-reveal flex flex-wrap items-center gap-2.5">
                    <Badge>Open to conversations</Badge>
                    <span className="font-stamp text-legend uppercase tracking-stamp text-ink-faint">
                      Available for focused engineering conversations
                    </span>
                  </div>
                  <p className="t-reveal mt-6 font-stamp text-label font-semibold uppercase tracking-stamp-wide text-ink-soft" style={{ "--i": 1 }}>
                    Jacques Cogal
                  </p>
                  <h1 className="cut-letters t-reveal mt-1.5 max-w-[9ch] text-display text-ink" style={{ "--i": 2 }}>
                    Software Engineer
                  </h1>
                  <p className="t-reveal mt-5 max-w-xl font-read text-lede text-ink-soft" style={{ "--i": 3 }}>
                    Looking to solve meaningful problems and write impactful code across
                    full-stack, data, and AI systems. Usually found swimming in code or in the pool.
                  </p>

                  <dl className="t-reveal mt-6 flex flex-wrap gap-x-8 gap-y-3" style={{ "--i": 4 }}>
                    <FileField label="Based in" value="Singapore" />
                    <FileField label="Employer" value="UBS" />
                    <FileField label="Focus" value="Full-stack · Data · AI systems" />
                  </dl>

                  <div className="t-reveal mt-6 flex flex-wrap gap-2.5" style={{ "--i": 5 }}>
                    <Button type="button" onClick={downloadResume}>
                      <IconDownload />
                      Resume
                    </Button>
                    <Button type="button" variant="outline" onClick={() => scrollTo("contact")}>
                      <IconMail />
                      Contact
                    </Button>
                    <a
                      href="https://github.com/jacquescogal"
                      target="_blank"
                      rel="noreferrer"
                      className={cn(buttonVariants({ variant: "outline" }))}
                      onClick={() => unlockAchievement("source-curious")}
                    >
                      <GithubButtonMark />
                      GitHub
                    </a>
                    <a
                      href="https://www.linkedin.com/in/j-cogal/"
                      target="_blank"
                      rel="noreferrer"
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      <IconBrandLinkedin />
                      LinkedIn
                    </a>
                  </div>
                </div>
              </div>

              {/* How far this visit has got, on the model's own base. */}
              <MissionProgress
                unlocked={achievementsState.progress.unlocked}
                total={achievementsState.progress.total}
              />
            </div>
          </section>

          {/* ── Experience ─────────────────────────────────────────────── */}
          <section ref={experienceRef} className={getSectionClassName("experiences")}>
            <SectorHeader
              index="2"
              name="Experience"
              note="Roles, training, and team wins in running order, most recent first."
            />
            <Tabs value={experienceTab} onValueChange={setExperienceTab} className="mt-5">
              <TabsList className="w-full min-w-0 overflow-x-auto rounded-t-unit bg-paper-1 px-1 shadow-raise">
                {[
                  ["work", "Work"],
                  ["education", "Education"],
                  ["achievements", "Hackathons"],
                ].map(([value, label]) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    style={{ "--ch": EXPERIENCE_CHANNELS[value] }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2"
                      style={{ backgroundColor: EXPERIENCE_CHANNELS[value] }}
                    />
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <TabsContent value="work" className="mt-6">
                {renderExperienceContent(experiences.work)}
              </TabsContent>
              <TabsContent value="education" className="mt-6">
                {renderExperienceContent(experiences.education)}
              </TabsContent>
              <TabsContent value="achievements" className="mt-6">
                {renderExperienceContent(experiences.hackathons)}
              </TabsContent>
            </Tabs>
          </section>

          {/* ── Certifications ─────────────────────────────────────────── */}
          <section
            ref={certificationsRef}
            aria-label="Certifications"
            className={getSectionClassName("certifications")}
          >
            <SectorHeader
              index="3"
              name="Certifications"
              note="Cloud and AI credentials. Validity is computed at request time, not claimed."
            />
            <CredentialRecords
              certifications={certifications}
              loading={certificationsLoading}
              error={certificationsError}
              attempt={certificationsAttempt}
              onRetry={retryCertifications}
              selectedTitle={selectedCertificationTitle}
              onSelect={setSelectedCertificationTitle}
              onCredentialOpen={() => unlockAchievement("credential-check")}
            />
          </section>

          {/* ── Projects ───────────────────────────────────────────────── */}
          <section ref={projectRef} className={getSectionClassName("projects")}>
            <SectorHeader
              index="4"
              name="Projects"
              note="Pinned public repositories, straight from GitHub. Open a README to read the work behind the card."
            />
            {projectsLoading ? (
              <LoadingStateCard
                label="Loading pinned GitHub projects"
                message={projectsAttempt > 1 ? "Retrying source archive" : "Acquiring source archive"}
              />
            ) : projectsError ? (
              <ErrorStateCard
                message="Source archive offline."
                retryLabel="Retry projects"
                onRetry={retryProjects}
              />
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {projects.map((project) => (
                  <SourceRecord
                    key={project.url}
                    project={project}
                    onOpenArchive={() => openProjectArchive(project)}
                    onExternal={() => unlockAchievement("source-curious")}
                  />
                ))}
              </div>
            )}
          </section>

          {/* ── Contact ────────────────────────────────────────────────── */}
          <section ref={contactRef} className={getSectionClassName("contact")}>
            <SectorHeader
              index="5"
              name="Contact"
              note="Roles, collaborations, or technical discussions. This composes a mail in your own client."
            />
            <div className="mt-5 overflow-hidden rounded-unit border border-ink/15 shadow-plate">
              <div className="flex items-center justify-between gap-3 border-b border-ink/15 bg-paper-3 px-4 py-2">
                <span className="stamp-label-wide text-legend text-ink-soft">
                  Send a note
                </span>
                <span className="font-stamp text-legend uppercase tracking-stamp text-ink-faint">
                  By e-mail
                </span>
              </div>
              <div className="grid gap-4 bg-paper-1 p-4 sm:grid-cols-2 sm:p-6">
                <FormField className="sm:col-span-2" label="To" htmlFor="contact-to">
                  <Input id="contact-to" value="Jacques" readOnly className="bg-paper-2 text-ink-soft" />
                </FormField>
                <FormField label="Name" htmlFor="name">
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={contactForm.name}
                    onChange={(event) =>
                      setContactForm((current) => ({ ...current, name: event.target.value }))
                    }
                  />
                </FormField>
                <FormField label="Subject" htmlFor="subject">
                  <Input
                    id="subject"
                    placeholder={DEFAULT_CONTACT_SUBJECT}
                    value={contactForm.subject}
                    onChange={(event) =>
                      setContactForm((current) => ({ ...current, subject: event.target.value }))
                    }
                  />
                </FormField>
                <FormField className="sm:col-span-2" label="Message" htmlFor="message">
                  <Textarea
                    id="message"
                    className="min-h-28"
                    placeholder={DEFAULT_CONTACT_MESSAGE}
                    value={contactForm.message}
                    onChange={(event) =>
                      setContactForm((current) => ({ ...current, message: event.target.value }))
                    }
                  />
                </FormField>
                <div className="sm:col-span-2">
                  <Button type="button" className="w-full sm:w-auto" onClick={sendEmail}>
                    <IconMail />
                    Send e-mail
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* ── The far wall of the pool ───────────────────────────────── */}
          <footer className="pb-3">
            <div className="grain relative isolate overflow-hidden rounded-unit bg-paper-1 shadow-plate">
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-5 pb-40 pt-5 sm:px-7">
                <span className="font-stamp text-legend uppercase tracking-stamp-wide text-ink-faint">
                  End of the lane
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="https://github.com/jacquescogal"
                    target="_blank"
                    rel="noreferrer"
                    className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
                    onClick={() => unlockAchievement("source-curious")}
                  >
                    <GithubButtonMark />
                    GitHub
                  </a>
                  <a
                    href="https://www.linkedin.com/in/j-cogal/"
                    target="_blank"
                    rel="noreferrer"
                    className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
                  >
                    <IconBrandLinkedin />
                    LinkedIn
                  </a>
                </div>
              </div>
              <Pool scale={1.25} />
            </div>
          </footer>
        </main>

        <AssistantDock
          hideMobileTrigger={projectArchiveOpen}
          onNavigate={navigateFromAssistant}
          onOpenProject={openProjectFromLink}
          onAchievement={unlockAchievement}
        />
      </div>

      {/* ── Analysis view ────────────────────────────────────────────────── */}
      <Dialog open={projectArchiveOpen} onOpenChange={setProjectArchiveOpen}>
        <DialogContent className="grid max-h-[min(48rem,calc(100vh-2rem))] grid-rows-[auto_minmax(0,1fr)] overflow-hidden p-0 sm:max-w-5xl">
          <DialogHeader className="shrink-0 gap-1 border-b border-ink/15 bg-paper-3 px-4 py-3 pr-14 sm:px-5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-paint"
              />
              <span className="font-stamp text-legend uppercase tracking-stamp text-ink-faint">
                Project README
              </span>
            </div>
            <DialogTitle>{selectedProject?.title || "Project archive"}</DialogTitle>
            <DialogDescription>
              {selectedProject?.description || "Project README and implementation notes."}
            </DialogDescription>
          </DialogHeader>
          <div
            className={cn(
              "grid min-h-0 bg-paper-2",
              projectArchiveHeadings.length > 0 &&
                "grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)] lg:grid-rows-1"
            )}
          >
            {projectArchiveHeadings.length > 0 && (
              <nav
                aria-label="README sections"
                className="min-w-0 border-b border-ink/15 bg-paper-1 px-4 py-3 sm:px-6 lg:min-h-0 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-4 lg:py-5"
              >
                <div className="mb-2.5 font-stamp text-legend font-bold uppercase tracking-stamp-wide text-ink-faint">
                  Contents
                </div>
                <div className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                  {projectArchiveHeadings.map((heading) => {
                    const isActive = activeProjectHeadingSlug === heading.slug;
                    return (
                      <button
                        key={heading.slug}
                        type="button"
                        aria-current={isActive ? "true" : undefined}
                        className={cn(
                          "shrink-0 border-l-2 px-2.5 py-1.5 text-left font-stamp text-label font-semibold uppercase tracking-stamp transition-colors lg:shrink lg:whitespace-normal",
                          heading.depth === 2 && "lg:pl-4",
                          heading.depth >= 3 && "lg:pl-6",
                          isActive
                            ? "border-paint bg-paint/12 text-paint-dim"
                            : "border-transparent text-ink-faint hover:border-ink/40 hover:text-ink"
                        )}
                        onClick={() => scrollToProjectHeading(heading.slug)}
                      >
                        {heading.text}
                      </button>
                    );
                  })}
                </div>
              </nav>
            )}
            <div
              ref={projectArchiveBodyRef}
              className="reading-surface relative min-h-0 overflow-y-auto overscroll-contain px-4 py-6 sm:px-9 sm:py-8"
            >
              <div className="mx-auto max-w-[64ch]">
                {selectedProject?.readmeContent ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    skipHtml
                    components={createArchiveMarkdownComponents(
                      activeProjectHeadingSlug,
                      registerProjectArchiveHeading
                    )}
                  >
                    {selectedProject.readmeContent}
                  </ReactMarkdown>
                ) : (
                  <p className="font-read text-body text-ink-soft">
                    This pinned repository does not have a README.md available yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* ── The subject ──────────────────────────────────────────────────────────
   The portrait, mounted on a white card with a caption strip, set a degree
   off square so it reads as placed by hand. Swim goggles rest against its
   lower corner: the one prop in the model, and the reason there is a pool. */
const SubjectPortrait = ({ style }) => (
  /* Widest where it stands alone above the headline, trimmed at `sm` where it
     shares the row, and back to full size once the sheet can afford it. The
     left margin leaves room for the goggles, which overhang the card. */
  <figure
    className="relative z-10 mb-6 ml-6 w-56 shrink-0 self-start rounded-unit bg-paper-2 p-2 pb-8 shadow-lift sm:ml-8 sm:w-52 lg:w-60"
    style={style}
  >
    <img
      src="/jacques.jpg"
      alt="Jacques Cogal"
      className="block aspect-[4/5] w-full object-cover"
    />
    <figcaption className="absolute inset-x-0 bottom-2 pr-3 text-right font-stamp text-micro uppercase tracking-stamp-wide text-ink-faint">
      Jacques · Singapore
    </figcaption>
    <Goggles className="-bottom-9 -left-14" style={{ transform: "rotate(-12deg)" }} width={126} />
  </figure>
);

const FileField = ({ label, value }) => (
  <div className="min-w-0">
    <dt className="font-stamp text-micro font-bold uppercase tracking-stamp-wide text-ink-faint">
      {label}
    </dt>
    {/* File fields wrap rather than truncate: a dossier never abbreviates the
        subject's class to an ellipsis. */}
    <dd className="mt-1 font-stamp text-data font-semibold uppercase leading-tight tracking-stamp text-ink">
      {value}
    </dd>
  </div>
);

/* ── Caused motion ────────────────────────────────────────────────────────
   Motion below the hero is caused, never ambient. A panel stands up once, the
   moment its data actually lands, the way a sheet is hinged up into a model;
   a count runs up once, the first time it is looked at. Nothing here loops,
   so the page is still after a few seconds and the movement carries
   information rather than mood. The stand-up is `animate-pop-up` on the
   panel itself. */

/** A record count that comes up to its real value when first seen. */
const CountReadout = ({ value, suffix, className }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const seen = useInViewOnce(ref);
  const shown = useCountUp(value, { active: seen, reduced });

  return (
    <span ref={ref} className={className}>
      {shown}
      {suffix ? ` ${suffix}` : null}
    </span>
  );
};

/* ── Lane header ──────────────────────────────────────────────────────────
   A starting block: the lane number on a blue face, the lane's name on white
   card beside it. The note sits on the board below, not on the block. */
const SectorHeader = ({ index, name, note }) => (
  <div>
    <div className="inline-flex max-w-full items-stretch overflow-hidden rounded-unit bg-paper-2 shadow-raise">
      <span className="flex w-11 shrink-0 items-center justify-center bg-paint font-display text-title font-extrabold tabular text-paper-2">
        {index}
      </span>
      <h2 className="min-w-0 truncate px-4 py-2.5 font-display text-title font-extrabold leading-none text-ink">
        {name}
      </h2>
    </div>
    {note && (
      <p className="mt-3 max-w-2xl font-read text-body leading-6 text-ink-soft">{note}</p>
    )}
  </div>
);

/* ── Experience as a log ──────────────────────────────────────────────────
   One continuous ledger, hairline-ruled, with the date in its own gutter. The
   earlier version hung each record off a drawn spine with a stub and a square
   node — three floating primitives per row at half-pixel offsets, which read
   as decoration pretending to be a diagram. A log needs a rule and a column,
   not a wiring harness. */
const ExperienceLog = ({ items, channel, caption, markCurrent = false }) => {
  if (!items?.length) {
    return (
      <div className="rounded-unit border border-ink/15 bg-paper-1 px-4 py-5">
        <p className="font-stamp text-label uppercase tracking-stamp text-ink-faint">
          No records on this channel yet.
        </p>
      </div>
    );
  }

  return (
    <div className="relative origin-bottom animate-pop-up overflow-hidden rounded-unit border border-ink/15 shadow-plate">
      <div className="flex items-center justify-between gap-3 border-b border-ink/15 bg-paper-3 px-3 py-2 sm:px-4">
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0"
            style={{ backgroundColor: channel }}
          />
          <span className="stamp-label-wide text-legend text-ink-soft">{caption}</span>
        </span>
        <CountReadout
          value={items.length}
          suffix={items.length === 1 ? "record" : "records"}
          className="font-stamp text-legend tabular uppercase tracking-stamp text-ink-faint"
        />
      </div>

      <ol className="bg-paper-1">
        {items.map((item, index) => (
          <li
            key={`${item.company}-${item.role}`}
            className="border-t border-ink/15 first:border-t-0"
          >
            <div className="grid gap-2 px-3 py-4 sm:px-4 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-6">
              <div className="min-w-0 md:pt-0.5">
                <span className="block font-stamp text-legend uppercase tracking-stamp text-ink-faint">
                  {item.date}
                </span>
                {markCurrent && index === 0 && (
                  <span className="mt-2 hidden font-stamp text-micro uppercase tracking-stamp text-paint-dim md:inline-block">
                    Current role
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <h3 className="font-display text-title font-extrabold leading-tight text-ink">
                  {item.company}
                </h3>
                <p className="mt-1.5 font-stamp text-label font-semibold uppercase tracking-stamp text-paint-dim">
                  {item.role}
                  {markCurrent && index === 0 && (
                    <span className="text-paint-dim md:hidden"> · Current role</span>
                  )}
                </p>
                <p className="mt-3 max-w-[68ch] font-read text-body leading-[1.7] text-ink/85">
                  {item.summary}
                </p>
                {item.skills?.length > 0 && (
                  <TagRow tags={item.skills} className="mt-3.5" />
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

/* ── Tags ─────────────────────────────────────────────────────────────────
   One treatment, used everywhere a tag appears. Uniform on purpose: a tag is
   a label, and this one is legible without a key. */
const TagRow = ({ tags, className }) => (
  <div className={cn("flex flex-wrap gap-1.5", className)}>
    {tags.map((tag) => (
      <span
        key={tag}
        className="border border-ink/15 bg-paper-2 px-1.5 py-0.5 font-stamp text-micro font-semibold uppercase tracking-stamp text-ink-soft"
      >
        {tag}
      </span>
    ))}
  </div>
);

const FormField = ({ label, htmlFor, children, className }) => (
  <div className={cn("space-y-1.5", className)}>
    <label
      className="block font-stamp text-legend font-bold uppercase tracking-stamp-wide text-ink-soft"
      htmlFor={htmlFor}
    >
      {label}
    </label>
    {children}
  </div>
);

const LoadingStateCard = ({ label, message }) => (
  <div className="mt-5 overflow-hidden rounded-unit border border-ink/15">
    <div role="status" aria-label={label} className="corrugated flex items-center gap-2.5 px-4 py-3.5">
      <span aria-hidden="true" className="h-2 w-2 shrink-0 animate-dot-pulse bg-paint" />
      <span className="stamped text-label uppercase tracking-stamp">{message}</span>
    </div>
  </div>
);

const ErrorStateCard = ({ message, retryLabel, onRetry }) => (
  <div className="mt-5 overflow-hidden rounded-unit border border-flag/60">
    <div className="flex flex-col gap-3 bg-flag/12 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="h-2 w-2 shrink-0 animate-dot-pulse bg-flag" />
        <span className="font-stamp text-label font-semibold uppercase tracking-stamp text-flag">
          {message}
        </span>
      </div>
      <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto" onClick={onRetry}>
        <IconRefresh />
        {retryLabel}
      </Button>
    </div>
  </div>
);

/* ── Credentials ──────────────────────────────────────────────────────── */
const certificationIconMap = {
  FaAws,
  FaMicrosoft,
  SiLinuxfoundation,
};

const CertificationLogo = ({ issuer, iconName, className }) => {
  const Icon = certificationIconMap[iconName];

  return (
    <div
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center border border-ink/15 bg-recess",
        className
      )}
    >
      {Icon ? (
        <Icon aria-label={`${issuer} logo`} className="h-6 w-6 text-paint-dim" />
      ) : (
        <span aria-hidden="true" className="font-stamp text-sm font-bold text-ink-soft">
          {issuer?.slice(0, 1) || "C"}
        </span>
      )}
    </div>
  );
};

const CredentialRecords = ({
  certifications,
  loading,
  error,
  attempt,
  onRetry,
  selectedTitle,
  onSelect,
  onCredentialOpen,
}) => {
  const sortedCertifications = [...certifications].sort(
    (first, second) => first.displayOrder - second.displayOrder
  );
  const selected =
    sortedCertifications.find((certification) => certification.title === selectedTitle) ||
    sortedCertifications.find((certification) => certification.status !== "expired") ||
    sortedCertifications[0];

  if (loading) {
    return (
      <LoadingStateCard
        label="Loading certifications"
        message={attempt > 1 ? "Retrying credential index" : "Acquiring credential index"}
      />
    );
  }

  if (error) {
    return (
      <ErrorStateCard
        message="Credential index offline."
        retryLabel="Retry certifications"
        onRetry={onRetry}
      />
    );
  }

  if (!selected) {
    return (
      <div className="mt-5 rounded-unit border border-ink/15 bg-paper-1 px-4 py-5">
        <p className="font-stamp text-label uppercase tracking-stamp text-ink-faint">
          No credentials on file yet.
        </p>
      </div>
    );
  }

  const isExpired = selected.status === "expired";

  return (
    /* Record and index are one instrument read side by side, so they share a
       row and a fixed height. Letting the pair grow to fit eight index rows
       made the section the tallest thing on the page for no gain — the index
       is a picker, and a picker scrolls. Both panes scroll inside the frame
       instead. */
    <div className="mt-5 grid gap-4 lg:h-80 lg:grid-cols-[minmax(0,1.25fr)_minmax(17rem,0.75fr)] lg:items-stretch">
      {/* The record under examination, with its authentication seal. */}
      <div className="relative flex min-h-0 flex-col overflow-hidden rounded-unit border border-ink/15 bg-paper-1 shadow-plate">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-ink/15 px-4 py-3 sm:px-5">
          <span className="font-stamp text-legend font-bold uppercase tracking-stamp-wide text-ink-soft">
            Credential record
          </span>
          <span
            className={cn(
              "seal animate-stamp-strike px-2 py-0.5 text-legend font-bold",
              isExpired ? "text-ink-faint" : "text-paint-dim"
            )}
          >
            {isExpired ? "Lapsed" : "Authenticated"}
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <CertificationLogo issuer={selected.issuer} iconName={selected.iconName} />
            <div className="min-w-0">
              <h3
                className="font-display text-title font-extrabold leading-snug text-ink"
                title={selected.title}
              >
                {selected.title}
              </h3>
              <p className="mt-1.5 font-stamp text-label font-semibold uppercase tracking-stamp text-paint-dim">
                {selected.issuer}
              </p>
            </div>
          </div>

          <p className="font-read text-body leading-[1.7] text-ink/85">{selected.description}</p>

          <dl className="grid gap-3 border-t border-ink/15 pt-3.5 sm:grid-cols-3">
            <RecordField label="Issued" value={selected.issuedOn || "Not specified"} />
            <RecordField label="Expires" value={selected.expiresOn ? selected.expiresOn : "No expiry"} />
            <RecordField label="Credential ID" value={selected.credentialId || "Not listed"} />
          </dl>

          {selected.credentialUrl && (
            <a
              href={selected.credentialUrl}
              target="_blank"
              rel="noreferrer"
              /* Anchored to the plate's foot: matching the index's height
                 leaves this card slack, and an action that floats mid-panel
                 reads as content that got cut off. */
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-auto w-fit")}
              onClick={onCredentialOpen}
            >
              Show credential
              <IconExternalLink />
            </a>
          )}
        </div>
      </div>

      {/* The index. */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-unit border border-ink/15 shadow-plate">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-ink/15 bg-paper-3 px-3 py-2">
          <span className="stamp-label-wide text-micro text-ink-soft">Index</span>
          <CountReadout
            value={sortedCertifications.length}
            suffix="on file"
            className="font-stamp text-micro tabular uppercase tracking-stamp text-ink-faint"
          />
        </div>
        <div className="max-h-[22rem] min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain bg-paper-1 p-2">
          {sortedCertifications.map((certification) => {
            const isSelected = certification.title === selected.title;
            const rowExpired = certification.status === "expired";
            return (
              <button
                key={certification.title}
                type="button"
                aria-pressed={isSelected}
                className={cn(
                  "flex w-full items-start gap-2.5 border p-2.5 text-left transition-colors",
                  isSelected
                    ? "border-paint bg-paint/12"
                    : "border-ink/15 bg-paper-2 hover:border-ink/40 hover:bg-paper-3"
                )}
                onClick={() => onSelect(certification.title)}
              >
                <CertificationLogo
                  issuer={certification.issuer}
                  iconName={certification.iconName}
                  className={cn("h-9 w-9", rowExpired && !isSelected && "opacity-55")}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className="block truncate font-stamp text-label font-bold uppercase tracking-stamp text-ink"
                    title={certification.title}
                  >
                    {certification.title}
                  </span>
                  <span className="mt-1.5 flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={cn("h-1.5 w-1.5", rowExpired ? "bg-ink-faint" : "bg-paint")}
                    />
                    <span className="truncate font-stamp text-micro uppercase tracking-stamp text-ink-faint">
                      {certification.issuer} · {rowExpired ? "Lapsed" : "Valid"}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const RecordField = ({ label, value }) => (
  <div className="min-w-0">
    <dt className="font-stamp text-micro font-bold uppercase tracking-stamp-wide text-ink-faint">
      {label}
    </dt>
    <dd className="mt-1 break-words font-stamp text-data font-semibold uppercase tracking-stamp text-ink">
      {value}
    </dd>
  </div>
);

/* ── A source record ──────────────────────────────────────────────────── */
const SourceRecord = ({ project, onOpenArchive, onExternal }) => (
  <article className="group/record flex h-full flex-col overflow-hidden rounded-unit border border-ink/15 shadow-plate transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-lift">
    <div className="flex flex-1 flex-col bg-paper-1">
      <div className="flex-1 px-4 pt-4">
        <h3 className="font-display text-title font-extrabold leading-snug text-ink">
          {project.title}
        </h3>
        <p className="mt-2.5 font-read text-body leading-[1.7] text-ink/85">
          {project.description || "Pinned GitHub repository."}
        </p>

        {project.tags?.length > 0 && <TagRow tags={project.tags} className="mt-3.5" />}
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-px border-t border-ink/15 bg-paint/15">
        <button
          type="button"
          onClick={onOpenArchive}
          className="flex items-center justify-center gap-1.5 bg-paper-2 px-3 py-2.5 font-stamp text-legend font-semibold uppercase tracking-stamp text-ink transition-colors hover:bg-paint/20 hover:text-paint-dim"
        >
          Open README
        </button>
        <div className="flex gap-px bg-paint/15">
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`${project.title} on GitHub`}
            className="flex items-center justify-center bg-paper-2 px-3 py-2.5 text-ink-soft transition-colors hover:bg-paper-3 hover:text-paint-dim"
            onClick={onExternal}
          >
            <IconBrandGithubFilled size={14} className="stroke-none" aria-hidden="true" />
          </a>
          {project.websiteUrl && (
            <a
              href={project.websiteUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.title} website`}
              className="flex items-center justify-center bg-paper-2 px-3 py-2.5 text-ink-soft transition-colors hover:bg-paper-3 hover:text-paint-dim"
              onClick={onExternal}
            >
              <IconExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  </article>
);

export default PortfolioShell;
