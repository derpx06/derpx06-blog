import { About, Blog, Gallery, Home, Newsletter, Person, Social, Work } from "@/types";

const person: Person = {
  firstName: "Manas",
  lastName: "Khairnar",
  name: "Derpx06",
  role: "Software Developer",
  avatar: "/images/derpx06-avatar.png",
  email: "manaskhairnar1511@gmail.com",
  location: "Pune, India",
  timeZone: "Asia/Kolkata",
  languages: ["English", "Hindi", "Marathi", "German"], // optional: Leave the array empty if you don't want to display languages
};

const newsletter: Newsletter = {
  display: true,
  title: <>Subscribe to {person.firstName}'s Newsletter</>,
  description: <>My weekly newsletter about creativity and engineering</>,
};

const social: Social = [
  // Links are automatically displayed.
  // Import new icons in /once-ui/icons.ts
  {
    name: "GitHub",
    icon: "github",
    link: "https://github.com/derpx06",
  },
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "https://www.linkedin.com/in/manas-khairnar-98329132b/",
  },
  {
    name: "Hugging Face",
    icon: "github",
    link: "https://huggingface.co/Manas200",
  },
  {
    name: "LeetCode",
    icon: "github",
    link: "https://leetcode.com/u/manas1511/",
  },
  {
    name: "Email",
    icon: "email",
    link: `mailto:${person.email}`,
  },
];

const home: Home = {
  path: "/",
  image: "/api/og/generate?title=derpx06.dev",
  label: "Home",
  title: `${person.name} — Notes on how software and AI work`,
  description: `Articles, plain-English explainers and step-by-step courses on how search, databases and AI models work.`,
  headline: <>Turning problems into possibilities</>,
  featured: {
    display: true,
    title: "Latest writing",
    href: "/blog",
  },
  subline: "I want to share magic",
};

const about: About = {
  path: "/about",
  label: "About",
  title: `About – ${person.name}`,
  description: `${person.role} from ${person.location}. I build mobile apps, backend services and AI tools that people actually use.`,
  tableOfContent: { display: true, subItems: false },
  avatar: { display: true },
  calendar: { display: false, link: "" },
  intro: {
    display: true,
    title: "Introduction",
    description: (
      <>
        I build mobile apps, the backend services behind them, and AI tools that can search and
        take actions. I use React Native and Jetpack Compose for the apps, and Node.js and FastAPI
        for the servers. I lead app development, I have won four hackathons, and I like to
        build the whole thing, not just one piece of it.
      </>
    ),
  },
  work: {
    display: true,
    title: "Work Experience",
    experiences: [
      {
        company: "Aionyix",
        link: "https://mfdstack.com/",
        timeframe: "2026 — Present",
        role: "App Development Lead Intern",
        achievements: [
          <>
            Lead the building of MFD Stack&apos;s live mobile app: planning its features, connecting it
            to the server, keeping it fast, and getting it ready to release.
          </>,
          <>
            Build the server code and data handling that keep the customer-management (CRM) system
            running smoothly from start to finish.
          </>,
        ],
        images: [],
      },
      {
        company: "Scizers",
        link: "https://play.google.com/store/apps/details?id=com.realedgetech.app",
        timeframe: "Sep 2025 — Feb 2026",
        role: "App Developer Intern",
        achievements: [
          <>
            Built RealEdge from scratch: a customer-management (CRM) app for real-estate
            professionals, now live on Google Play.
          </>,
          <>
            Made the app faster and more stable on different phones, and made live data updates
            work reliably, by building carefully and testing a lot.
          </>,
        ],
        images: [],
      },
    ],
  },
  studies: {
    display: true,
    title: "Studies",
    institutions: [
      {
        name: "Pune Institute of Computer Technology",
        description: <>B.E. in Computer Engineering, 2024 — 2028.</>,
      },
    ],
  },
  technical: {
    display: true,
    title: "What I work on",
    skills: [
      {
        title: "Mobile products",
        description: (
          <>React Native and Jetpack Compose apps that are live in the app stores and kept up to date.</>
        ),
        tags: [
          { name: "React Native" },
          { name: "Jetpack Compose" },
          { name: "Kotlin" },
          { name: "TypeScript" },
          { name: "React" },
        ],
        images: [],
      },
      {
        title: "Backend & data",
        description: <>APIs, servers, and the choices about where to store data that decide how well a system lasts.</>,
        tags: [
          { name: "Node.js" },
          { name: "Express.js" },
          { name: "FastAPI" },
          { name: "Spring Boot" },
          { name: "PostgreSQL" },
          { name: "MongoDB" },
          { name: "Qdrant" },
        ],
        images: [],
      },
      {
        title: "Agentic AI",
        description: <>AI that can look things up, several AI helpers working together, and tests you can trust.</>,
        tags: [
          { name: "LangChain" },
          { name: "LangGraph" },
          { name: "RAG" },
          { name: "LlamaIndex" },
          { name: "Hugging Face" },
          { name: "PyTorch" },
          { name: "TensorFlow" },
        ],
        images: [],
      },
      {
        title: "Cloud & delivery",
        description: <>Packaging apps, automatic build-and-deploy steps, and the unexciting setup that makes releases smooth.</>,
        tags: [
          { name: "Docker" },
          { name: "Kubernetes" },
          { name: "Terraform" },
          { name: "GitHub Actions" },
          { name: "AWS" },
          { name: "GCP" },
          { name: "Linux" },
          { name: "Git" },
        ],
        images: [],
      },
    ],
  },
};

/** Things built outside work, newest first. */
const projects = [
  {
    name: "WebGenie",
    href: "https://github.com/derpx06/webgenie",
    stack: "TypeScript · React · Chrome MV3 · Multi-agent",
    description:
      "An AI helper that runs on your own computer and does tasks in your browser. It plans the steps, clicks through pages, checks its own work, remembers where it left off, and runs inside a safe sandbox.",
  },
  {
    name: "Outreach AI",
    href: "https://github.com/derpx06/Outreach_bot",
    stack: "Python · FastAPI · LangGraph · Ollama",
    description:
      "A tool that runs on your own computer to help write outreach messages. It researches a person, writes drafts for different channels, remembers past context, and has a second AI check the quality.",
  },
  {
    name: "AssistFlow AI",
    href: "https://github.com/derpx06/AssistFlow-Ai",
    stack: "Node.js · React · MongoDB · RAG",
    description:
      "A customer-support tool with a chat box you can add to any website (published on npm). It reads your site, finds answers, hands over to a human when needed, and keeps support tickets.",
  },
  {
    name: "The Interview Room",
    href: "https://theinterviewroom.in/",
    stack: "Full-stack · Community · 210K+ visitors",
    description:
      "A site where students share how interviews went at different companies, what the rounds were, and how to prepare. More than 210,000 different people have visited.",
  },
  {
    name: "CollabSphere",
    href: "https://github.com/ParagD1606/CollabSphere",
    stack: "React · Node.js · Socket.IO · Semantic search",
    description:
      "A place for developers to work together, with live chat, AI help with planning, a check for missing skills, and matching people to teammates by what they know.",
  },
];

/** Roles and wins worth a line, not a section. */
const achievements: Array<{ label: string; href?: string }> = [
  { label: "Tech Head — PICT INC" },
  { label: "Tech Team — Startup & Innovation Cell, PICT" },
  { label: "4× hackathon winner — AI, backend and app development" },
  {
    label: "Published a fine-tuned Qwen 0.5B for natural-language-to-shell translation",
    href: "https://huggingface.co/Manas200/shellm-qwen-0.5b-nl2sh-finetuned",
  },
];

const blog: Blog = {
  path: "/blog",
  label: "Blog",
  title: "Writing about AI and how it works",
  description: `The latest things I have been writing and learning`,
  // Create new blog posts by adding a new .mdx file to app/blog/posts
  // All posts will be listed on the /blog route
};
const explainers: Blog = {
  path: "/explainers",
  label: "Explainers",
  title: "Explainers",

  description: "Research papers explained in simple words",
};

const learn: Blog = {
  path: "/learn",
  label: "Learn",
  title: `Learn with ${person.name}`,
  description: `Step-by-step notebooks and lessons by ${person.name}`,
};

const work: Work = {
  path: "/work",
  label: "Work",
  title: `Projects – ${person.name}`,
  description: `Design and dev projects by ${person.name}`,
  // Create new project pages by adding a new .mdx file to app/blog/posts
  // All projects will be listed on the /home and /work routes
};

const gallery: Gallery = {
  path: "/gallery",
  label: "Gallery",
  title: `Photo gallery – ${person.name}`,
  description: `Photos by ${person.name}`,
  // Images by https://lorant.one
  // These are placeholder images, replace with your own
  images: [
    {
      src: "/images/gallery/horizontal-1.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-4.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/horizontal-3.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-1.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/vertical-2.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/horizontal-2.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/horizontal-4.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-3.jpg",
      alt: "image",
      orientation: "vertical",
    },
  ],
};

const heroWords = [
  { w: "Share Magic", tag: "software that matters" },
  { w: "Build", tag: "software that matters" },
  { w: "Ship", tag: "fast, iteratively, boldly" },
  { w: "Architect", tag: "systems that last" },
  { w: "Innovate", tag: "at the edge of what's possible" },
  { w: "Engineer", tag: "with intention" },
  { w: "Create", tag: "things I'm proud of" },
  { w: "Deploy", tag: "ideas into reality" },
  { w: "Design", tag: "for the humans behind the screen" },
  { w: "Automate", tag: "the boring stuff" },
  { w: "Scale", tag: "without losing the soul" },
  { w: "Dream", tag: "beyond the obvious" },
  { w: "Listen", tag: "before I write a line of code" },
  { w: "Wonder", tag: "about everything" },
  { w: "Empathize", tag: "with every user" },
  { w: "Grow", tag: "every single day" },
];

export {
  person,
  social,
  newsletter,
  home,
  about,
  achievements,
  projects,
  blog,
  work,
  gallery,
  learn,
  explainers,
  heroWords,
};
