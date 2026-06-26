// ============================================================
// RepoMind Landing Page
// A dark-themed, AI-powered codebase onboarding product page.
// Built with React — no external component libraries required.
// ============================================================

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// ─────────────────────────────────────────
// CONSTANTS — Edit content here without
// touching any layout or styling code.
// ─────────────────────────────────────────

/** Links rendered in the top navigation bar */
const NAV_LINKS = ["Features", "How it works", "Tech stack"];

/** Feature cards shown in the Features section */
const FEATURES = [
  {
    // Search / query icon
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
    ),
    title: "Ask anything about your codebase",
    desc: "Natural language queries answered with precise, cited code references. No more grep-ing through hundreds of files.",
  },
  {
    // Code brackets icon
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
    title: "AST-aware code chunking",
    desc: "Powered by Tree-sitter, code is indexed by functions and classes — not arbitrary character windows. Smarter retrieval, better answers.",
  },
  {
    // Layers / stack icon
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    ),
    title: "Commit history intelligence",
    desc: "Every file carries the story of how it evolved. Ask why a decision was made, and get answers backed by actual commit history.",
  },
  {
    // File / document icon
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>
      </svg>
    ),
    title: "Live re-indexing on push",
    desc: "GitHub Webhooks trigger automatic delta re-indexing on every push to main. Your answers are always up to date.",
  },
  {
    // Chat bubble icon
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
    title: "Conversational memory",
    desc: "Follow-up questions just work. Ask 'what about logout?' after asking about auth — context carries across the conversation.",
  },
  {
    // Activity / waveform icon
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
    title: "Two-stage re-ranking",
    desc: "ChromaDB retrieves candidates, Cohere cross-encoder re-ranks them. Higher precision, fewer hallucinations.",
  },
];

/** Steps shown in the "How it works" section */
const STEPS = [
  { num: "01", title: "Connect your repo", desc: "Sign in with GitHub and paste any repository URL. Public or private — RepoMind handles both." },
  { num: "02", title: "Automatic indexing", desc: "Tree-sitter parses every file into semantic chunks. OpenAI embeddings are generated and stored in ChromaDB with full metadata." },
  { num: "03", title: "Ask your codebase", desc: "Type any question in plain English. The RAG pipeline retrieves, re-ranks, and streams a cited answer back in seconds." },
];

/** Pills in the scrolling tech-stack marquee */
const TECH = ["React", "Node.js", "Express", "MongoDB", "ChromaDB", "OpenAI", "Cohere", "Tree-sitter", "BullMQ", "Redis", "Socket.IO", "Docker"];

// ─────────────────────────────────────────
// BRAND ICON
// Geometric hexagon / node-graph mark.
// Replaces the previous simple search icon.
// ─────────────────────────────────────────

/**
 * RepoMindIcon — the brand logo mark used in the navbar and footer.
 * It's a standalone SVG so it can be resized easily via width/height props.
 */
function RepoMindIcon({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Dark rounded-square background with subtle border */}
      <rect width="64" height="64" rx="12" fill="#111111" stroke="#2a2a2a" strokeWidth="1"/>

      {/* Outer hexagon outline — represents a connected graph / repo structure */}
      <polyline
        points="32,10 54,22 54,42 32,54 10,42 10,22 32,10"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Vertical axis divider line — subtle at 25% opacity */}
      <line x1="32" y1="10" x2="32" y2="54" stroke="#ffffff" strokeWidth="1" opacity="0.25"/>

      {/* Top horizontal guide line */}
      <line x1="10" y1="22" x2="54" y2="22" stroke="#ffffff" strokeWidth="1" opacity="0.25"/>

      {/* Bottom horizontal guide line */}
      <line x1="10" y1="42" x2="54" y2="42" stroke="#ffffff" strokeWidth="1" opacity="0.25"/>

      {/* Centre node — main focal point */}
      <circle cx="32" cy="32" r="4" fill="#ffffff"/>

      {/* Six corner nodes — one at each hexagon vertex */}
      <circle cx="32" cy="10" r="2.5" fill="#ffffff"/>  {/* top */}
      <circle cx="54" cy="22" r="2.5" fill="#ffffff"/>  {/* top-right */}
      <circle cx="54" cy="42" r="2.5" fill="#ffffff"/>  {/* bottom-right */}
      <circle cx="32" cy="54" r="2.5" fill="#ffffff"/>  {/* bottom */}
      <circle cx="10" cy="42" r="2.5" fill="#ffffff"/>  {/* bottom-left */}
      <circle cx="10" cy="22" r="2.5" fill="#ffffff"/>  {/* top-left */}
    </svg>
  );
}

// ─────────────────────────────────────────
// UTILITY HOOKS
// ─────────────────────────────────────────

/**
 * useInView — returns true once the element attached to `ref`
 * enters the viewport (threshold: 15% visible).
 * Used to drive the scroll-triggered fade-in animations.
 */
function useInView(ref) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return visible;
}

// ─────────────────────────────────────────
// ANIMATION WRAPPER
// ─────────────────────────────────────────

/**
 * FadeIn — wraps any children in a div that fades + slides up
 * when it scrolls into view. Uses useInView internally.
 *
 * Props:
 *   children  — content to animate
 *   delay     — CSS transition delay in seconds (stagger children)
 *   className — forwarded to the wrapper div
 */
function FadeIn({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const visible = useInView(ref);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────
// MAIN PAGE COMPONENT
// ─────────────────────────────────────────

export default function LandingPage() {
  // Tracks whether the user has scrolled past 20px —
  // used to apply the frosted-glass nav background.
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  // Typewriter state: stores the currently-visible portion of the demo prompt.
  const [typed, setTyped] = useState("");
  const fullText = "Where is the authentication logic handled?";

  // ── Scroll listener (nav background effect) ──
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ── Typewriter effect (hero terminal demo) ──
  // Increments one character every 55 ms until the full string is shown.
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setTyped(fullText.slice(0, i));
      i++;
      if (i > fullText.length) clearInterval(interval);
    }, 55);
    return () => clearInterval(interval);
  }, []);

  // ─────────────────────────────────────────────
  return (
    <div style={{
      background: "#080810",
      minHeight: "100vh",
      color: "#e8e8f0",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      overflowX: "hidden",
    }}>

      {/* ── GLOBAL STYLES ──────────────────────────────────────
          Inlined here so the component is fully self-contained.
          Includes:
            • Google Fonts import (DM Sans + Syne)
            • CSS reset
            • Scrollbar styling
            • Reusable utility classes (.btn-primary, .feature-card, etc.)
            • Keyframe animations (pulse-ring, float, marquee)
      ──────────────────────────────────────────────────────── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Syne:wght@600;700;800&display=swap');

        /* Box-sizing reset */
        * { box-sizing: border-box; margin: 0; padding: 0; }

        /* Smooth anchor scrolling */
        html { scroll-behavior: smooth; }

        /* Custom thin scrollbar */
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #080810; }
        ::-webkit-scrollbar-thumb { background: #4f46e5; border-radius: 2px; }

        /* Navigation link style */
        .nav-link { color: #94939f; font-size: 14px; text-decoration: none; transition: color .2s; cursor: pointer; }
        .nav-link:hover { color: #e8e8f0; }

        /* Primary CTA button — indigo fill */
        .btn-primary {
          background: #4f46e5; color: #fff; border: none;
          padding: 12px 28px; border-radius: 8px;
          font-size: 14px; font-weight: 500; cursor: pointer;
          transition: background .2s, transform .15s, box-shadow .2s;
          font-family: inherit;
        }
        .btn-primary:hover { background: #6366f1; transform: translateY(-1px); box-shadow: 0 8px 32px rgba(99,102,241,.35); }
        .btn-primary:active { transform: scale(.97); }

        /* Ghost / outline button */
        .btn-ghost {
          background: transparent; color: #94939f;
          border: 1px solid #1e1e2e; padding: 11px 22px;
          border-radius: 8px; font-size: 14px; cursor: pointer;
          transition: all .2s; font-family: inherit;
        }
        .btn-ghost:hover { border-color: #4f46e5; color: #e8e8f0; }

        /* Feature grid card */
        .feature-card {
          background: #0d0d1a; border: 1px solid #1a1a2e;
          border-radius: 14px; padding: 28px;
          transition: border-color .25s, transform .25s, box-shadow .25s;
          cursor: default;
        }
        .feature-card:hover { border-color: #4f46e5; transform: translateY(-4px); box-shadow: 0 16px 48px rgba(79,70,229,.12); }

        /* Tech-stack pill badge */
        .tech-pill {
          background: #0d0d1a; border: 1px solid #1a1a2e;
          border-radius: 99px; padding: 7px 16px;
          font-size: 13px; color: #94939f;
          transition: all .2s; white-space: nowrap;
        }
        .tech-pill:hover { border-color: #4f46e5; color: #a5b4fc; }

        /* Pulsing glow — used on the hero background ring and cursor blink */
        @keyframes pulse-ring { 0%,100%{opacity:.15} 50%{opacity:.35} }

        /* Gentle float for the terminal demo card */
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }

        /* Infinite horizontal scroll for the tech stack marquee */
        @keyframes marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        .marquee-inner { display:flex; gap:12px; animation: marquee 22s linear infinite; width: max-content; }
        .marquee-inner:hover { animation-play-state: paused; }
      `}</style>

      {/* ══════════════════════════════════════════════
          NAV — Fixed top bar.
          Background and border fade in on scroll via
          the `scrolled` state flag.
      ══════════════════════════════════════════════ */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "0 5%",
        /* Frosted-glass effect once the user scrolls */
        background: scrolled ? "rgba(8,8,16,.85)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid #1a1a2e" : "1px solid transparent",
        transition: "all .3s",
        display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px",
      }}>

        {/* Brand mark: new geometric icon + wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Updated brand icon — geometric hexagon node-graph */}
          <RepoMindIcon size={32} />

          {/* Wordmark — Syne display font, unchanged from original */}
          <span style={{
            fontFamily: "'Syne', sans-serif",
            fontWeight: 700,
            fontSize: 18,
            color: "#e8e8f0",
            letterSpacing: "-.01em",
          }}>
            RepoMind
          </span>
        </div>

        {/* Navigation links — anchor-scroll to each section */}
        <div style={{ display: "flex", gap: "32px" }}>
          {NAV_LINKS.map(l => (
            <a key={l} className="nav-link" href={`#${l.toLowerCase().replace(/ /g, "-")}`}>
              {l}
            </a>
          ))}
        </div>

        {/* Primary CTA in nav */}
        <button className="btn-primary" onClick={() => navigate("/login")} style={{ padding: "9px 20px", fontSize: 13 }}>
          Sign in with GitHub
        </button>
      </nav>

      {/* ══════════════════════════════════════════════
          HERO — Full-viewport opening section.
          Contains:
            • Ambient background glow + dot grid
            • Badge pill ("AI-POWERED…")
            • Headline + subheading
            • Two CTA buttons
            • Animated terminal demo card
      ══════════════════════════════════════════════ */}
      <section style={{
        minHeight: "100vh",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        padding: "120px 5% 80px",
        position: "relative",
        textAlign: "center",
      }}>

        {/* Radial glow — pulsing indigo blob centred behind hero text */}
        <div style={{
          position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)",
          width: 600, height: 600,
          background: "radial-gradient(circle, rgba(79,70,229,.18) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "pulse-ring 4s ease-in-out infinite",
        }} />

        {/* Dot-grid texture overlay */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: "radial-gradient(#1a1a2e 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          opacity: .4,
          pointerEvents: "none",
        }} />

        {/* Hero content — sits above both background layers */}
        <div style={{ position: "relative", zIndex: 1, maxWidth: 780 }}>

          {/* Status badge pill */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "#0d0d1a", border: "1px solid #1a1a2e", borderRadius: 99,
            padding: "6px 14px", marginBottom: 32,
          }}>
            {/* Green "live" indicator dot */}
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 8px #4ade80" }} />
            <span style={{ fontSize: 12, color: "#94939f", letterSpacing: ".04em" }}>
              AI-POWERED CODEBASE ONBOARDING
            </span>
          </div>

          {/* Main headline */}
          <h1 style={{
            fontFamily: "'Syne', sans-serif", fontWeight: 800,
            fontSize: "clamp(42px, 7vw, 76px)",
            lineHeight: 1.05, letterSpacing: "-.03em",
            color: "#f0f0fa", marginBottom: 24,
          }}>
            Ask your codebase<br />
            <span style={{ color: "#6366f1" }}>anything.</span>
          </h1>

          {/* Subheading */}
          <p style={{
            fontSize: "clamp(15px, 2vw, 18px)", color: "#6b6b80",
            lineHeight: 1.7, maxWidth: 560, margin: "0 auto 48px", fontWeight: 300,
          }}>
            RepoMind indexes your entire GitHub repository — structure, logic, and commit history —
            so new developers can onboard in minutes, not weeks.
          </p>

          {/* CTA button row */}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 64 }}>
            {/* Primary action */}
            <button className="btn-primary" onClick={() => navigate("/login")} style={{ padding: "14px 32px", fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
              {/* GitHub mark SVG */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              Connect GitHub repo
            </button>

            {/* Secondary / ghost action */}
            <button className="btn-ghost" style={{ padding: "14px 28px", fontSize: 15 }}>
              View architecture ↗
            </button>
          </div>

          {/* ── Fake terminal demo card ──────────────────────────
              Simulates a Q&A interaction between the user and RepoMind.
              The typed question uses the typewriter effect from state.
              The card floats gently on a CSS animation.
          ──────────────────────────────────────────────────────── */}
          <div style={{
            background: "#0a0a14",
            border: "1px solid #1a1a2e",
            borderRadius: 14,
            padding: "20px 24px",
            textAlign: "left",
            maxWidth: 580,
            margin: "0 auto",
            animation: "float 5s ease-in-out infinite",
          }}>
            {/* Traffic-light window controls (purely decorative) */}
            <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
              {["#ff5f56", "#ffbd2e", "#27c93f"].map(c => (
                <div key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c }} />
              ))}
            </div>

            {/* User's question (typewriter animated) */}
            <div style={{ fontSize: 13, color: "#4b5563", marginBottom: 8, fontFamily: "monospace" }}>You</div>
            <div style={{ fontSize: 14, color: "#a5b4fc", fontFamily: "monospace", marginBottom: 16, minHeight: 20 }}>
              {typed}
              {/* Blinking cursor caret */}
              <span style={{ borderRight: "2px solid #6366f1", marginLeft: 1, animation: "pulse-ring 1s infinite" }}> </span>
            </div>

            {/* RepoMind's cited answer */}
            <div style={{ fontSize: 13, color: "#4b5563", marginBottom: 8, fontFamily: "monospace" }}>RepoMind</div>
            <div style={{ fontSize: 13, color: "#6b7280", fontFamily: "monospace", lineHeight: 1.6 }}>
              Authentication is handled in{" "}
              <span style={{ color: "#6366f1" }}>src/auth/passport.js</span>
              {" "}line 42. The{" "}
              <span style={{ color: "#6366f1" }}>verifyGitHubToken()</span>
              {" "}function validates the OAuth token and issues a signed JWT...
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURES — 3-column responsive grid.
          Each card fades in with a small stagger delay
          (delay = index × 80 ms).
      ══════════════════════════════════════════════ */}
      <section id="features" style={{ padding: "100px 5%", maxWidth: 1200, margin: "0 auto" }}>

        {/* Section header */}
        <FadeIn>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <div style={{ fontSize: 12, color: "#4f46e5", letterSpacing: ".1em", fontWeight: 500, marginBottom: 12 }}>
              FEATURES
            </div>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "clamp(28px, 4vw, 42px)", color: "#f0f0fa", letterSpacing: "-.02em" }}>
              Everything a new dev needs
            </h2>
            <p style={{ color: "#6b6b80", marginTop: 12, fontSize: 16, maxWidth: 480, margin: "12px auto 0" }}>
              Built specifically for large, complex codebases where reading files alone isn't enough.
            </p>
          </div>
        </FadeIn>

        {/* Feature cards grid — auto-fills columns, min 300 px each */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          {FEATURES.map((f, i) => (
            <FadeIn key={f.title} delay={i * 0.08}>
              <div className="feature-card">
                {/* Icon badge */}
                <div style={{
                  width: 42, height: 42,
                  background: "#13132a", border: "1px solid #1e1e3a", borderRadius: 10,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#6366f1", marginBottom: 18,
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 600, color: "#e8e8f0", marginBottom: 10 }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: 14, color: "#6b6b80", lineHeight: 1.65 }}>{f.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          HOW IT WORKS — Numbered vertical stepper.
          Steps are separated by a subtle divider line.
      ══════════════════════════════════════════════ */}
      <section id="how-it-works" style={{ padding: "100px 5%", maxWidth: 900, margin: "0 auto" }}>

        {/* Section header */}
        <FadeIn>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <div style={{ fontSize: 12, color: "#4f46e5", letterSpacing: ".1em", fontWeight: 500, marginBottom: 12 }}>
              HOW IT WORKS
            </div>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "clamp(28px, 4vw, 42px)", color: "#f0f0fa", letterSpacing: "-.02em" }}>
              From repo to answers in minutes
            </h2>
          </div>
        </FadeIn>

        {/* Step rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {STEPS.map((s, i) => (
            <FadeIn key={s.num} delay={i * 0.12}>
              <div style={{
                display: "grid",
                gridTemplateColumns: "80px 1fr",
                gap: 24,
                padding: "32px 0",
                /* Divider only between steps, not after the last one */
                borderBottom: i < STEPS.length - 1 ? "1px solid #1a1a2e" : "none",
                alignItems: "start",
              }}>
                {/* Large decorative step number — very low-contrast intentionally */}
                <div style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 36, fontWeight: 800,
                  color: "#1e1e3a", lineHeight: 1,
                }}>
                  {s.num}
                </div>

                {/* Step title + description */}
                <div>
                  <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 600, color: "#e8e8f0", marginBottom: 10 }}>
                    {s.title}
                  </h3>
                  <p style={{ fontSize: 15, color: "#6b6b80", lineHeight: 1.7 }}>{s.desc}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          TECH STACK MARQUEE — Horizontally scrolling
          row of tech-pill badges. The list is doubled
          ([...TECH, ...TECH]) so the loop is seamless.
          Hover pauses the animation.
      ══════════════════════════════════════════════ */}
      <section id="tech-stack" style={{
        padding: "60px 0",
        overflow: "hidden",
        borderTop: "1px solid #1a1a2e",
        borderBottom: "1px solid #1a1a2e",
      }}>
        <div style={{ fontSize: 12, color: "#4b5563", letterSpacing: ".1em", textAlign: "center", marginBottom: 24 }}>
          BUILT WITH
        </div>

        {/* Overflow container clips the animation */}
        <div style={{ overflow: "hidden" }}>
          {/* Double the array so the marquee loops without a visible gap */}
          <div className="marquee-inner">
            {[...TECH, ...TECH].map((t, i) => (
              <div key={i} className="tech-pill">{t}</div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          CTA — Bottom conversion section.
          Centred layout with an ambient glow behind it.
      ══════════════════════════════════════════════ */}
      <section style={{ padding: "120px 5%", textAlign: "center", position: "relative" }}>

        {/* Background ellipse glow */}
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
          width: 500, height: 300,
          background: "radial-gradient(ellipse, rgba(79,70,229,.15) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <FadeIn>
          <h2 style={{
            fontFamily: "'Syne', sans-serif", fontWeight: 800,
            fontSize: "clamp(32px, 5vw, 56px)",
            color: "#f0f0fa", letterSpacing: "-.03em", marginBottom: 20,
          }}>
            Stop reading.<br />Start asking.
          </h2>
          <p style={{ color: "#6b6b80", fontSize: 17, marginBottom: 40, maxWidth: 420, margin: "0 auto 40px" }}>
            Connect your first repo and get answers in under 3 minutes.
          </p>

          {/* Final CTA button */}
          <button className="btn-primary" onClick={() => navigate("/login")} style={{ padding: "16px 40px", fontSize: 16, display: "inline-flex", alignItems: "center", gap: 10 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            Get started free
          </button>
        </FadeIn>
      </section>

      {/* ══════════════════════════════════════════════
          FOOTER — Minimal bar with brand, attribution,
          and a GitHub link.
      ══════════════════════════════════════════════ */}
      <footer style={{
        borderTop: "1px solid #1a1a2e",
        padding: "32px 5%",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 16,
      }}>
        {/* Footer brand mark — smaller variant of the nav logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <RepoMindIcon size={24} />
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, color: "#6b6b80" }}>
            RepoMind
          </span>
        </div>

        {/* Technology attribution */}
        <span style={{ fontSize: 13, color: "#3a3a4a" }}>
          Built with React · Node.js · OpenAI · ChromaDB
        </span>

        {/* GitHub external link */}
        <a
          href="https://github.com"
          style={{ color: "#4b5563", fontSize: 13, textDecoration: "none", transition: "color .2s" }}
          onMouseOver={e => e.target.style.color = "#a5b4fc"}
          onMouseOut={e => e.target.style.color = "#4b5563"}
        >
          GitHub ↗
        </a>
      </footer>

    </div>
  );
}