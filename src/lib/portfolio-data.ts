export interface CharacterRole {
  title: string;
  tier: string;
  description: string;
}

export interface StatBarItem {
  label: string;
  level: number;
  widthClass: string;
  barClass: string;
}

export interface SkillNode {
  name: string;
  level: number;
  status: "MASTERED" | "UNLOCKED" | "EQUIPPED";
  widthClass: string;
}

export interface SkillBranch {
  id: string;
  category: string;
  accent: "purple" | "cyan" | "pink" | "orange";
  code: string;
  skills: SkillNode[];
}

export interface MissionProject {
  id: string;
  missionCode: string;
  title: string;
  description: string;
  tech: string[];
  difficulty: "LEGENDARY" | "EPIC" | "RARE";
  liveUrl: string;
  githubUrl: string;
  gradientClass: string;
}

export interface ExperienceMission {
  id: string;
  chapter: string;
  role: string;
  company: string;
  period: string;
  summary: string;
  achievements: string[];
  tech: string[];
}

export const CHARACTER_ROLES: CharacterRole[] = [
  {
    title: "React.js Developer",
    tier: "LVL 94",
    description: "Component systems, state architecture, and silky 60 FPS interactive UIs.",
  },
  {
    title: "React Native Developer",
    tier: "LVL 86",
    description: "Cross-platform mobile apps with native feel and responsive gesture flows.",
  },
  {
    title: "Next.js Developer",
    tier: "LVL 92",
    description: "Full-stack App Router platforms with SSR, Firebase auth, and SEO speed.",
  },
  {
    title: "Creative Problem Solver",
    tier: "LVL 99",
    description: "Turning bold concepts, video storytelling, and code into standout products.",
  },
];

export const CHARACTER_STATS: StatBarItem[] = [
  {
    label: "Frontend Engineering",
    level: 95,
    widthClass: "w-[95%]",
    barClass: "from-[#A855F7] to-[#00D9FF]",
  },
  {
    label: "UI / Motion Craft",
    level: 92,
    widthClass: "w-[92%]",
    barClass: "from-[#FF2E88] to-[#A855F7]",
  },
  {
    label: "React Native Mobile",
    level: 86,
    widthClass: "w-[86%]",
    barClass: "from-[#00D9FF] to-[#A855F7]",
  },
  {
    label: "Backend & APIs",
    level: 82,
    widthClass: "w-[82%]",
    barClass: "from-[#FF8C42] to-[#FF2E88]",
  },
  {
    label: "Content & Editing",
    level: 96,
    widthClass: "w-[96%]",
    barClass: "from-[#00D9FF] to-[#FF2E88]",
  },
];

export const SKILL_BRANCHES: SkillBranch[] = [
  {
    id: "frontend",
    category: "Frontend",
    accent: "cyan",
    code: "TREE // 01",
    skills: [
      { name: "HTML5", level: 98, status: "MASTERED", widthClass: "w-[98%]" },
      { name: "CSS3", level: 95, status: "MASTERED", widthClass: "w-[95%]" },
      { name: "JavaScript", level: 94, status: "MASTERED", widthClass: "w-[94%]" },
      { name: "TypeScript", level: 90, status: "MASTERED", widthClass: "w-[90%]" },
      { name: "React.js", level: 95, status: "MASTERED", widthClass: "w-[95%]" },
      { name: "Next.js", level: 92, status: "EQUIPPED", widthClass: "w-[92%]" },
    ],
  },
  {
    id: "mobile",
    category: "Mobile",
    accent: "purple",
    code: "TREE // 02",
    skills: [
      { name: "React Native", level: 88, status: "EQUIPPED", widthClass: "w-[88%]" },
    ],
  },
  {
    id: "styling",
    category: "Styling",
    accent: "pink",
    code: "TREE // 03",
    skills: [
      { name: "Tailwind CSS", level: 96, status: "MASTERED", widthClass: "w-[96%]" },
      { name: "Bootstrap", level: 84, status: "UNLOCKED", widthClass: "w-[84%]" },
    ],
  },
  {
    id: "backend",
    category: "Backend",
    accent: "orange",
    code: "TREE // 04",
    skills: [
      { name: "Node.js", level: 84, status: "EQUIPPED", widthClass: "w-[84%]" },
      { name: "Express.js", level: 82, status: "UNLOCKED", widthClass: "w-[82%]" },
      { name: "MongoDB", level: 80, status: "UNLOCKED", widthClass: "w-[80%]" },
    ],
  },
  {
    id: "tools",
    category: "Tools",
    accent: "cyan",
    code: "TREE // 05",
    skills: [
      { name: "Git", level: 90, status: "MASTERED", widthClass: "w-[90%]" },
      { name: "GitHub", level: 92, status: "MASTERED", widthClass: "w-[92%]" },
      { name: "VS Code", level: 95, status: "MASTERED", widthClass: "w-[95%]" },
      { name: "Figma", level: 85, status: "EQUIPPED", widthClass: "w-[85%]" },
    ],
  },
];

export const MISSION_PROJECTS: MissionProject[] = [
  {
    id: "valkora-hub",
    missionCode: "MISSION 01",
    title: "ValkoraGaming Creator Command Hub",
    description:
      "Full-stack gaming portfolio with live stream banner, Firebase CMS dashboard, auto YouTube thumbnails, and OpenAI streaming assistant.",
    tech: ["Next.js", "TypeScript", "Tailwind", "Firebase", "OpenAI"],
    difficulty: "LEGENDARY",
    liveUrl: "/",
    githubUrl: "https://github.com",
    gradientClass: "from-[#A855F7]/35 via-[#11131B] to-[#00D9FF]/30",
  },
  {
    id: "neon-arena",
    missionCode: "MISSION 02",
    title: "CyberSquad Tournament Tracker",
    description:
      "Real-time esports bracket builder, player leaderboards, and live match cards designed with bold cybernetic HUD motion.",
    tech: ["React.js", "GSAP", "Node.js", "MongoDB"],
    difficulty: "EPIC",
    liveUrl: "/videos",
    githubUrl: "https://github.com",
    gradientClass: "from-[#FF2E88]/35 via-[#11131B] to-[#A855F7]/30",
  },
  {
    id: "clipdrop-mobile",
    missionCode: "MISSION 03",
    title: "ClipPulse Mobile Companion",
    description:
      "React Native mobile dashboard helping creators schedule Reels, monitor video performance, and approve brand deal briefs on the go.",
    tech: ["React Native", "TypeScript", "Express.js", "REST API"],
    difficulty: "EPIC",
    liveUrl: "/reels",
    githubUrl: "https://github.com",
    gradientClass: "from-[#00D9FF]/35 via-[#11131B] to-[#FF8C42]/25",
  },
  {
    id: "synth-ui",
    missionCode: "MISSION 04",
    title: "NeonForge Component Vault",
    description:
      "A reusable dark-mode UI kit packed with glitch typography, tilt cards, animated borders, and accessible gaming interfaces.",
    tech: ["Tailwind CSS", "Framer Motion", "Three.js", "Figma"],
    difficulty: "RARE",
    liveUrl: "/channels",
    githubUrl: "https://github.com",
    gradientClass: "from-[#FF8C42]/30 via-[#11131B] to-[#00D9FF]/30",
  },
];

export const EXPERIENCE_TIMELINE: ExperienceMission[] = [
  {
    id: "exp-1",
    chapter: "CHAPTER 04 // PRESENT",
    role: "Founder, Content Creator & Creative Developer",
    company: "ValkoraGaming",
    period: "2024 – Present",
    summary:
      "Leading brand partnerships, YouTube & Instagram production, and building custom web experiences for creators and gaming communities.",
    achievements: [
      "Built high-retention video workflows and interactive creator landing pages.",
      "Collaborated on gaming campaigns spanning YouTube integrations and Reels.",
      "Engineered custom Next.js + Firebase tools to automate content publishing.",
    ],
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase", "GSAP"],
  },
  {
    id: "exp-2",
    chapter: "CHAPTER 03",
    role: "Frontend & React Native Developer",
    company: "Freelance Missions",
    period: "2023 – 2024",
    summary:
      "Delivered responsive landing pages, SaaS dashboards, and cross-platform mobile interfaces with smooth animations and clean architecture.",
    achievements: [
      "Translated Figma systems into reusable React.js and Tailwind components.",
      "Optimized Core Web Vitals, lazy loading, and mobile performance.",
      "Shipped full-stack API integrations with Node.js, Express.js, and MongoDB.",
    ],
    tech: ["React.js", "React Native", "Node.js", "Express.js", "MongoDB"],
  },
  {
    id: "exp-3",
    chapter: "CHAPTER 02",
    role: "Frontend Engineering Training",
    company: "Intensive Full-Stack Track",
    period: "2022 – 2023",
    summary:
      "Mastered modern JavaScript, TypeScript, responsive layouts, version control, and component-driven software development.",
    achievements: [
      "Completed production-style React and REST API capstone builds.",
      "Adopted Git/GitHub branching workflows and strict TypeScript standards.",
    ],
    tech: ["HTML5", "CSS3", "JavaScript", "React.js", "Git & GitHub"],
  },
];

export const SOCIAL_PRO_LINKS = {
  linkedin: "https://www.linkedin.com",
  github: "https://github.com",
  resume: "/contact",
};
