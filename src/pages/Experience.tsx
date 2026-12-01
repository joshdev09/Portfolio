import { useEffect, useRef, useState } from "react";

interface Role {
  title: string;
  dateRange: string;
  duration: string;
  description: string;
  tags: string[];
}

interface ExperienceEntry {
  initials: string;
  org: string;
  meta: string;
  roles: Role[];
}

const experiences: ExperienceEntry[] = [
  {
    initials: "FR",
    org: "FlyRank AI",
    meta: "Internship · Remote",
    roles: [
      {
        title: "Front-end AI Engineer",
        dateRange: "Jun 2026 – Present",
        duration: "2 mos",
        description:
          "Interning as a Front-end AI Engineer, focusing on building and integrating AI-powered interfaces for organic growth tooling.",
        tags: ["Front-End Development", "AI Integration"],
      },
    ],
  },
  {
    initials: "GDG",
    org: "Google Developers Group on Campus",
    meta: "Holy Angel University · Angeles, Central Luzon",
    roles: [
      {
        title: "Web Development Lead",
        dateRange: "May 2026 – Present",
        duration: "3 mos",
        description:
          "Appointed as Web Development Lead at Google Developers Group on Campus (GDGoC). Leading web development initiatives, mentoring team members, and collaborating on projects that promote technology, innovation, and skill development within the student developer community.",
        tags: ["Front-End Development", "Web Design", "Mentorship"],
      },
      {
        title: "AI / ML Engineer Staff",
        dateRange: "Sep 2025 – March 2026",
        duration: "7 mos",
        description:
          "Former AI/ML Engineer Staff at Holy Angel University. Collaborated with team leads in planning and executing workshops focused on artificial intelligence and machine learning. Supported event organization, technical preparation, and knowledge-sharing initiatives to help students explore emerging technologies.",
        tags: ["RAG", "Artificial Intelligence"],
      },
    ],
  },
  {
    initials: "DC",
    org: "DEVCON Pampanga",
    meta: "Full-time · Angeles, Central Luzon",
    roles: [
      {
        title: "Core Member — DEVCON Kids Specialist",
        dateRange: "May 2026 – Present",
        duration: "3 mos",
        description:
          "Core Member of DEVCON Pampanga and actively involved in DEVCON Kids tier specialist. I contribute to community-driven programs that promote technology education and digital literacy, particularly among young learners. Through workshops and outreach activities, I help introduce children to technology concepts and basic programming, inspiring their interest in innovation and software development from an early age.",
        tags: ["Micro:bit", "Youth Education", "Leadership Development"],
      },
    ],
  },
];

// Two-way reveal: visible when in viewport, hidden when scrolled past/before
function useScrollReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

function revealStyle(
  visible: boolean,
  delay: number = 0
): React.CSSProperties {
  return {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0px)" : "translateY(24px)",
    transition: `opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms,
                 transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
    willChange: "opacity, transform",
  };
}

function ExperienceCard({
  entry,
  index,
  showDivider,
}: {
  entry: ExperienceEntry;
  index: number;
  showDivider: boolean;
}) {
  const { ref, visible } = useScrollReveal();

  return (
    <div ref={ref} style={revealStyle(visible, index * 60)}>
      <div className="flex gap-4">
        {/* Avatar badge */}
        <div
          style={{
            width: "40px",
            minWidth: "40px",
            height: "40px",
            borderRadius: "10px",
            background: "#ffffff",
            border: "1px solid #eae2df",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "11px",
            fontWeight: 700,
            color: "#c80042",
            letterSpacing: "0.03em",
            alignSelf: "flex-start",
            marginTop: "2px",
            flexShrink: 0,
            boxShadow: "0 2px 8px rgba(20,11,14,0.04)",
          }}
        >
          {entry.initials}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: "15px", fontWeight: 600, color: "#140b0e", margin: "0 0 2px" }}>
            {entry.org}
          </p>
          <p style={{ fontSize: "13px", color: "#8a767d", margin: "0 0 16px" }}>
            {entry.meta}
          </p>

          {/* Timeline rail */}
          <div
            style={{
              borderLeft: "1px solid #e6dadf",
              paddingLeft: "20px",
              marginLeft: "3px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {entry.roles.map((role, j) => (
              <div
                key={role.title}
                style={{
                  position: "relative",
                  paddingBottom: j < entry.roles.length - 1 ? "20px" : 0,
                }}
              >
                {/* Timeline dot */}
                <span
                  style={{
                    position: "absolute",
                    left: "-24px",
                    top: "5px",
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    backgroundColor: "#faf7f5",
                    border: "1.5px solid #d30048",
                    display: "block",
                  }}
                />

                <p style={{ fontSize: "14px", fontWeight: 600, color: "#140b0e", margin: "0 0 3px" }}>
                  {role.title}
                </p>
                <p
                  style={{
                    fontSize: "10px",
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    color: "#8a767d",
                    fontFamily: "monospace",
                    margin: "0 0 8px",
                  }}
                >
                  {role.dateRange} · {role.duration}
                </p>
                <p style={{ fontSize: "14px", color: "#4f3f45", lineHeight: 1.65, margin: "0 0 10px" }}>
                  {role.description}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {role.tags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontSize: "11px",
                        color: "#8f1d44",
                        background: "#fff0f5",
                        border: "1px solid #f4d2de",
                        borderRadius: "4px",
                        padding: "2px 8px",
                        fontWeight: 500,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showDivider && (
        <div style={{ height: "1px", background: "#eae2df", marginTop: "2.5rem" }} />
      )}
    </div>
  );
}

export default function Experience() {
  const { ref: headingRef, visible: headingVisible } = useScrollReveal(0.1);

  return (
    <div style={{ backgroundColor: "#faf7f5", width: "100%", borderTop: "1px solid #eae2df" }}>
      <section
        style={{
          maxWidth: "42rem",
          margin: "0 auto",
          padding: "4rem 1.5rem",
        }}
      >
        {/* Heading */}
        <div
          ref={headingRef}
          style={revealStyle(headingVisible, 0)}
        >
          <h2
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              letterSpacing: "-0.025em",
              color: "#140b0e",
              margin: "0 0 8px",
              fontFamily: "'Syne', sans-serif",
            }}
          >
            experience
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#5c4b51",
              lineHeight: 1.65,
              maxWidth: "800px",
              margin: "0 0 3rem",
            }}
          >
            Building at the intersection of tech, culture, and community — from
            student dev roles to AI internships.
          </p>

          {/* Cards sit inside the heading ref so heading re-uses one observer,
              cards each have their own */}
        </div>

        {/* Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
          {experiences.map((entry, i) => (
            <ExperienceCard
              key={entry.org}
              entry={entry}
              index={i}
              showDivider={i < experiences.length - 1}
            />
          ))}
        </div>
      </section>
    </div>
  );
}