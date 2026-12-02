"use client";

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef } from "react";
import type {
  CircuitTreeMetrics,
  VerticalBranchGeometry,
} from "~/lib/scene-geometry";

const spewSpring = {
  type: "spring",
  stiffness: 250,
  damping: 17,
  mass: 0.8,
} as const;

export function useBranchExtension({
  junctionY,
  branchRun,
  tipDistance,
  entering,
  docked,
  reduceMotion,
}: {
  junctionY: number;
  branchRun: number;
  tipDistance: MotionValue<number>;
  entering: boolean;
  docked: boolean;
  reduceMotion: boolean;
}) {
  const rawExtend = useMotionValue(docked || reduceMotion ? 1 : 0);
  const stateRef = useRef<"in" | "out">(docked || reduceMotion ? "out" : "in");

  useEffect(() => {
    if (reduceMotion) {
      stateRef.current = entering || docked ? "out" : "in";
      rawExtend.jump(stateRef.current === "out" ? 1 : 0);
      return;
    }

    const sync = (distance: number) => {
      if (entering) {
        // Extend when the white node reaches this junction, or when the canvas docks.
        if (stateRef.current !== "out" && (docked || distance >= junctionY)) {
          stateRef.current = "out";
          void animate(rawExtend, 1, spewSpring);
        }
      } else if (stateRef.current !== "in" && distance <= junctionY) {
        stateRef.current = "in";
        rawExtend.jump(0);
      }
    };

    sync(tipDistance.get());
    return tipDistance.on("change", sync);
  }, [rawExtend, junctionY, tipDistance, entering, docked, reduceMotion]);

  useEffect(() => () => rawExtend.stop(), [rawExtend]);

  // Collapse before the returning spine tip passes the junction.
  const extend = useTransform(() => {
    const raw = rawExtend.get();
    const distance = tipDistance.get();
    if (docked || entering) return raw;
    const ceiling = Math.max(
      0,
      Math.min(1, (distance - junctionY) / (branchRun * 1.15)),
    );
    return Math.min(raw, ceiling);
  });

  return extend;
}

export function CircuitBranch({
  branch,
  tree,
  origin = 0,
  direction = 1,
  tipDistance,
  entering,
  docked,
  hot,
  inner = false,
  reduceMotion,
}: {
  branch: VerticalBranchGeometry;
  tree: CircuitTreeMetrics;
  origin?: number;
  direction?: 1 | -1;
  tipDistance: MotionValue<number>;
  entering: boolean;
  docked: boolean;
  hot: boolean;
  inner?: boolean;
  reduceMotion: boolean;
}) {
  const { wire, innerWire, nodeR, centerX, branchRun } = tree;
  const { side, junctionY } = branch;
  const extend = useBranchExtension({
    junctionY: (junctionY - origin) * direction,
    branchRun,
    tipDistance,
    entering,
    docked,
    reduceMotion,
  });

  const curX = useTransform(extend, (v) => centerX + side * branchRun * v);
  const curY = useTransform(
    extend,
    (v) => junctionY + direction * branchRun * v,
  );
  const curR = useTransform(extend, [0, 0.3], [0, nodeR]);
  const branchPath = useMotionTemplate`M${centerX},${junctionY} L${curX},${curY}`;
  const visibility = useTransform(extend, (v) => (v > 0.01 ? 1 : 0));
  const stroke = inner ? "black" : hot ? "#ffbc42" : "white";
  const strokeWidth = inner ? innerWire : wire;

  return (
    <motion.g style={{ opacity: visibility }}>
      <motion.path
        d={branchPath}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <motion.circle
        cx={curX}
        cy={curY}
        r={curR}
        fill="black"
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    </motion.g>
  );
}
