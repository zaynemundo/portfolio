"use client";

import { useEffect } from "react";
import { COREZ_ASCII, DEEPSEEK_ASCII } from "./asciiMarks";
import { ASCII_INTRO_BOOTSTRAP } from "./asciiIntroRuntime";

type AsciiIntroWindow = Window & {
  __zayneAsciiIntroCleanup?: () => void;
};

const trimArt = (value: string) => value.replace(/^\n/, "").replace(/\n$/, "");

const COREZ_WIDE = trimArt(COREZ_ASCII.wide);
const COREZ_COMPACT = trimArt(COREZ_ASCII.compact);
const DEEPSEEK_WIDE = trimArt(DEEPSEEK_ASCII.wide);
const DEEPSEEK_COMPACT = trimArt(DEEPSEEK_ASCII.compact);

/**
 * Homepage-only opening. Rendered at the end of app/(site)/page.tsx so the
 * inline bootstrap runs after the overlay exists but before first paint.
 * CSS keeps the overlay hidden unless the bootstrap sets data-ascii-intro,
 * which means no overlay (and no delay) with JavaScript off or reduced motion.
 */
export function HomeAsciiIntro() {
  useEffect(() => {
    const root = document.documentElement;
    const introWindow = window as AsciiIntroWindow;

    // On a client-side navigation into "/" React may not execute an inline
    // script inserted through the RSC payload. Run the same idempotent
    // bootstrap once in that case. On initial page load it has already run.
    if (!root.hasAttribute("data-ascii-intro")) {
      const script = document.createElement("script");
      script.text = ASCII_INTRO_BOOTSTRAP;
      document.body.appendChild(script);
      script.remove();
    }

    return () => {
      introWindow.__zayneAsciiIntroCleanup?.();
    };
  }, []);

  return (
    <>
      <div
        className="zi"
        data-ascii-intro=""
        role="dialog"
        aria-modal="true"
        aria-labelledby="zi-title"
        aria-describedby="zi-description"
      >
        <div className="zi__inner">
          <header className="zi__top">
            <div className="zi__signature">
              <span className="zi__logo" aria-label="Zayne Mundo">
                zayne<span aria-hidden="true">.</span>
              </span>
              <span className="zi__edition">Portfolio — 2026</span>
            </div>
            <button type="button" className="zi__skip" data-ascii-intro-skip="">
              <span>Skip intro</span>
              <kbd className="zi__skipKey">Esc</kbd>
            </button>
          </header>

          <div className="zi__content">
            <div className="zi__masthead">
              <div>
                <p className="zi__eyebrow">
                  <span className="zi__signal" aria-hidden="true" />
                  A typographic opening <span className="zi__slash" aria-hidden="true">/</span> Study 00
                </p>
                <h2 id="zi-title" className="zi__title">
                  <span className="zi__titleLine">An opening,</span>
                  <span className="zi__titleLine"><em>in characters.</em></span>
                </h2>
              </div>
              <p className="zi__lede">
                Two silhouettes, traced from their marks and set entirely in monospace.
              </p>
            </div>

            <div className="zi__stage">
              <figure className="zi__plate zi__plate--corez">
                <figcaption className="zi__rail">
                  <span>Plate 01</span>
                  <span><strong>Corez</strong> <span aria-hidden="true">/</span> Ribbon</span>
                </figcaption>
                <div className="zi__artWrap" aria-hidden="true">
                  <pre className="zi__art zi__art--corezWide">{COREZ_WIDE}</pre>
                  <pre className="zi__art zi__art--corezCompact">{COREZ_COMPACT}</pre>
                </div>
              </figure>

              <figure className="zi__plate zi__plate--deepseek">
                <figcaption className="zi__rail">
                  <span>Plate 02</span>
                  <span><strong>DeepSeek</strong> <span aria-hidden="true">/</span> Whale</span>
                </figcaption>
                <div className="zi__artWrap" aria-hidden="true">
                  <pre className="zi__art zi__art--deepseekWide">{DEEPSEEK_WIDE}</pre>
                  <pre className="zi__art zi__art--deepseekCompact">{DEEPSEEK_COMPACT}</pre>
                </div>
              </figure>
            </div>
          </div>

          <footer className="zi__footer">
            <span className="zi__footMeta">Zayne Mundo <span aria-hidden="true">·</span> Portfolio 2026</span>
            <span className="zi__progress" aria-hidden="true"><span className="zi__progressFill" /></span>
            <span className="zi__escape">Esc to enter</span>
          </footer>
          <p id="zi-description" className="zi__srOnly">
            A brief portfolio opening in two parts. The Corez ribbon mark and the DeepSeek whale mark are
            drawn in literal ASCII characters. The homepage opens automatically, or press Escape or Skip intro.
          </p>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: ASCII_INTRO_BOOTSTRAP }} />
    </>
  );
}
