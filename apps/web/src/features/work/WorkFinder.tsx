'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PROJECTS,
  PROJECT_CATEGORIES,
  PROJECT_TECHS,
  type Project,
} from '@/content/site';
import { Icon } from '@/components/ui/Icon';

export function WorkFinder() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [tech, setTech] = useState('');
  const [selected, setSelected] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();

    return PROJECTS.filter((project) => {
      const haystack = [
        project.title,
        project.description,
        project.category,
        project.client,
        ...project.stack,
      ]
        .join(' ')
        .toLowerCase();

      const matchesQuery = !text || haystack.includes(text);
      const matchesCategory =
        category === 'All' || project.category === category;
      const matchesTech = !tech || project.stack.includes(tech);

      return matchesQuery && matchesCategory && matchesTech;
    });
  }, [query, category, tech]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selected && !dialog.open) dialog.showModal();
  }, [selected]);

  const close = () => dialogRef.current?.close();
  const open = (project: Project) => setSelected(project);

  const reset = () => {
    setQuery('');
    setCategory('All');
    setTech('');
  };

  return (
    <section id="finder">
      <div className="wrap">
        <div className="head rv">
          <h2>Products and systems we built</h2>
          <p>Search or filter, then open a product to see the details.</p>
        </div>
      </div>

      <div className="wrap">
        <div className="fbar">
          <input
            id="q"
            type="search"
            placeholder="Search projects, clients or technologies…"
            aria-label="Search projects"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="chips" id="cats">
          {PROJECT_CATEGORIES.map((item) => (
            <button
              type="button"
              key={item}
              className={`chip-btn${category === item ? ' on' : ''}`}
              data-c={item}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="tech-row" id="techs">
          {PROJECT_TECHS.map((item) => (
            <button
              type="button"
              key={item}
              className={`tech${tech === item ? ' on' : ''}`}
              data-t={item}
              aria-pressed={tech === item}
              onClick={() => setTech((previous) => (previous === item ? '' : item))}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="fmeta">
          <span>
            Showing <b id="shown">{filtered.length}</b> of{' '}
            <b id="total">{PROJECTS.length}</b> projects
          </span>
          <button
            type="button"
            className="chip-btn"
            id="reset"
            style={{ padding: '.35rem .8rem' }}
            onClick={reset}
          >
            Reset filters
          </button>
        </div>

        {filtered.length === 0 && (
          <p id="none">
            No projects match. Reset the filters or{' '}
            <a href="#contact">
              <u>tell us what you need</u>
            </a>
            .
          </p>
        )}

        <div className="pgrid" id="grid">
          {filtered.map((project) => (
            <article
              className="pj rv"
              key={project.id}
              role="button"
              tabIndex={0}
              onClick={() => open(project)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  open(project);
                }
              }}
            >
              <div
                className={`thumb ${project.thumb}`}
                data-year={project.year}
              >
                <Icon name={project.icon} />
              </div>

              <div className="pbody">
                <span className="cat">{project.category}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="stack">
                  {project.stack.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
                <div className="client">
                  Built for: <b>{project.client}</b>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <dialog
        id="dlg"
        ref={dialogRef}
        aria-label={selected ? selected.title : 'Project details'}
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        <button
          type="button"
          className="x"
          aria-label="Close"
          onClick={close}
        >
          ×
        </button>

        {selected && (
          <div id="dbody">
            <span className="cat">{selected.category}</span>
            <h3>{selected.title}</h3>
            <p>{selected.description}</p>
            <div className="stack">
              {selected.stack.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <div className="client">
              Built for: <b>{selected.client}</b>
            </div>
          </div>
        )}

        <a className="btn btn-teal" href="#contact" onClick={close}>
          Start a similar project
        </a>
      </dialog>
    </section>
  );
}
