import { useEffect, useState } from 'react';

interface OutlineSection {
  id: string;
  heading: string;
  body: string;
}

interface ResourceItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  href: string;
}

interface SiteContent {
  title: string;
  subtitle: string;
  sections: OutlineSection[];
  resourcesHeading: string;
  resources: ResourceItem[];
}

export function App() {
  const [content, setContent] = useState<SiteContent | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/content.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SiteContent | null) => {
        if (!cancelled && data) {
          setContent(data);
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!content) {
    return null;
  }

  const visibleSections = content.sections.filter(
    (s) => s.heading.trim() || s.body.trim()
  );

  return (
    <div id="top">
      <header>
        <h1>{content.title}</h1>
        {content.subtitle.trim() && (
          <p className="small">{content.subtitle}</p>
        )}
      </header>

      <hr />

      <main>
        {visibleSections.map((sec) => (
          <section key={sec.id} id={sec.id}>
            {sec.heading.trim() && <h2>{sec.heading}</h2>}
            {sec.body
              .split(/\n{2,}/)
              .map((para) => para.trim())
              .filter(Boolean)
              .map((para, i) => (
                <p key={i} style={{ whiteSpace: 'pre-line' }}>
                  {para}
                </p>
              ))}
            <hr />
          </section>
        ))}

        <section id="resources">
          <fieldset>
            <legend>{content.resourcesHeading || 'Resources'}</legend>
            <ul>
              {content.resources.map((res) => (
                <li key={res.id}>
                  <a href={res.href} target="_blank" rel="noopener noreferrer">
                    {res.title}
                  </a>{' '}
                  <span className="mono">
                    [{res.tag}
                    {res.description ? ` · ${res.description}` : ''}]
                  </span>
                </li>
              ))}
            </ul>
          </fieldset>
        </section>
      </main>

      <hr />

      <footer className="small">
        <a href="#top">Back to top</a>
      </footer>
    </div>
  );
}

export default App;
