const contactLinks = [
  {
    label: "GitHub",
    href: "https://github.com/bitofbeans",
    icon: "M4 2h2v2h4V2h2v1h1v4h1v5h-2v1h-2v3H8v-3H6v3H4v-2H2v-2H1v-2h2v2h2v-1H3V9H2V7h1V3h1z",
  },
  {
    label: "Email",
    href: "mailto:bitofbeans@gmail.com",
    icon: "M1 3h14v10H1zm2 2v1h1v1h2v1h2v1h1V8h1V7h2V6h1V5H3zm0 3v3h10V8h-1v1h-2v1H6V9H4V8H3z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/benas-unguraitis/",
    icon: "M1 1h14v14H1zm2 2v2h2V3zm0 3v7h2V6zm4 0v7h2V9h1V8h2v5h2V8h-1V6h-3v1H9V6z",
  },
] as const;

export function AboutSection() {
  return (
    <div className="about-copy about-profile">
      <p>Hey! I’m Benas. I like making games, designs, and music.</p>
      <h2>Contact</h2>
      <ul className="about-links">
        {contactLinks.map(({ label, href, icon }) => {
          const external = href.startsWith("https:");
          return (
            <li key={label}>
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                >
                  <path d={icon} fill="currentColor" fillRule="evenodd" />
                </svg>
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
