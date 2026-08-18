"use client";

import { motion, useReducedMotion } from "motion/react";

interface RotatingLogo3DProps {
  /** Path to the (transparent) logo image, e.g. "/logo.png" */
  src: string;
  /** Accessible label for the logo */
  alt: string;
  /** Rendered width/height in px */
  size?: number;
  /** Total extrusion depth in px — how "thick" the 3D logo appears */
  depth?: number;
  /** Number of stacked copies used to fake the extrusion. More = smoother edges. */
  layers?: number;
  /** Seconds for one full 360° rotation */
  duration?: number;
}

/**
 * Renders a flat logo as a solid-looking 3D object that continuously spins
 * around the Y axis.
 *
 * How it works: the logo (a transparent PNG/SVG cutout) is stacked many
 * times, each copy pushed slightly further back along the Z axis. Because
 * only the "ink" of the logo is opaque, the stack reads as a single solid
 * extruded shape rather than a flat image — and because the whole stack
 * lives inside a `perspective` + `preserve-3d` context, rotating it around
 * Y reveals real depth (the "sides" of the logo), not just a flipping card.
 */
export function RotatingLogo3D({
  src,
  alt,
  size = 140,
  depth = 32,
  layers = 18,
  duration = 9,
}: RotatingLogo3DProps) {
  const reduce = useReducedMotion();

  const step = depth / (layers - 1);
  const half = depth / 2;

  return (
    <div
      className="relative mx-auto select-none"
      style={{ width: size, height: size, perspective: size * 6 }}
    >
      <motion.div
        role="img"
        aria-label={alt}
        className="relative w-full h-full"
        style={{ transformStyle: "preserve-3d" }}
        animate={reduce ? undefined : { rotateY: 360 }}
        transition={
          reduce
            ? undefined
            : { duration, repeat: Infinity, ease: "linear" }
        }
      >
        {Array.from({ length: layers }, (_, i) => {
          const z = i * step - half;
          const t = i / (layers - 1); // 0 = back-most layer, 1 = front-most layer
          // Darker at the back, brighter at the front — sells the illusion of
          // a lit, solid 3D object rather than flat stacked stickers.
          const brightness = 0.4 + t * 0.6;

          return (
            <img
              key={i}
              src={src}
              alt=""
              draggable={false}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              style={{
                transform: `translateZ(${z}px)`,
                filter: `brightness(${brightness})`,
                backfaceVisibility: "visible",
              }}
            />
          );
        })}
      </motion.div>
    </div>
  );
}
