import { useEffect, useRef, useState } from "react";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string;
          poster?: string;
          alt?: string;
          "camera-controls"?: boolean;
          "auto-rotate"?: boolean;
          "auto-rotate-delay"?: number;
          "rotation-per-second"?: string;
          "camera-orbit"?: string;
          "field-of-view"?: string;
          "shadow-intensity"?: string;
          "environment-image"?: string;
          loading?: string;
          reveal?: string;
          style?: React.CSSProperties;
        },
        HTMLElement
      >;
    }
  }
}

interface ArtifactViewerProps {
  modelSrc: string;
  posterSrc: string;
  alt: string;
}

export default function ArtifactViewer({
  modelSrc,
  posterSrc,
  alt,
}: ArtifactViewerProps) {
  const [activated, setActivated] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const viewerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    import("@google/model-viewer");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !activated) return;

    const onLoad = () => setLoaded(true);
    viewer.addEventListener("load", onLoad);

    if ((viewer as any).reveal === "manual") {
      (viewer as any).dismissPoster?.();
    }

    return () => viewer.removeEventListener("load", onLoad);
  }, [activated]);

  const handleActivate = () => {
    setActivated(true);
  };

  const handleReset = () => {
    const viewer = viewerRef.current as any;
    if (viewer?.resetTurntableRotation) {
      viewer.resetTurntableRotation();
    }
    if (viewer?.cameraOrbit) {
      viewer.cameraOrbit = "0deg 75deg 105%";
    }
  };

  return (
    <div className="artifact-viewer-container">
      <div className="artifact-frame">
        {/* Diegetic schematic overlay */}
        <div className="schematic-overlay" aria-hidden="true">
          <svg
            viewBox="0 0 400 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Corner brackets */}
            <path d="M20 20 L20 50" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
            <path d="M20 20 L50 20" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
            <path d="M380 20 L380 50" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
            <path d="M380 20 L350 20" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
            <path d="M20 280 L20 250" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
            <path d="M20 280 L50 280" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
            <path d="M380 280 L380 250" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
            <path d="M380 280 L350 280" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />

            {/* Crosshair */}
            <circle cx="200" cy="150" r="30" stroke="currentColor" strokeWidth="0.3" opacity="0.2" />
            <line x1="200" y1="115" x2="200" y2="130" stroke="currentColor" strokeWidth="0.3" opacity="0.3" />
            <line x1="200" y1="170" x2="200" y2="185" stroke="currentColor" strokeWidth="0.3" opacity="0.3" />
            <line x1="165" y1="150" x2="180" y2="150" stroke="currentColor" strokeWidth="0.3" opacity="0.3" />
            <line x1="220" y1="150" x2="235" y2="150" stroke="currentColor" strokeWidth="0.3" opacity="0.3" />
          </svg>
        </div>

        {/* Schematic readouts */}
        <div className="schematic-readout top-left" aria-hidden="true">
          <span className="readout-label">ARTIFACT</span>
          <span className="readout-value">ASTRO LASER CANNON</span>
        </div>
        <div className="schematic-readout bottom-right">
          <span className="readout-label">ORIGIN</span>
          <span className="readout-value">
            <a
              href="https://skfb.ly/psGCt"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View original Astro Laser Cannon model by KAI-M0ZZ4"
            >
              KAI-M0ZZ4
            </a>{" "}
            — CC BY 4.0
          </span>
        </div>

        {!activated ? (
          <div className="poster-container">
            <img
              src={posterSrc}
              alt={alt}
              width="800"
              height="600"
              loading="lazy"
              decoding="async"
              className="poster-image"
            />
            <button
              className="activate-button"
              onClick={handleActivate}
              type="button"
              aria-label="Activate 3D artifact viewer"
            >
              <span className="activate-icon" aria-hidden="true">&#9655;</span>
              Activate Artifact
            </button>
          </div>
        ) : (
          <model-viewer
            ref={viewerRef}
            src={modelSrc}
            poster={posterSrc}
            alt={alt}
            camera-controls
            auto-rotate={!reducedMotion}
            auto-rotate-delay={0}
            rotation-per-second="12deg"
            camera-orbit="0deg 75deg 105%"
            field-of-view="30deg"
            shadow-intensity="0"
            loading="eager"
            reveal="auto"
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "transparent",
              "--poster-color": "transparent",
            } as React.CSSProperties}
          />
        )}

        {activated && loaded && (
          <button
            className="reset-button"
            onClick={handleReset}
            type="button"
            aria-label="Reset camera to default view"
          >
            Reset View
          </button>
        )}
      </div>

      <noscript>
        <div className="poster-container">
          <img
            src={posterSrc}
            alt={alt}
            width="800"
            height="600"
            className="poster-image"
          />
          <p className="noscript-note">
            Enable JavaScript to interact with the 3D artifact.
          </p>
        </div>
      </noscript>

      <style>{`
        .artifact-viewer-container {
          position: relative;
          width: 100%;
          max-width: 800px;
          margin-inline: auto;
        }

        .artifact-frame {
          position: relative;
          aspect-ratio: 4 / 3;
          overflow: hidden;
          border: 1px solid rgba(251, 191, 36, 0.15);
          border-radius: 4px;
          background: #0a0a0f;
        }

        .schematic-overlay {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          color: rgba(251, 191, 36, 0.4);
        }

        .schematic-overlay svg {
          width: 100%;
          height: 100%;
        }

        .schematic-readout {
          position: absolute;
          z-index: 3;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 0.625rem;
          letter-spacing: 0.1em;
          line-height: 1.4;
          color: rgba(251, 191, 36, 0.6);
        }

        .schematic-readout.top-left {
          top: 1.5rem;
          left: 1.5rem;
        }

        .schematic-readout.bottom-right {
          bottom: 1.5rem;
          right: 1.5rem;
          text-align: right;
        }

        .readout-label {
          display: block;
          text-transform: uppercase;
          opacity: 0.5;
          font-size: 0.5rem;
        }

        .readout-value {
          display: block;
        }

        .readout-value a {
          color: inherit;
          text-decoration: underline;
          text-underline-offset: 2px;
        }

        .readout-value a:hover {
          color: #fbbf24;
        }

        .poster-container {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .poster-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .activate-button {
          position: absolute;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          z-index: 5;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.625rem 1.25rem;
          background: rgba(251, 191, 36, 0.12);
          border: 1px solid rgba(251, 191, 36, 0.3);
          border-radius: 4px;
          color: #fbbf24;
          font-family: inherit;
          font-size: 0.8125rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }

        .activate-button:hover {
          background: rgba(251, 191, 36, 0.2);
          border-color: rgba(251, 191, 36, 0.5);
        }

        .activate-button:focus-visible {
          outline: 2px solid rgba(251, 191, 36, 0.6);
          outline-offset: 2px;
        }

        .activate-icon {
          font-size: 0.75rem;
        }

        .reset-button {
          position: absolute;
          bottom: 1rem;
          right: 1.5rem;
          z-index: 5;
          padding: 0.375rem 0.75rem;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 3px;
          color: rgba(255, 255, 255, 0.5);
          font-family: inherit;
          font-size: 0.6875rem;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          cursor: pointer;
          transition: color 0.2s, border-color 0.2s;
        }

        .reset-button:hover {
          color: rgba(255, 255, 255, 0.8);
          border-color: rgba(255, 255, 255, 0.25);
        }

        .reset-button:focus-visible {
          outline: 2px solid rgba(251, 191, 36, 0.6);
          outline-offset: 2px;
        }

        .noscript-note {
          position: absolute;
          bottom: 1rem;
          text-align: center;
          width: 100%;
          color: rgba(251, 191, 36, 0.5);
          font-size: 0.75rem;
        }

        @media (max-width: 640px) {
          .schematic-readout {
            font-size: 0.5rem;
          }

          .schematic-readout.top-left {
            top: 0.75rem;
            left: 0.75rem;
          }

          .schematic-readout.bottom-right {
            bottom: 0.75rem;
            right: 0.75rem;
          }

          .activate-button {
            font-size: 0.75rem;
            padding: 0.5rem 1rem;
          }
        }
      `}</style>
    </div>
  );
}
