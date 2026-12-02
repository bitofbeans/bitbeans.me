"use client";

import type { RefObject } from "react";
import type { SceneGeometry } from "~/lib/scene-geometry";
import { AboutSection } from "./about/about-section";
import { SceneFrame } from "./scene-frame";
import { BackLabel } from "./segment-labels";

export function AboutPanel({
  geometry: g,
  docked,
  heading,
  goBack,
}: {
  geometry: SceneGeometry;
  docked: boolean;
  heading: RefObject<HTMLHeadingElement | null>;
  goBack: () => void;
}) {
  return (
    <section
      aria-label="About"
      inert={!docked}
      className={"destination" + (docked ? " powered" : "")}
      style={{ left: g.distance, top: g.cameraY, width: g.w, height: g.h }}
    >
      <SceneFrame g={g} />
      <button
        type="button"
        className="return-switch"
        onClick={goBack}
        aria-label="Back to homepage"
        style={{
          left: g.left,
          top: g.railY - g.wire / 2,
          paddingLeft: g.loopWidth + g.wire / 2 + 10,
          height: g.loopHeight + g.wire,
        }}
      >
        {docked && <BackLabel />}
      </button>
      <div
        className="panel-scroll"
        style={{
          left: g.left + g.wire / 2 + 4,
          right: g.left + g.wire / 2 + 4,
          top: g.railY + g.loopHeight + g.wire / 2 + 8,
          bottom: g.top + g.wire / 2 + 4,
        }}
      >
        <div className="panel-content">
          <h1 ref={heading} tabIndex={-1}>
            About
          </h1>
          <AboutSection />
        </div>
      </div>
    </section>
  );
}
