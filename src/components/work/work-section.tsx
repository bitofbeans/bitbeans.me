"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ScanlineDialog } from "~/components/scanline-dialog";
import { DesignLightbox } from "./design-lightbox";
import {
  art,
  projects,
  SOUNDCLOUD_EMBED_URL,
  SOUNDCLOUD_MIX_URL,
  type Project,
  type WorkNode,
} from "./portfolio-data";

function ProjectDetail({ project }: { project: Project }) {
  const [embedOpen, setEmbedOpen] = useState(false);

  return (
    <>
      <Image
        className="work-detail-image"
        src={project.image}
        width={project.width}
        height={project.height}
        sizes="(max-width: 1080px) 88vw, 960px"
        alt={project.alt}
      />
      {project.description && <p>{project.description}</p>}
      <div className="project-actions">
        <a href={project.href} target="_blank" rel="noreferrer">
          {project.action} ↗
        </a>
        {project.embed && (
          <button
            type="button"
            className="subtle-action"
            aria-expanded={embedOpen}
            onClick={() => setEmbedOpen((open) => !open)}
          >
            {embedOpen ? project.embed.hideLabel : project.embed.showLabel}
          </button>
        )}
      </div>
      {project.embed && embedOpen && (
        <div className="inline-embed">
          <iframe
            title={project.embed.title}
            src={project.embed.src}
            width={project.embed.width}
            height={project.embed.height}
            loading="lazy"
          />
        </div>
      )}
    </>
  );
}

function MusicDetail() {
  const [showMixPlayer, setShowMixPlayer] = useState(false);

  return (
    <>
      <h3>DJ Mix</h3>
      <div className="project-actions">
        <a href={SOUNDCLOUD_MIX_URL} target="_blank" rel="noreferrer">
          Listen on SoundCloud ↗
        </a>
        <button
          type="button"
          className="subtle-action"
          aria-expanded={showMixPlayer}
          onClick={() => setShowMixPlayer((open) => !open)}
        >
          {showMixPlayer ? "Hide player" : "Play inline"}
        </button>
      </div>
      {showMixPlayer && (
        <div className="inline-embed">
          <iframe
            title="primaconca DJ Mix demo on SoundCloud"
            src={SOUNDCLOUD_EMBED_URL}
            width="100%"
            height="166"
            allow="autoplay"
            loading="lazy"
          />
        </div>
      )}
    </>
  );
}

export function WorkDetail({
  node,
  onClose,
}: {
  node: WorkNode;
  onClose: () => void;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const designTrigger = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <ScanlineDialog
        wide
        title={node.title}
        closeLabel={`Close ${node.title}`}
        onClose={onClose}
        suspended={lightboxIndex !== null}
      >
        <article className="blog-modal-body work-modal-body">
          <h2>{node.title}</h2>
          {node.kind === "project" && <ProjectDetail project={node.project} />}
          {node.kind === "music" && <MusicDetail />}
          {node.kind === "designs" && (
            <div className="design-grid">
              {art.map(([file, name, width, height], index) => (
                <figure key={file} className="design-card">
                  <button
                    type="button"
                    className="design-card-trigger"
                    onClick={(event) => {
                      designTrigger.current = event.currentTarget;
                      setLightboxIndex(index);
                    }}
                    aria-label={`View ${name}`}
                  >
                    <Image
                      src={"/images/" + file}
                      width={width}
                      height={height}
                      sizes="(max-width: 650px) 85vw, 460px"
                      alt={name}
                    />
                  </button>
                  <figcaption>{name}</figcaption>
                </figure>
              ))}
            </div>
          )}
        </article>
      </ScanlineDialog>
      {lightboxIndex !== null && (
        <DesignLightbox
          nested
          index={lightboxIndex}
          onClose={() => {
            setLightboxIndex(null);
            requestAnimationFrame(() =>
              designTrigger.current?.focus({ preventScroll: true }),
            );
          }}
          onChange={setLightboxIndex}
        />
      )}
    </>
  );
}

export function WorkFallback() {
  return (
    <>
      {projects.map((project) => (
        <article className="project-block" key={project.href}>
          <h2>
            <a href={project.href}>{project.name}</a>
          </h2>
          {project.description && <p>{project.description}</p>}
        </article>
      ))}
      <h2>Designs</h2>
      <ul>
        {art.map(([file, name]) => (
          <li key={file}>
            <a href={"/images/" + file}>{name}</a>
          </li>
        ))}
      </ul>
      <h2>Music</h2>
      <a href={SOUNDCLOUD_MIX_URL}>Listen on SoundCloud</a>
    </>
  );
}
