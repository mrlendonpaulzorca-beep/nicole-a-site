import React, { useEffect, useRef, useState } from "react";
import "./styles.css";

/* ---------- Reveal-on-scroll wrapper ---------- */
function Reveal({
  children,
  as: Tag = "div",
  className = "",
}: {
  children: React.ReactNode;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    // @ts-ignore - dynamic tag with ref
    <Tag
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </Tag>
  );
}

/* ---------- Animated stat counter ---------- */
function StatCounter({
  target,
  suffix = "",
  label,
}: {
  target: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started) {
            setStarted(true);
            const duration = 1200;
            const start = performance.now();
            function tick(now: number) {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              setValue(Math.round(target * eased));
              if (progress < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return (
    <div className="stat-box" ref={ref}>
      <div className="stat-num">
        {value}
        {suffix}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
      setShowBackToTop(scrollTop > 500);

      const sections = document.querySelectorAll("section[id]");
      let currentId = "";
      const scrollPos = scrollTop + 120;
      sections.forEach((sec) => {
        const el = sec as HTMLElement;
        if (scrollPos >= el.offsetTop) currentId = el.id;
      });
      setActiveSection(currentId);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLink = (href: string, label: string, extraClass = "") => (
    <a
      href={href}
      className={`${extraClass} ${
        activeSection === href.replace("#", "") ? "active" : ""
      }`}
      onClick={() => setMenuOpen(false)}
    >
      {label}
    </a>
  );

  return (
    <>
      <div className="progress-bar" style={{ width: `${progress}%` }} />

      <header className="site-header">
        <div className="wrap header-inner">
          <div className="logo">
            Nicole <span>Artates</span>
          </div>
          <button
            className="menu-btn"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            &#9776;
          </button>
          <nav id="navLinks" className={menuOpen ? "open" : ""}>
            {navLink("#about", "About")}
            {navLink("#experience", "Experience")}
            {navLink("#skills", "Skills")}
            {navLink("#certifications", "Certifications")}
            {navLink("#contact", "Contact", "nav-cta")}
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-text">
            <span className="eyebrow">
              Provider Services &bull; Healthcare Insurance
            </span>
            <h1>Nicole Teofilo Artates</h1>
            <p className="hero-role">Healthcare Insurance Professional</p>
            <p className="hero-sub">
              Over 5 years of experience supporting healthcare providers with
              eligibility verification, benefits, claims, and prior
              authorization &mdash; committed to accuracy, compliance, and
              dependable service.
            </p>
            <div className="hero-actions">
              <a href="#contact" className="btn btn-primary">
                Get in Touch
              </a>
              <a href="#experience" className="btn btn-ghost">
                View Experience
              </a>
              <a
                href="/Nicole_Artates_Resume.pdf"
                className="btn btn-outline"
                download
              >
                <span className="btn-icon">&#8681;</span> Download Resume
              </a>
            </div>
          </div>
          <div className="hero-avatar">
            <div className="avatar-circle">
              <span className="avatar-ring"></span>
              <img
                src="/profile.jpg"
                alt="Nicole Teofilo Artates"
                className="avatar-photo"
              />
            </div>
          </div>
        </div>

        <div className="wrap stats-strip">
          <StatCounter
            target={5}
            suffix="+"
            label="Years in Provider Services"
          />
          <StatCounter target={13} label="Core Competencies" />
          <StatCounter target={7} label="Systems & Tools Used" />
          <StatCounter target={100} suffix="%" label="HIPAA Compliant" />
        </div>
      </section>

      <section id="about" className="about">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="section-tag">About</span>
            <h2>Professional Summary</h2>
          </Reveal>
          <Reveal as="p" className="about-text">
            Healthcare insurance professional with over 5 years of experience in
            Provider Services. Experienced in assisting healthcare providers
            with inquiries about member eligibility, insurance benefits, claims,
            prior authorization, and coverage. Proficient in healthcare systems
            and Microsoft Office tools, with experience handling high-volume
            provider calls, documenting interactions accurately, and resolving
            insurance-related concerns while meeting quality and productivity
            standards.
          </Reveal>
        </div>
      </section>

      <section id="skills" className="skills">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="section-tag">Core Competencies</span>
            <h2>What I Bring</h2>
          </Reveal>
          <Reveal className="pill-grid">
            {[
              "Provider Services",
              "Healthcare Insurance",
              "Eligibility Verification",
              "Benefits Verification",
              "Claims Inquiry",
              "Prior Authorization",
              "Commercial Medical Plans",
              "Provider Support",
              "Customer Service",
              "Appeals",
              "Documentation",
              "HIPAA Compliance",
              "Data Entry",
            ].map((skill) => (
              <span className="pill" key={skill}>
                {skill}
              </span>
            ))}
          </Reveal>

          <Reveal className="tools">
            <h3>Systems &amp; Tools</h3>
            <div className="pill-grid tools-grid">
              {[
                "Quickbase",
                "MedCompass",
                "Five9",
                "Microsoft Excel",
                "Microsoft Outlook",
                "Microsoft Teams",
                "Google Workspace",
              ].map((tool) => (
                <span className="pill pill-alt" key={tool}>
                  {tool}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section id="experience" className="experience">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="section-tag">Experience</span>
            <h2>Work History</h2>
          </Reveal>

          <div className="timeline">
            <Reveal as="div" className="tl-item">
              <div className="tl-dot"></div>
              <div className="tl-card">
                <div className="tl-meta">
                  <span className="tl-date">May 2021 &ndash; August 2026</span>
                </div>
                <h3>
                  Customer Service Representative &mdash; Provider Services
                </h3>
                <p className="tl-company">Sagility Iloilo</p>
                <ul>
                  <li>
                    Assisted healthcare providers with inquiries about member
                    eligibility, insurance benefits, coverage, claims, and prior
                    authorization.
                  </li>
                  <li>
                    Verified member eligibility, plan benefits, coverage
                    limitations, and authorization requirements for commercial
                    medical health plans.
                  </li>
                  <li>
                    Handled claim-related inquiries, including claim status,
                    payment, denials, and other provider concerns.
                  </li>
                  <li>
                    Checked prior authorization status and provided information
                    regarding authorization requirements and procedures.
                  </li>
                  <li>
                    Supported appeals-related inquiries and provided information
                    based on available plan guidelines and procedures.
                  </li>
                  <li>
                    Documented provider interactions and actions taken
                    accurately in the appropriate systems.
                  </li>
                  <li>
                    Handled high-volume provider calls while consistently
                    meeting established quality and productivity standards.
                  </li>
                  <li>
                    Utilized Quickbase, MedCompass, Five9, Microsoft Outlook,
                    Microsoft Teams, Microsoft Excel, and Google Workspace in
                    daily operations.
                  </li>
                  <li>
                    Maintained HIPAA, privacy, and company policies when
                    handling confidential member and healthcare information.
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="education" className="education">
        <div className="wrap edu-grid">
          <Reveal className="edu-block">
            <span className="section-tag">Education</span>
            <h2>Academic Background</h2>
            <div className="edu-card">
              <h3>Bachelor of Secondary Education</h3>
              <p className="edu-sub">Major in Mathematics</p>
              <p className="edu-school">
                Aklan State University &mdash; Main Campus, Banga, Aklan,
                Philippines
              </p>
              <p className="edu-year">2019</p>
            </div>
          </Reveal>
          <Reveal className="edu-block">
            <span className="section-tag">Eligibility</span>
            <h2>Licensure &amp; Exams</h2>
            <ul className="eligibility-list">
              <li>
                <span className="check">&#10003;</span>
                Licensure Examination for Teachers &mdash; Passed
                <span className="edu-year block">September 29, 2019</span>
              </li>
              <li>
                <span className="check">&#10003;</span>
                Civil Service Examination &mdash; Passed
                <span className="edu-year block">August 6, 2017</span>
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="certifications" className="certifications">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="section-tag">Certifications</span>
            <h2>Compliance &amp; Training</h2>
          </Reveal>
          <Reveal className="cert-card">
            <div className="cert-badge">&#128737;</div>
            <div className="cert-info">
              <h3>HIPAA Compliance Training Program</h3>
              <p className="cert-issuer">
                HIPAA Training.US &mdash; 0.5 Credit Hours
              </p>
              <p className="cert-desc">
                Covered Introduction to HIPAA, the Privacy Rule, the Security
                Rule, Breach Notification &amp; Enforcement, and HIPAA
                Compliance Best Practices.
              </p>
              <div className="cert-dates">
                <span>Issued: August 17, 2026</span>
                <span>Expires: August 17, 2027</span>
              </div>
              <p className="cert-id">Certificate ID: HIPAA-0112099</p>
              <a
                href="/HIPAA_Certificate_Artates.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                <span className="btn-icon">&#128065;</span> View Certificate
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="contact" className="contact">
        <div className="wrap">
          <Reveal className="contact-card">
            <span className="section-tag">Contact</span>
            <h2>Let&rsquo;s Connect</h2>
            <p className="contact-sub">
              Available for Provider Services, healthcare insurance support, and
              related administrative roles.
            </p>
            <div className="contact-details">
              <a
                href="mailto:nicoleteofiloartates@gmail.com"
                className="contact-item"
              >
                <span className="contact-icon">&#9993;</span>{" "}
                nicoleteofiloartates@gmail.com
              </a>
              <a href="tel:+639171509854" className="contact-item">
                <span className="contact-icon">&#9742;</span> +63 917 150 9854
              </a>
              <span className="contact-item">
                <span className="contact-icon">&#128205;</span> Aklan,
                Philippines
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <footer>
        <div className="wrap">
          &copy; {new Date().getFullYear()} Nicole Teofilo Artates. All rights
          reserved.
        </div>
      </footer>

      <button
        className={`back-to-top ${showBackToTop ? "visible" : ""}`}
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        &#8593;
      </button>
    </>
  );
}
