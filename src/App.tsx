import { useEffect, useRef, useState } from 'react';

interface OutlineSection {
  id: string;
  heading: string;
  placeholder: string;
  body: string;
}

interface ResourceItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  href: string;
}

interface OutlineContent {
  title: string;
  subtitle: string;
  savedAt?: number;
  sections: OutlineSection[];
  resourcesHeading: string;
  resources: ResourceItem[];
}

const STORAGE_KEY = 'spnp_sb7_outline_v3';

const DEFAULT_CONTENT: OutlineContent = {
  title: 'Shitty Person, Nice Person',
  subtitle: '',
  savedAt: 0,
  sections: [],
  resourcesHeading: 'Resources',
  resources: [
    {
      id: 'manuscript-pdf',
      tag: 'PDF · 4 Chapters',
      title: 'current and unfinished manuscript',
      description: '23,225 words',
      href: '/resources/shitty-person-nice-person-unfinished-manuscript.pdf',
    },
  ],
};

function isLocalDev(): boolean {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return h === '127.0.0.1' || h === 'localhost';
}

function hasAnyBodyText(c: Partial<OutlineContent> | null): boolean {
  if (!c || !Array.isArray(c.sections)) return false;
  return c.sections.some((s) => Boolean(s.body && s.body.trim().length > 0));
}

function readLocalDraft(): OutlineContent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OutlineContent>;
    if (!Array.isArray(parsed.sections)) return null;
    return { ...DEFAULT_CONTENT, ...parsed };
  } catch {
    return null;
  }
}

declare global {
  interface Window {
    __INITIAL_CONTENT__?: OutlineContent;
  }
}

function getEmbeddedContent(): OutlineContent | null {
  if (typeof window === 'undefined') return null;
  const embedded = window.__INITIAL_CONTENT__;
  if (embedded && Array.isArray(embedded.sections)) {
    return { ...DEFAULT_CONTENT, ...embedded };
  }
  return null;
}

export function App() {
  const [content, setContent] = useState<OutlineContent>(() => {
    const embedded = getEmbeddedContent();
    if (!isLocalDev() && embedded) return embedded;
    return readLocalDraft() ?? embedded ?? DEFAULT_CONTENT;
  });
  const [editMode, setEditMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const param = new URLSearchParams(window.location.search).get('edit');
    if (param === '1') return true;
    if (param === '0') return false;
    return isLocalDev();
  });
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  const [newResTitle, setNewResTitle] = useState('');
  const [newResHref, setNewResHref] = useState('');
  const [newResTag, setNewResTag] = useState('PDF');

  const autoSaveTimer = useRef<number | null>(null);

  const persistToDisk = async (payload: OutlineContent) => {
    try {
      const res = await fetch('/api/save-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSaveStatus(
          `Auto-saved to public/content.json (${new Date().toLocaleTimeString()})`
        );
      } else {
        setSaveStatus('Saved in browser localStorage.');
      }
    } catch {
      setSaveStatus('Saved in browser localStorage.');
    }
  };

  useEffect(() => {
    // On production builds, content is already pre-rendered and embedded in index.html
    if (!isLocalDev() && getEmbeddedContent()) {
      return;
    }

    let cancelled = false;
    const localDraft = readLocalDraft();

    fetch('/content.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((serverData: Partial<OutlineContent> | null) => {
        if (cancelled) return;

        const serverValid =
          serverData && Array.isArray(serverData.sections)
            ? ({ ...DEFAULT_CONTENT, ...serverData } as OutlineContent)
            : null;

        const localHasText = hasAnyBodyText(localDraft);
        const serverHasText = hasAnyBodyText(serverValid);
        const localTime = localDraft?.savedAt || 0;
        const serverTime = serverValid?.savedAt || 0;

        if (
          localDraft &&
          ((localHasText && !serverHasText) || localTime > serverTime)
        ) {
          setContent(localDraft);
          setSaveStatus(
            'Recovered your saved browser draft — syncing to public/content.json...'
          );
          if (isLocalDev()) {
            void persistToDisk(localDraft);
          }
          return;
        }

        if (serverValid) {
          setContent(serverValid);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serverValid));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        // ignore
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const updateContent = (updater: (prev: OutlineContent) => OutlineContent) => {
    setContent((prev) => {
      const next: OutlineContent = { ...updater(prev), savedAt: Date.now() };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      setSaveStatus('Saving...');
      if (autoSaveTimer.current) {
        window.clearTimeout(autoSaveTimer.current);
      }
      if (isLocalDev()) {
        autoSaveTimer.current = window.setTimeout(() => {
          void persistToDisk(next);
        }, 600);
      }
      return next;
    });
  };

  const handleSave = async () => {
    setSaveStatus('Saving...');
    const payload: OutlineContent = { ...content, savedAt: Date.now() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
    await persistToDisk(payload);
  };

  const handleAddSection = () => {
    updateContent((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          id: `sec-${Date.now()}`,
          heading: `${prev.sections.length + 1}. New Section`,
          placeholder: 'Write here...',
          body: '',
        },
      ],
    }));
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResTitle.trim() || !newResHref.trim()) return;
    updateContent((prev) => ({
      ...prev,
      resources: [
        ...prev.resources,
        {
          id: `res-${Date.now()}`,
          tag: newResTag.trim() || 'LINK',
          title: newResTitle.trim(),
          description: '',
          href: newResHref.trim(),
        },
      ],
    }));
    setNewResTitle('');
    setNewResHref('');
    setNewResTag('PDF');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setSaveStatus(`Uploading ${file.name}...`);
    try {
      const res = await fetch(
        `/api/upload-resource?name=${encodeURIComponent(file.name)}`,
        {
          method: 'POST',
          body: await file.arrayBuffer(),
        }
      );
      if (!res.ok) throw new Error('Upload failed');
      const data = (await res.json()) as {
        ok: boolean;
        filename: string;
        href: string;
      };
      if (data.ok) {
        const ext = data.filename.split('.').pop()?.toUpperCase() || 'FILE';
        updateContent((prev) => ({
          ...prev,
          resources: [
            ...prev.resources,
            {
              id: `res-${Date.now()}`,
              tag: ext,
              title: data.filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
              description: `${Math.max(1, Math.round(file.size / 1024))} KB`,
              href: data.href,
            },
          ],
        }));
      }
    } catch {
      setSaveStatus('Upload works on local dev (http://127.0.0.1:5173).');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const bookResource =
    content.resources.find((r) => r.id === 'manuscript-pdf') ??
    content.resources.find(
      (r) =>
        r.title.toLowerCase().includes('manuscript') ||
        r.href.toLowerCase().endsWith('.pdf')
    ) ??
    null;

  const visibleSections = editMode
    ? content.sections
    : content.sections.filter((s) => s.heading.trim() || s.body.trim());

  const canEdit =
    typeof window !== 'undefined' &&
    (isLocalDev() ||
      new URLSearchParams(window.location.search).get('edit') === '1');

  return (
    <div id="top">
      {canEdit &&
        (editMode ? (
          <div className="edit-bar">
            <strong>EDIT MODE</strong>{' '}
            <button type="button" onClick={handleSave}>
              Save Now
            </button>
            <button type="button" onClick={handleAddSection}>
              + Add Section
            </button>
            <button type="button" onClick={() => setEditMode(false)}>
              Preview
            </button>
            {saveStatus && (
              <div className="mono" style={{ marginTop: 6 }}>
                {saveStatus}
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'right', marginBottom: 8 }}>
            <button type="button" onClick={() => setEditMode(true)}>
              Edit
            </button>
          </div>
        ))}

      {/* HEADER */}
      <header>
        {editMode ? (
          <div>
            <input
              type="text"
              className="edit-h1"
              value={content.title}
              onChange={(e) =>
                updateContent((p) => ({ ...p, title: e.target.value }))
              }
              aria-label="Main H1 title"
            />
            <input
              type="text"
              className="edit-field"
              value={content.subtitle}
              placeholder="Subtitle (optional)"
              onChange={(e) =>
                updateContent((p) => ({ ...p, subtitle: e.target.value }))
              }
              aria-label="Subtitle"
            />
          </div>
        ) : (
          <>
            <h1>{content.title}</h1>
            {content.subtitle.trim() && (
              <p className="small">{content.subtitle}</p>
            )}
          </>
        )}

        {/* TOP BOOK / MANUSCRIPT LINK */}
        {bookResource && (
          <div className="top-book-link">
            <strong>Book / Manuscript:</strong>{' '}
            <a
              href={bookResource.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {bookResource.title}
            </a>{' '}
            <span className="mono">
              [{bookResource.tag}
              {bookResource.description
                ? ` · ${bookResource.description}`
                : ''}
              ]
            </span>
          </div>
        )}
      </header>

      <hr />

      {/* SECTIONS (TITLES + WRITING SPACE) */}
      <main>
        {visibleSections.map((sec) => (
          <section key={sec.id} id={sec.id}>
            {editMode ? (
              <>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="text"
                    className="edit-h2"
                    value={sec.heading}
                    placeholder="Section title"
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        sections: p.sections.map((s) =>
                          s.id === sec.id
                            ? { ...s, heading: e.target.value }
                            : s
                        ),
                      }))
                    }
                    aria-label={`${sec.heading || 'Section'} title`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((p) => ({
                        ...p,
                        sections: p.sections.filter((s) => s.id !== sec.id),
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
                <textarea
                  className="edit-field"
                  rows={4}
                  placeholder={sec.placeholder || 'Write here...'}
                  value={sec.body}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      sections: p.sections.map((s) =>
                        s.id === sec.id ? { ...s, body: e.target.value } : s
                      ),
                    }))
                  }
                />
              </>
            ) : (
              <>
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
              </>
            )}
            <hr />
          </section>
        ))}

        {/* RESOURCES BOX */}
        <section id="resources">
          <fieldset>
            <legend>
              {editMode ? (
                <input
                  type="text"
                  className="edit-legend"
                  value={content.resourcesHeading}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      resourcesHeading: e.target.value,
                    }))
                  }
                />
              ) : (
                content.resourcesHeading || 'Resources'
              )}
            </legend>
            <ul>
              {content.resources.map((res) => (
                <li key={res.id}>
                  {editMode ? (
                    <div className="edit-row">
                      <input
                        type="text"
                        className="edit-inline"
                        value={res.title}
                        placeholder="Title"
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            resources: p.resources.map((r) =>
                              r.id === res.id
                                ? { ...r, title: e.target.value }
                                : r
                            ),
                          }))
                        }
                        style={{ width: 250 }}
                      />
                      <input
                        type="text"
                        className="edit-inline"
                        value={res.tag}
                        placeholder="Tag"
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            resources: p.resources.map((r) =>
                              r.id === res.id
                                ? { ...r, tag: e.target.value }
                                : r
                            ),
                          }))
                        }
                        style={{ width: 110 }}
                      />
                      <input
                        type="text"
                        className="edit-inline"
                        value={res.description}
                        placeholder="Note / count"
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            resources: p.resources.map((r) =>
                              r.id === res.id
                                ? { ...r, description: e.target.value }
                                : r
                            ),
                          }))
                        }
                        style={{ width: 140 }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateContent((p) => ({
                            ...p,
                            resources: p.resources.filter(
                              (r) => r.id !== res.id
                            ),
                          }))
                        }
                      >
                        Remove
                      </button>
                      <input
                        type="text"
                        className="edit-field"
                        value={res.href}
                        placeholder="URL or /resources/file.pdf"
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            resources: p.resources.map((r) =>
                              r.id === res.id
                                ? { ...r, href: e.target.value }
                                : r
                            ),
                          }))
                        }
                      />
                    </div>
                  ) : (
                    <>
                      <a
                        href={res.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {res.title}
                      </a>{' '}
                      <span className="mono">
                        [{res.tag}
                        {res.description ? ` · ${res.description}` : ''}]
                      </span>
                    </>
                  )}
                </li>
              ))}
            </ul>

            {editMode && (
              <div style={{ borderTop: '1px solid #808080', paddingTop: 8 }}>
                <p className="small">
                  <strong>Upload file to /resources/:</strong>{' '}
                  <input
                    type="file"
                    disabled={uploading}
                    onChange={handleFileUpload}
                  />
                </p>
                <form onSubmit={handleAddResource}>
                  <input
                    type="text"
                    className="edit-inline"
                    placeholder="Title"
                    value={newResTitle}
                    onChange={(e) => setNewResTitle(e.target.value)}
                    style={{ width: 200 }}
                  />
                  <input
                    type="text"
                    className="edit-inline"
                    placeholder="URL or /resources/file.pdf"
                    value={newResHref}
                    onChange={(e) => setNewResHref(e.target.value)}
                    style={{ width: 240 }}
                  />
                  <input
                    type="text"
                    className="edit-inline"
                    placeholder="Tag"
                    value={newResTag}
                    onChange={(e) => setNewResTag(e.target.value)}
                    style={{ width: 70 }}
                  />
                  <button type="submit">+ Add Link</button>
                </form>
              </div>
            )}
          </fieldset>
        </section>
      </main>

      <hr />

      <footer className="small">
        <a href="#top">Back to top</a>
        {canEdit && (
          <>
            {' · '}
            <a
              href="#edit"
              onClick={(e) => {
                e.preventDefault();
                setEditMode((prev) => !prev);
                window.scrollTo({ top: 0 });
              }}
            >
              [{editMode ? 'Preview' : 'Edit'}]
            </a>
          </>
        )}
      </footer>
    </div>
  );
}

export default App;
