"use client";

import {
  motion,
  useReducedMotionConfig,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { CircuitBranch, useBranchExtension } from "~/components/circuit-branch";
import { BackLabel } from "~/components/segment-labels";
import { StaticTrace } from "~/components/static-trace";
import type {
  SceneGeometry,
  VerticalBranchGeometry,
} from "~/lib/scene-geometry";
import { workNodes, type WorkNode } from "./portfolio-data";
import { WorkDetail } from "./work-section";

type BranchFlight = {
  entering: boolean;
  docked: boolean;
  reduceMotion: boolean;
  tipDistance: MotionValue<number>;
};

function WorkNodeButton({
  node,
  branch,
  tree,
  flight,
  onHighlight,
  onSelect,
}: {
  node: WorkNode;
  branch: VerticalBranchGeometry;
  tree: SceneGeometry["workTree"];
  flight: BranchFlight;
  onHighlight: (active: boolean) => void;
  onSelect: (trigger: HTMLButtonElement) => void;
}) {
  const { branchRun, canvasHeight, cardWidth, labelGap, nodeOuterR } = tree;
  const { junctionY, nodeY, side } = branch;
  const hitRadius = Math.max(22, nodeOuterR);
  const offset = branchRun - hitRadius;
  const padding = hitRadius + labelGap;
  const isRight = side === 1;
  const extend = useBranchExtension({
    ...flight,
    junctionY: canvasHeight - junctionY,
    branchRun,
  });
  const opacity = useTransform(extend, [0.45, 0.96], [0, 1]);
  const x = useTransform(extend, [0.45, 1], [isRight ? -10 : 10, 0]);

  return (
    <button
      type="button"
      className={`blog-node-btn work-node ${isRight ? "blog-node-right" : "blog-node-left"}`}
      style={{
        [isRight ? "left" : "right"]: `calc(50% + ${offset}px)`,
        [isRight ? "paddingLeft" : "paddingRight"]: padding,
        top: nodeY,
        minHeight: 2 * hitRadius,
      }}
      aria-label={node.title}
      aria-haspopup="dialog"
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      onFocus={() => onHighlight(true)}
      onBlur={() => onHighlight(false)}
      onClick={(event) => onSelect(event.currentTarget)}
    >
      <motion.span
        className={
          "work-node-card" + (node.kind === "project" ? "" : " work-node-inline")
        }
        style={{ width: cardWidth, opacity, x }}
      >
        <span className="blog-node-title">{node.title}</span>
        {node.kind === "project" && (
          <Image
            className="work-project-preview"
            src={node.project.image}
            width={node.project.width}
            height={node.project.height}
            sizes={`${Math.ceil(cardWidth)}px`}
            alt={node.project.alt}
          />
        )}
        {node.kind !== "project" && (
          <svg
            className="work-node-icon"
            aria-hidden="true"
            viewBox="0 0 16 16"
            shapeRendering="crispEdges"
          >
            <path
              fill="currentColor"
              fillRule="evenodd"
              d={
                node.kind === "designs"
                  ? "M12 1h2v1h1v2h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v1H4v1H2v1H1v-2h1v-2h1V9h1V8h1V7h1V6h1V5h1V4h1V3h1V2h2z M4 10v1H3v2h2v-1h1v-1H5v-1z M10 4v1h1v1h1V5h-1V4z"
                  : "M3 1h10v1h2v1h1v10h-1v1h-2v1H3v-1H1v-1H0V3h1V2h2zM3 3v1H2v8h1v1h10v-1h1V4h-1V3z M5 4h4v1h1v1h1v3h-1v1H9v1H5v-1H4V9H3V6h1V5h1zM6 6h2v1h1v1H8v1H6V8H5V7h1z M12 5h1v2h-1z M12 9h1v2h-1z"
              }
            />
          </svg>
        )}
      </motion.span>
    </button>
  );
}

export function WorkPanel({
  geometry: g,
  progress,
  entering,
  docked,
  heading,
  goBack,
}: {
  geometry: SceneGeometry;
  progress: MotionValue<number>;
  entering: boolean;
  docked: boolean;
  heading: RefObject<HTMLHeadingElement | null>;
  goBack: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeNode, setActiveNode] = useState<WorkNode | null>(null);
  const reduceMotion = Boolean(useReducedMotionConfig());
  const tree = g.workTree;
  const { wire, innerWire, nodeR, centerX, branches, canvasHeight, spineEndY } =
    tree;
  const tipDistance = useTransform(
    () => canvasHeight - g.workStart + progress.get() * g.workRise,
  );
  const liveSpineY = useTransform(() =>
    Math.max(
      spineEndY,
      Math.min(canvasHeight + wire, canvasHeight - tipDistance.get()),
    ),
  );
  const flight = { entering, docked, reduceMotion, tipDistance };
  const controlOffset = wire / 2 + 12;
  const flank = centerX - tree.branchRun - tree.labelGap - tree.cardWidth;

  useLayoutEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    // The dock starts at the same bottom-aligned position as the flight.
    scroll.scrollTop = docked ? scroll.scrollHeight - scroll.clientHeight : 0;
  }, [docked]);

  useEffect(() => {
    if (!entering) {
      setActiveNode(null);
      setHoveredIndex(null);
    }
  }, [entering]);

  function closeDetail() {
    setActiveNode(null);
    requestAnimationFrame(() =>
      triggerRef.current?.focus({ preventScroll: true }),
    );
  }

  return (
    <section
      aria-label="Work"
      inert={!docked}
      className={"blog-destination work-destination" + (docked ? " powered" : "")}
      style={{
        left: g.workCameraX,
        top: -g.workDistance,
        width: g.w,
        height: g.h,
      }}
    >
      <h1 ref={heading} tabIndex={-1} className="sr-only">
        Work
      </h1>
      <div ref={scrollRef} className="blog-scroll work-scroll">
        <div
          className="blog-canvas work-canvas"
          style={{ height: canvasHeight }}
        >
          <div className="blog-dock-bg" aria-hidden="true" />
          {docked && (
            <button
              type="button"
              className="return-switch work-back"
              aria-label="Back to homepage"
              onClick={goBack}
              style={{ right: `calc(50% + ${controlOffset}px)` }}
            >
              <BackLabel />
            </button>
          )}
          <svg
            aria-hidden="true"
            className="blog-tree-svg"
            width={g.w}
            height={canvasHeight}
            viewBox={`0 0 ${g.w} ${canvasHeight}`}
            fill="none"
            strokeLinecap="round"
          >
            {flank >= 62 &&
              ([-1, 1] as const).map((side) => {
                const x = side === 1 ? g.w - flank / 2 : flank / 2;
                const edge = side === 1 ? g.w + wire : -wire;
                const endY = canvasHeight * (side === 1 ? 0.43 : 0.57);
                return (
                  <g key={side}>
                    <StaticTrace
                      d={`M${edge} ${endY - 95}H${x}V${endY}`}
                      metrics={g.traces}
                      tip={[x, endY]}
                    />
                    <StaticTrace
                      d={`M${x} ${canvasHeight + wire}V${endY + 110}H${edge}`}
                      metrics={g.traces}
                    />
                  </g>
                );
              })}
            {branches.map((branch) => (
              <CircuitBranch
                key={branch.index}
                tree={tree}
                branch={branch}
                origin={canvasHeight}
                direction={-1}
                hot={hoveredIndex === branch.index}
                {...flight}
              />
            ))}
            <g className="blog-dock-spine" stroke="white" strokeWidth={wire}>
              <path d={`M${centerX} ${canvasHeight + wire}V${spineEndY}`} />
              <circle cx={centerX} cy={spineEndY} r={nodeR} fill="black" />
            </g>
            <motion.line
              x1={centerX}
              y1={canvasHeight + wire}
              x2={centerX}
              y2={liveSpineY}
              stroke="black"
              strokeWidth={innerWire}
            />
            <g
              className="blog-dock-spine"
              stroke="black"
              strokeWidth={innerWire}
            >
              <path d={`M${centerX} ${canvasHeight + wire}V${spineEndY}`} />
              <circle cx={centerX} cy={spineEndY} r={nodeR} fill="black" />
            </g>
            {branches.map((branch) => (
              <CircuitBranch
                key={branch.index}
                tree={tree}
                branch={branch}
                origin={canvasHeight}
                direction={-1}
                hot={false}
                inner
                {...flight}
              />
            ))}
          </svg>
          {branches.map((branch) => {
            const node = workNodes[branch.index];
            if (!node) return null;
            return (
              <WorkNodeButton
                key={node.title}
                node={node}
                branch={branch}
                tree={tree}
                flight={flight}
                onHighlight={(active) =>
                  setHoveredIndex((current) =>
                    active
                      ? branch.index
                      : current === branch.index
                        ? null
                        : current,
                  )
                }
                onSelect={(trigger) => {
                  triggerRef.current = trigger;
                  setActiveNode(node);
                }}
              />
            );
          })}
        </div>
      </div>
      {docked && activeNode && (
        <WorkDetail node={activeNode} onClose={closeDetail} />
      )}
    </section>
  );
}
