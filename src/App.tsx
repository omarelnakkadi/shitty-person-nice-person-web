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
const LEGACY_KEYS = ['spnp_sb7_content_v2', 'spnp_site_content_v1'];

const DEFAULT_CONTENT: OutlineContent = {
  title: 'Shitty Person, Nice Person',
  subtitle: 'by Omar El Nakkadi',
  savedAt: 0,
  sections: [
    {
      id: 'hero',
      heading: '1. Hero (Above the Fold)',
      placeholder: 'Headline, subheadline, Direct CTA, Transitional CTA...',
      body: '',
    },
    {
      id: 'value-stack',
      heading: '2. Value Stack (3 Outcomes)',
      placeholder: 'Three short, tangible results the reader gets...',
      body: '',
    },
    {
      id: 'stakes',
      heading: '3. The Stakes (The Problem)',
      placeholder: 'Villain, external pain, internal pain, philosophical pain...',
      body: '',
    },
    {
      id: 'value-prop',
      heading: '4. Value Proposition',
      placeholder: 'How the book directly resolves the stakes...',
      body: '',
    },
    {
      id: 'guide',
      heading: '5. The Guide (Empathy & Authority)',
      placeholder: 'Empathy statement, credibility, lines from the book...',
      body: '',
    },
    {
      id: 'pricing',
      heading: '6. Packages & Pricing',
      placeholder: 'Editions, formats, pricing, order links...',
      body: '',
    },
    {
      id: 'plan',
      heading: '7. The Plan (3 Steps)',
      placeholder: 'Step 1, Step 2, Step 3 + agreement / guarantee...',
      body: '',
    },
    {
      id: 'explanatory',
      heading: '8. Explanatory Paragraph & Chapters',
      placeholder: 'Short explanation + chapter breakdown...',
      body: '',
    },
    {
      id: 'lead-magnet',
      heading: '9. Lead Magnet / Free Excerpt',
      placeholder: 'Free chapter, sample, or transitional offer...',
      body: '',
    },
    {
      id: 'footer-notes',
      heading: '10. Footer (Author Bio & FAQ)',
      placeholder: 'About the author, FAQ, extra links...',
      body: '',
    },
  ],
  resourcesHeading: 'Resources',
  resources: [
    {
      id: 'tv-1',
      tag: 'TV 1 · PDF',
      title: 'US Local TV — Named Staff & News Directors',
      description: '653 contacts',
      href: '/resources/tv-1-named-staff-directors.pdf',
    },
    {
      id: 'tv-2',
      tag: 'TV 2 · PDF',
      title: 'US Local TV — Tips & Assignment Desks',
      description: '384 desks',
      href: '/resources/tv-2-tips-assignment-desks.pdf',
    },
    {
      id: 'digital-1',
      tag: 'Digital 1 · PDF',
      title: 'US Digital News — Named Staff & Editors',
      description: '2,026 contacts',
      href: '/resources/digital-1-named-staff-directors.pdf',
    },
    {
      id: 'digital-2',
      tag: 'Digital 2 · PDF',
      title: 'US Digital News — Tips & Assignment Desks',
      description: '1,135 desks',
      href: '/resources/digital-2-tips-assignment-desks.pdf',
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

export function App() {
  const [content, setContent] = useState<OutlineContent>(
    () => readLocalDraft() ?? DEFAULT_CONTENT
  );
  const [editMode, setEditMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const param = new URLSearchParams(window.location.search).get('edit');
    if (param === '1') return true;
    if (param === '0') return false;
    return isLocalDev();
  });
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [legacyBackup, setLegacyBackup] = useState<{ key: string; raw: string } | null>(
    null
  );

  const [newResTitle, setNewResTitle] = useState('');
  const [newResHref, setNewResHref] = useState('');
  const [newResTag, setNewResTag] = useState('PDF');

  const autoSaveTimer = useRef<number | null>(null);
  const hasHydrated = useRef(false);

  const persistToDisk = async (payload: OutlineContent) => {
    try {
      const res = await fetch('/api/save-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSaveStatus(`Auto-saved to public/content.json (${new Date().toLocaleTimeString()})`);
      } else {
        setSaveStatus('Saved in browser localStorage.');
      }
    } catch {
      setSaveStatus('Saved in browser localStorage.');
    }
  };

  // On mount: compare localStorage draft vs /content.json and NEVER overwrite non-empty local draft with a blank file
  useEffect(() => {
    let cancelled = false;
    const localDraft = readLocalDraft();

    // Check if any older localStorage keys exist for emergency recovery
    try {
      for (const k of LEGACY_KEYS) {
        const raw = localStorage.getItem(k);
        if (raw && raw.length > 50) {
          setLegacyBackup({ key: k, raw });
          break;
        }
      }
    } catch {
      // ignore
    }

    fetch('/content.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((serverData: Partial<OutlineContent> | null) => {
        if (cancelled) return;
        hasHydrated.current = true;

        const serverValid =
          serverData && Array.isArray(serverData.sections)
            ? ({ ...DEFAULT_CONTENT, ...serverData } as OutlineContent)
            : null;

        const localHasText = hasAnyBodyText(localDraft);
        const serverHasText = hasAnyBodyText(serverValid);
        const localTime = localDraft?.savedAt || 0;
        const serverTime = serverValid?.savedAt || 0;

        if (localDraft && (localHasText && !serverHasText || localTime > serverTime)) {
          setContent(localDraft);
          setSaveStatus('Recovered your saved browser draft — syncing to public/content.json...');
          if (isLocalDev()) {
            void persistToDisk(localDraft);
          }
          return;
        }

        if (serverValid) {
          setContent(serverValid);
        }
      })
      .catch(() => {
        hasHydrated.current = true;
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

  const handleDownloadLegacy = () => {
    if (!legacyBackup) return;
    const blob = new Blob([legacyBackup.raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${legacyBackup.key}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="top">
      {editMode ? (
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
          {legacyBackup && (
            <button type="button" onClick={handleDownloadLegacy}>
              Download Older Draft ({legacyBackup.key})
            </button>
          )}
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
      )}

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
              onChange={(e) =>
                updateContent((p) => ({ ...p, subtitle: e.target.value }))
              }
              aria-label="Subtitle"
            />
          </div>
        ) : (
          <>
            <h1>{content.title}</h1>
            <p className="small">{content.subtitle}</p>
          </>
        )}
      </header>

      <hr />

      {/* STORYBRAND OUTLINE SECTIONS (TITLES + WRITING SPACE) */}
      <main>
        {content.sections.map((sec) => (
          <section key={sec.id} id={sec.id}>
            {editMode ? (
              <>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="text"
                    className="edit-h2"
                    value={sec.heading}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        sections: p.sections.map((s) =>
                          s.id === sec.id ? { ...s, heading: e.target.value } : s
                        ),
                      }))
                    }
                    aria-label={`${sec.heading} title`}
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
                    Delete
                  </button>
                </div>
                <textarea
                  className="edit-field"
                  rows={4}
                  placeholder={sec.placeholder}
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
                <h2>{sec.heading}</h2>
                {sec.body.trim() ? (
                  sec.body.split(/\n{2,}/).map((para, i) => (
                    <p key={i} style={{ whiteSpace: 'pre-line' }}>
                      {para}
                    </p>
                  ))
                ) : (
                  <p className="small">
                    <em>—</em>
                  </p>
                )}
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
                  aria-label="Resources heading"
                />
              ) : (
                content.resourcesHeading
              )}
            </legend>

            <ul>
              {content.resources.map((res) => (
                <li key={res.id}>
                  {editMode ? (
                    <div>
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
                        style={{ width: 260 }}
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
                              r.id === res.id ? { ...r, tag: e.target.value } : r
                            ),
                          }))
                        }
                        style={{ width: 95 }}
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
                        style={{ width: 110 }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateContent((p) => ({
                            ...p,
                            resources: p.resources.filter((r) => r.id !== res.id),
                          }))
                        }
                      >
                        Delete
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
                              r.id === res.id ? { ...r, href: e.target.value } : r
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
        <a href="#top">Back to top</a> ·{' '}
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
      </footer>
    </div>
  );
}

export default App;
