import type { ModelViewerElement } from "@google/model-viewer";

class ArtifactViewer extends HTMLElement {
  private activated = false;
  private reducedMotion = false;
  private viewer: ModelViewerElement | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
    this.setupReducedMotion();
    this.setupEventListeners();
  }

  private setupReducedMotion() {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.reducedMotion = mq.matches;
    mq.addEventListener("change", (e) => {
      this.reducedMotion = e.matches;
      if (this.viewer) {
        this.viewer.autoRotate = !this.reducedMotion;
      }
    });
  }

  private setupEventListeners() {
    this.shadowRoot?.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      if (target.closest(".activate-button")) {
        this.activate();
      } else if (target.closest(".reset-button")) {
        this.resetView();
      }
    });
  }

  private async activate() {
    if (this.activated) return;
    this.activated = true;

    // Show loading state or transition
    const container = this.shadowRoot?.querySelector(".artifact-frame");
    if (container) {
      container.classList.add("is-loading");
    }

    // Dynamic import of model-viewer
    await import("@google/model-viewer");

    this.render();
  }

  private resetView() {
    if (this.viewer) {
      if ((this.viewer as any).resetTurntableRotation) {
        (this.viewer as any).resetTurntableRotation();
      }
      this.viewer.cameraOrbit = "0deg 75deg 105%";
    }
  }

  private render() {
    const modelSrc = this.getAttribute("model-src") || "";
    const posterSrc = this.getAttribute("poster-src") || "";
    const alt = this.getAttribute("alt") || "";

    if (!this.shadowRoot) return;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          max-width: var(--max-width-2xl, 800px);
          margin-inline: auto;
          position: relative;
        }

        .artifact-frame {
          position: relative;
          aspect-ratio: 4 / 3;
          overflow: hidden;
          border: 1px solid var(--color-brand, #ffaa00);
          border-radius: var(--radius-sm, 4px);
          background: var(--color-bg-surface, #1a1a1a);
          box-shadow: 0 0 15px rgba(255, 170, 0, 0.15), inset 0 0 10px rgba(255, 170, 0, 0.05);
        }

        .schematic-overlay {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          color: var(--color-brand, rgba(251, 191, 36, 0.4));
          opacity: 0.4;
        }

        .schematic-overlay svg {
          width: 100%;
          height: 100%;
        }

        .schematic-readout {
          position: absolute;
          z-index: 3;
          font-family: var(--font-mono, monospace);
          font-size: var(--font-size-xs, 0.75rem);
          letter-spacing: 0.1em;
          line-height: 1.4;
          color: var(--color-brand-muted, rgba(251, 191, 36, 0.6));
        }

        .schematic-readout.top-left {
          top: var(--spacing-lg, 1.5rem);
          left: var(--spacing-lg, 1.5rem);
        }

        .schematic-readout.bottom-right {
          bottom: var(--spacing-lg, 1.5rem);
          right: var(--spacing-lg, 1.5rem);
          text-align: right;
        }

        .readout-label {
          display: block;
          text-transform: uppercase;
          opacity: 0.5;
          font-size: var(--font-size-xs, 0.75rem);
        }

        .readout-value {
          display: block;
        }

        .readout-value a {
          color: inherit;
          text-decoration: underline;
          text-underline-offset: 2px;
          pointer-events: auto;
        }

        .readout-value a:hover {
          color: var(--color-brand, #fbbf24);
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
          bottom: var(--spacing-2xl, 2rem);
          left: 50%;
          transform: translateX(-50%);
          z-index: 5;
          display: flex;
          align-items: center;
          gap: var(--spacing-sm, 0.5rem);
          padding: var(--spacing-sm, 0.625rem) var(--spacing-lg, 1.25rem);
          min-height: 44px; /* Touch target adaptation */
          min-width: 44px;
          background: var(--color-state-active, rgba(251, 191, 36, 0.12));
          border: 1px solid var(--color-brand-subtle, rgba(251, 191, 36, 0.3));
          border-radius: var(--radius-sm, 4px);
          color: var(--color-brand, #fbbf24);
          font-family: inherit;
          font-size: var(--font-size-sm, 0.875rem);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: 
            background var(--ac-duration-fast, 0.2s), 
            border-color var(--ac-duration-fast, 0.2s),
            transform var(--ac-duration-fast, 0.2s),
            box-shadow var(--ac-duration-fast, 0.2s);
        }

        .activate-button:hover {
          background: var(--color-state-hover, rgba(251, 191, 36, 0.2));
          border-color: var(--color-brand-muted, rgba(251, 191, 36, 0.5));
          transform: translateX(-50%) translateY(-2px);
          box-shadow: 0 0 20px var(--color-brand-muted, rgba(251, 191, 36, 0.2));
        }

        .activate-button:active {
          transform: translateX(-50%) translateY(0) scale(0.98);
        }

        .activate-icon {
          font-size: var(--font-size-xs, 0.75rem);
        }

        .reset-button {
          position: absolute;
          bottom: var(--spacing-md, 1rem);
          left: var(--spacing-lg, 1.5rem);
          z-index: 5;
          padding: var(--spacing-xs, 0.375rem) var(--spacing-sm, 0.75rem);
          min-height: 44px; /* Touch target adaptation */
          min-width: 44px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: var(--radius-xs, 3px);
          color: var(--color-text-muted, rgba(255, 255, 255, 0.5));
          font-family: var(--font-mono, monospace);
          font-size: var(--font-size-xs, 0.75rem);
          letter-spacing: 0.05em;
          text-transform: uppercase;
          cursor: pointer;
          transition: 
            color var(--ac-duration-fast, 0.2s), 
            border-color var(--ac-duration-fast, 0.2s), 
            background var(--ac-duration-fast, 0.2s),
            transform var(--ac-duration-fast, 0.2s);
        }

        .reset-button:hover {
          color: var(--color-text-strong, rgba(255, 255, 255, 0.8));
          border-color: rgba(255, 255, 255, 0.25);
          background: rgba(255, 255, 255, 0.1);
          transform: translateY(-1px);
        }

        .reset-button:active {
          transform: translateY(0) scale(0.98);
        }

        .activate-button:focus-visible,
        .reset-button:focus-visible {
          outline: 2px solid var(--color-brand, #fbbf24);
          outline-offset: 2px;
        }

        model-viewer {
          width: 100%;
          height: 100%;
          background-color: transparent;
          --poster-color: transparent;
        }

        @media (max-width: 640px) {
          .schematic-readout {
            font-size: var(--font-size-xs, 0.625rem);
          }
          .schematic-readout.top-left {
            top: var(--spacing-md, 0.75rem);
            left: var(--spacing-md, 0.75rem);
          }
          .schematic-readout.bottom-right {
            bottom: var(--spacing-md, 0.75rem);
            right: var(--spacing-md, 0.75rem);
          }
          .activate-button {
            font-size: var(--font-size-xs, 0.75rem);
            padding: var(--spacing-xs, 0.5rem) var(--spacing-md, 1rem);
          }
        }
      </style>

      <div class="artifact-frame">
        <div class="schematic-overlay" aria-hidden="true">
          <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 20 L20 50" stroke="currentColor" stroke-width="0.5" opacity="0.4" />
            <path d="M20 20 L50 20" stroke="currentColor" stroke-width="0.5" opacity="0.4" />
            <path d="M380 20 L380 50" stroke="currentColor" stroke-width="0.5" opacity="0.4" />
            <path d="M380 20 L350 20" stroke="currentColor" stroke-width="0.5" opacity="0.4" />
            <path d="M20 280 L20 250" stroke="currentColor" stroke-width="0.5" opacity="0.4" />
            <path d="M20 280 L50 280" stroke="currentColor" stroke-width="0.5" opacity="0.4" />
            <path d="M380 280 L380 250" stroke="currentColor" stroke-width="0.5" opacity="0.4" />
            <path d="M380 280 L350 280" stroke="currentColor" stroke-width="0.5" opacity="0.4" />
            <circle cx="200" cy="150" r="30" stroke="currentColor" stroke-width="0.3" opacity="0.2" />
            <line x1="200" y1="115" x2="200" y2="130" stroke="currentColor" stroke-width="0.3" opacity="0.3" />
            <line x1="200" y1="170" x2="200" y2="185" stroke="currentColor" stroke-width="0.3" opacity="0.3" />
            <line x1="165" y1="150" x2="180" y2="150" stroke="currentColor" stroke-width="0.3" opacity="0.3" />
            <line x1="220" y1="150" x2="235" y2="150" stroke="currentColor" stroke-width="0.3" opacity="0.3" />
          </svg>
        </div>

        <div class="schematic-readout top-left" aria-hidden="true">
          <span class="readout-label">DESIGNATION</span>
          <span class="readout-value">ASTRO LASER CANNON</span>
        </div>
        <div class="schematic-readout bottom-right">
          <span class="readout-label">DATA ORIGIN</span>
          <span class="readout-value">
            <a href="https://skfb.ly/psGCt" target="_blank" rel="noopener noreferrer">KAI-M0ZZ4</a> — CC BY 4.0
          </span>
        </div>

        ${
          !this.activated
            ? `
          <div class="poster-container">
            <img src="${posterSrc}" alt="${alt}" width="800" height="600" loading="lazy" class="poster-image" onerror="this.style.opacity='0'; this.alt='Image failed to load';" />
            <button class="activate-button" type="button" aria-label="Activate 3D artifact viewer">
              <span class="activate-icon" aria-hidden="true">&#9655;</span>
              Initialize Artifact
            </button>
          </div>
        `
            : `
          <model-viewer
            src="${modelSrc}"
            poster="${posterSrc}"
            alt="${alt}"
            camera-controls
            auto-rotate="${!this.reducedMotion}"
            auto-rotate-delay="0"
            rotation-per-second="12deg"
            camera-orbit="0deg 75deg 105%"
            field-of-view="30deg"
            shadow-intensity="0"
            loading="eager"
            reveal="auto"
          ></model-viewer>
          <div class="error-state" style="display: none; position: absolute; inset: 0; align-items: center; justify-content: center; background: rgba(0,0,0,0.8); z-index: 10;">
            <p style="color: var(--color-error); text-align: center; font-size: 0.8rem; font-family: var(--font-mono); letter-spacing: 0.05em;">
              [ ERROR: DATA RECONSTRUCTION FAILED ]<br/>
              UNABLE TO STABILIZE HOLOGRAPHIC PROJECTION
            </p>
          </div>
          <button class="reset-button" type="button" aria-label="Reset camera to default view">
            Recalibrate View
          </button>
        `
        }
      </div>
    `;

    if (this.activated) {
      this.viewer = this.shadowRoot.querySelector("model-viewer");
      if (this.viewer) {
        this.viewer.addEventListener("error", () => {
          const errorState = this.shadowRoot?.querySelector(".error-state") as HTMLElement;
          if (errorState) errorState.style.display = "flex";
        });
      }
    }
  }
}

customElements.define("artifact-viewer", ArtifactViewer);
