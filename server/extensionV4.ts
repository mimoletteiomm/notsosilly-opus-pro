import fs from 'fs';
import path from 'path';
import type { StudioConfig } from '../src/types';

export interface ExtensionPatchInfo {
  id: string;
  title: string;
  target: string;
  applied: boolean;
  summary: string;
  beforeSnippet: string;
  afterSnippet: string;
}

export function buildV4ExtensionFiles(config: StudioConfig): {
  indexJs: string;
  styleCss: string;
  manifestJson: string;
  readmeFr: string;
  promptRulesMd: string;
  configJson: string;
  patches: ExtensionPatchInfo[];
} {
  const seedJson = JSON.stringify(config, null, 2);

  const manifestJson = JSON.stringify(
    {
      display_name: 'Opus Pro',
      loading_order: 100,
      requires: [],
      optional: [],
      js: 'index.js',
      css: 'style.css',
      author: 'mimoletteiomm (refonte inspirée de aceenvw & 0xl0cal)',
      license: 'AGPL-3.0-only',
      version: '4.8.7',
      homePage: 'https://github.com/mimoletteiomm/notsosilly-opus-pro',
      auto_update: false,
      description:
        'Extension SillyTavern en français pour NovelAI Opus : aucune génération auto sur le message de salutation, changement direct de Persona dans Persos et synchro instantanée au changement de bot.',
    },
    null,
    2
  );

  const styleCss = `/* =========================================================================
 * OPUS PRO v4 — Interface mobile-first refaite à zéro (Français)
 * Encre sombre chaude (#181614) · Surfaces (#211E1B) · Terre cuite (#CF7D61)
 * ========================================================================= */

.op4-drawer .inline-drawer-content {
  padding: 10px 4px 14px;
}

/* Opus Pro — Thème carnet d'artiste sombre, chaleureux et mobile-first */
.op4-drawer {
  margin-bottom: 10px;
}

.op4-app,
.op4-inline-wrap,
.op4-modal,
.op4-lightbox {
  --op4-bg: #181614;
  --op4-surface: #25211d;
  --op4-input: #141210;
  --op4-line: #3d3630;
  --op4-line-soft: #2e2924;
  --op4-ink: #f3ece3;
  --op4-muted: #b8aea2;
  --op4-dim: #8a8075;
  --op4-accent: #cf7d61;
  --op4-accent-soft: rgba(207, 125, 97, 0.18);
  --op4-ok: #7fb08e;
  --op4-ok-soft: rgba(127, 176, 142, 0.16);
  --op4-err: #d16d66;
  --op4-err-soft: rgba(209, 109, 102, 0.16);
  color: var(--op4-ink);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
}

.op4-app {
  background: var(--op4-bg);
  border: 1px solid var(--op4-line);
  border-radius: 14px;
  padding: 14px 13px 16px;
  display: flex;
  flex-direction: column;
  gap: 13px;
  box-sizing: border-box;
  line-height: 1.42;
}

.op4-app *,
.op4-modal *,
.op4-lightbox * {
  box-sizing: border-box;
}

.op4-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.op4-brand-row {
  display: flex;
  align-items: baseline;
  gap: 7px;
}

.op4-brand {
  font-family: Georgia, "Iowan Old Style", "Palatino Linotype", serif;
  font-size: 18px;
  font-weight: 600;
  color: var(--op4-ink);
  letter-spacing: -0.01em;
}

.op4-ver {
  font-size: 11px;
  color: var(--op4-dim);
  font-variant-numeric: tabular-nums;
}

.op4-sub {
  font-size: 12px;
  color: var(--op4-muted);
  margin-top: 1px;
}

/* Underline tabs — calm, scrollable on narrow phones */
.op4-tabs {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-bottom: 1px solid var(--op4-line-soft);
  padding-bottom: 0;
  scrollbar-width: none;
}

.op4-tabs::-webkit-scrollbar {
  display: none;
}

.op4-tab {
  position: relative;
  flex: 0 0 auto;
  min-height: 38px;
  padding: 6px 10px 9px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--op4-muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.op4-tab.active {
  color: var(--op4-ink);
  border-bottom-color: var(--op4-accent);
  font-weight: 600;
}

.op4-tab-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--op4-err);
  margin-left: 5px;
  vertical-align: middle;
}

/* Open editorial sections instead of nested heavy boxes */
.op4-section {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.op4-section + .op4-section {
  border-top: 1px solid var(--op4-line-soft);
  padding-top: 13px;
}

.op4-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.op4-section-title {
  font-family: Georgia, "Iowan Old Style", serif;
  font-size: 14px;
  font-weight: 600;
  color: var(--op4-ink);
}

.op4-section-label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--op4-dim);
  margin-top: 4px;
}

.op4-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  color: var(--op4-muted);
}

.op4-input,
.op4-textarea,
.op4-select {
  width: 100%;
  min-height: 41px;
  padding: 9px 11px;
  border-radius: 9px;
  border: 1px solid var(--op4-line);
  background: var(--op4-input);
  color: var(--op4-ink);
  font-size: 13px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.15s ease;
}

.op4-textarea {
  min-height: 68px;
  resize: vertical;
  line-height: 1.45;
}

.op4-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
}

.op4-input:focus,
.op4-textarea:focus,
.op4-select:focus {
  border-color: var(--op4-accent);
}

/* Force readable dark inputs/buttons inside modals even when SillyTavern themes override generic classes */
.op4-modal .op4-input,
.op4-modal .op4-textarea,
.op4-modal .op4-select {
  background-color: #141210 !important;
  color: #f3ece3 !important;
  border: 1px solid #3d3630 !important;
}

.op4-modal .op4-input::placeholder,
.op4-modal .op4-textarea::placeholder {
  color: #8a8075 !important;
}

.op4-check {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 34px;
  font-size: 13px;
  color: var(--op4-ink);
  cursor: pointer;
}

.op4-check input[type="checkbox"] {
  width: 17px;
  height: 17px;
  accent-color: var(--op4-accent);
  flex-shrink: 0;
}

.op4-grid2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 9px;
}

.op4-btn {
  min-height: 42px;
  padding: 9px 14px;
  border-radius: 9px;
  border: 1px solid #433b34;
  background: #2b2622;
  color: #f3ece3;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: background 0.15s ease, opacity 0.15s ease, transform 0.08s ease;
  text-shadow: none;
  box-shadow: none;
}

.op4-btn:active:not(:disabled) {
  transform: scale(0.99);
}

.op4-btn:disabled {
  opacity: 0.52;
  cursor: not-allowed;
}

.op4-btn-primary {
  background: #cf7d61;
  border-color: #cf7d61;
  color: #161210;
  font-weight: 700;
}

.op4-btn-prompt {
  background: #3a2b25;
  border-color: rgba(207, 125, 97, 0.72);
  color: #f8dfd5;
  font-weight: 600;
}

.op4-btn-danger {
  background: rgba(209, 109, 102, 0.18);
  border-color: rgba(209, 109, 102, 0.45);
  color: #f5c0bb;
}

.op4-btn-quiet {
  background: #221f1c;
  border-color: #413933;
  color: #d6cdc2;
}

.op4-btn-sm {
  min-height: 32px;
  padding: 5px 11px;
  font-size: 12px;
  border-radius: 8px;
}

.op4-btn-full {
  width: 100%;
}

.op4-toggle-btn {
  min-height: 32px;
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid var(--op4-line);
  background: transparent;
  color: var(--op4-muted);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.op4-toggle-btn.is-on {
  border-color: rgba(127, 176, 142, 0.5);
  background: var(--op4-ok-soft);
  color: #b5d6bf;
}

.op4-status {
  padding: 9px 11px;
  border-radius: 9px;
  font-size: 12px;
  line-height: 1.42;
  border-left: 3px solid var(--op4-accent);
  background: var(--op4-accent-soft);
  color: #edd5c8;
}

.op4-status.ok {
  border-left-color: var(--op4-ok);
  background: var(--op4-ok-soft);
  color: #cbe2d2;
}

.op4-status.err {
  border-left-color: var(--op4-err);
  background: var(--op4-err-soft);
  color: #f0c2be;
}

/* Character rows — clean list style with soft dividers */
.op4-char-list {
  display: flex;
  flex-direction: column;
}

.op4-char-card {
  width: 100%;
  text-align: left;
  padding: 10px 4px;
  border: none;
  border-bottom: 1px solid var(--op4-line-soft);
  background: transparent;
  color: var(--op4-ink);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  min-height: 58px;
}

.op4-char-card:last-child {
  border-bottom: none;
}

.op4-char-card:active {
  background: rgba(255, 245, 235, 0.04);
  border-radius: 8px;
}

.op4-char-left {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  flex: 1;
}

.op4-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--op4-surface);
  border: 1px solid var(--op4-line);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: Georgia, serif;
  font-size: 14px;
  font-weight: 600;
  color: var(--op4-accent);
  overflow: hidden;
  flex-shrink: 0;
}

.op4-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.op4-char-meta {
  min-width: 0;
  flex: 1;
}

.op4-char-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--op4-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.op4-char-desc {
  font-size: 11.5px;
  color: var(--op4-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
}

.op4-chevron {
  font-size: 18px;
  color: var(--op4-dim);
  flex-shrink: 0;
}

/* Inline generated image inside chat */
.op4-inline-wrap {
  position: relative;
  display: block;
  margin: 10px 0;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #342f2a;
  background: #181614;
  max-width: 100%;
}

.op4-inline-img {
  display: block;
  width: 100%;
  max-height: 75vh;
  object-fit: contain;
  cursor: zoom-in;
  background: #141210;
}

.op4-inline-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  background: #211e1b;
  border-top: 1px solid #2e2a26;
  font-size: 11.5px;
  color: #a3998d;
}

.op4-inline-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.op4-swipe-nav {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #171513;
  border: 1px solid #342f2a;
  border-radius: 8px;
  padding: 2px;
}

.op4-nav-btn {
  min-width: 28px;
  min-height: 28px;
  padding: 0 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #efe8df;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}

.op4-nav-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.op4-swipe-count {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #cf7d61;
  padding: 0 4px;
  font-variant-numeric: tabular-nums;
}

.op4-inline-bar-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.op4-btn-del-confirm {
  background: rgba(209, 109, 102, 0.25) !important;
  border-color: rgba(209, 109, 102, 0.6) !important;
  color: #f6c9c5 !important;
}

/* Animated loading card with live timer */
@keyframes op4-shimmer {
  0% { background-position: -180% 0; }
  100% { background-position: 180% 0; }
}

@keyframes op4-breathe {
  0%, 100% { opacity: 0.45; transform: scale(0.88); }
  50% { opacity: 1; transform: scale(1.12); }
}

.op4-inline-loading {
  margin: 10px 0;
  padding: 18px 16px;
  border-radius: 12px;
  border: 1px solid #342f2a;
  background: linear-gradient(100deg, #1b1816 25%, #27221e 50%, #1b1816 75%);
  background-size: 200% 100%;
  animation: op4-shimmer 2.1s ease-in-out infinite;
  color: #efe8df;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.op4-loader-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.op4-loader-label {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 13px;
  font-weight: 500;
  color: #efe8df;
}

.op4-loader-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #cf7d61;
  animation: op4-breathe 1.3s ease-in-out infinite;
  flex-shrink: 0;
}

.op4-loader-timer {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: #cf7d61;
  font-variant-numeric: tabular-nums;
}

.op4-loader-sub {
  font-size: 11.5px;
  color: #9e9386;
  padding-left: 18px;
}

.op4-inline-error {
  margin: 10px 0;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid rgba(209, 109, 102, 0.45);
  background: rgba(209, 109, 102, 0.12);
  color: #f0c2be;
  font-size: 12.5px;
  line-height: 1.45;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

/* Live panel busy strip */
.op4-busy-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 9px;
  border: 1px solid var(--op4-line);
  background: linear-gradient(100deg, #1b1816 25%, #28231e 50%, #1b1816 75%);
  background-size: 200% 100%;
  animation: op4-shimmer 2s ease-in-out infinite;
  font-size: 12px;
  color: var(--op4-ink);
}

/* Diagnostic / Journal tab */
.op4-diag-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.op4-diag-item {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--op4-line-soft);
  background: var(--op4-surface);
  font-size: 11.5px;
}

.op4-diag-k {
  color: var(--op4-dim);
  font-size: 10.5px;
}

.op4-diag-v {
  margin-top: 2px;
  font-weight: 600;
  color: var(--op4-ink);
  word-break: break-word;
}

.op4-diag-v.ok { color: var(--op4-ok); }
.op4-diag-v.err { color: var(--op4-err); }

.op4-log-list {
  display: flex;
  flex-direction: column;
  max-height: 280px;
  overflow-y: auto;
  border: 1px solid var(--op4-line-soft);
  border-radius: 9px;
  background: var(--op4-input);
}

.op4-log-row {
  padding: 8px 10px;
  border-bottom: 1px solid var(--op4-line-soft);
  font-size: 11.5px;
  line-height: 1.4;
}

.op4-log-row:last-child {
  border-bottom: none;
}

.op4-log-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 2px;
  font-size: 10.5px;
  color: var(--op4-dim);
  font-variant-numeric: tabular-nums;
}

.op4-log-tag {
  font-weight: 700;
  color: var(--op4-muted);
}

.op4-log-tag.ok { color: var(--op4-ok); }
.op4-log-tag.err { color: var(--op4-err); }
.op4-log-tag.info { color: var(--op4-accent); }

/* Bottom-sheet Modals (Android/iOS safe) */
.op4-modal {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  max-height: 100dvh;
  z-index: 100020;
  background: rgba(12, 10, 9, 0.88);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 14px 8px calc(10px + env(safe-area-inset-bottom, 0px));
  overflow: hidden;
  overscroll-behavior: contain;
}

@media (min-width: 640px) {
  .op4-modal {
    align-items: center;
    padding: 20px;
  }
}

.op4-modal-sheet {
  width: 100%;
  max-width: 520px;
  max-height: calc(100vh - 32px);
  max-height: calc(100dvh - 28px);
  background: #211e1b;
  border: 1px solid #3a342e;
  border-radius: 16px;
  padding: 15px;
  color: #efe8df;
  display: flex;
  flex-direction: column;
  gap: 11px;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.op4-modal-head {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  border-bottom: 1px solid #302b26;
  padding-bottom: 10px;
}

.op4-modal-head h3 {
  margin: 0;
  font-family: Georgia, "Iowan Old Style", serif;
  font-size: 18px;
  font-weight: 600;
  color: #efe8df;
}

.op4-modal-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding-right: 2px;
}

.op4-modal-foot {
  flex-shrink: 0;
  border-top: 1px solid #302b26;
  padding-top: 10px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.op4-close-btn {
  min-width: 36px;
  min-height: 36px;
  border-radius: 50%;
  border: 1px solid #3a342e;
  background: #181614;
  color: #efe8df;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.op4-prompt-block {
  background: #171513;
  border: 1px solid #302b26;
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.op4-prompt-block-label {
  font-size: 11.5px;
  font-weight: 600;
  color: #cf7d61;
}

.op4-prompt-block pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  line-height: 1.45;
  color: #efe8df;
}

.op4-prompt-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.op4-mini-btn {
  min-height: 28px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid #3a342e;
  background: #211e1b;
  color: #e2dad0;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
}

.op4-source-desc {
  min-height: 116px;
  max-height: 240px;
  resize: vertical;
  font-size: 12px;
  line-height: 1.45;
}

.op4-btn-analyze {
  border-color: rgba(207, 125, 97, 0.55);
  background: rgba(207, 125, 97, 0.14);
  color: #f0cbbd;
}

.op4-ce-status {
  padding: 9px 11px;
  border-radius: 9px;
  font-size: 12px;
  line-height: 1.4;
  border-left: 3px solid #cf7d61;
  background: rgba(207, 125, 97, 0.12);
  color: #f0cbbd;
}

.op4-ce-status.ok {
  border-left-color: #7fb08e;
  background: rgba(127, 176, 142, 0.12);
  color: #cbe2d2;
}

.op4-ce-status.err {
  border-left-color: #d16d66;
  background: rgba(209, 109, 102, 0.13);
  color: #f0c2be;
}

.op4-ref-box {
  background: #171513;
  border: 1px solid #302b26;
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Fullscreen Lightbox */
.op4-lightbox {
  position: fixed;
  inset: 0;
  height: 100dvh;
  z-index: 99999;
  background: rgba(14, 12, 10, 0.96);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px calc(14px + env(safe-area-inset-bottom, 0px));
  gap: 10px;
}

.op4-lightbox img {
  max-width: 100%;
  max-height: calc(100dvh - 150px);
  object-fit: contain;
  border-radius: 12px;
  border: 1px solid #302a25;
  background: #0d0b0a;
}

.op4-lightbox-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 520px;
  padding: 10px 10px;
  border-radius: 14px;
  background: rgba(33, 30, 27, 0.95);
  border: 1px solid #3d3630;
}

.op4-bg-thumb {
  width: 100%;
  height: 112px;
  border-radius: 9px;
  object-fit: cover;
  border: 1px solid #342f2a;
}

.op4-hint {
  font-size: 11.5px;
  color: #9e9386;
  line-height: 1.42;
}

/* Galerie « Images générées » */
.op4-gal-filters {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.op4-gal-filter {
  min-height: 32px;
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid var(--op4-line);
  background: transparent;
  color: var(--op4-muted);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.op4-gal-filter.active {
  background: var(--op4-accent-soft);
  border-color: var(--op4-accent);
  color: var(--op4-ink);
  font-weight: 600;
}

.op4-gal-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 7px;
}

@media (max-width: 360px) {
  .op4-gal-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.op4-gal-tile {
  position: relative;
  aspect-ratio: 3 / 4;
  border-radius: 9px;
  overflow: hidden;
  border: 1px solid var(--op4-line);
  background: var(--op4-input);
  padding: 0;
  cursor: pointer;
  display: block;
}

.op4-gal-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.op4-gal-badge {
  position: absolute;
  left: 5px;
  bottom: 5px;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(16, 14, 12, 0.82);
  color: #efe8df;
  font-size: 10px;
  font-weight: 600;
  max-width: calc(100% - 10px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.op4-gal-empty {
  padding: 18px 12px;
  border-radius: 10px;
  border: 1px dashed var(--op4-line);
  text-align: center;
  font-size: 12.5px;
  color: var(--op4-muted);
  line-height: 1.45;
}

.op4-detail-img {
  width: 100%;
  max-height: 44dvh;
  object-fit: contain;
  border-radius: 10px;
  background: #100e0d;
  border: 1px solid #2e2924;
  cursor: zoom-in;
}

.op4-detail-kv {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 7px;
}

.op4-detail-cell {
  background: #171513;
  border: 1px solid #302b26;
  border-radius: 8px;
  padding: 7px 9px;
}

.op4-detail-k {
  font-size: 10.5px;
  color: #8f8579;
}

.op4-detail-v {
  font-size: 12px;
  color: #efe8df;
  font-weight: 600;
  margin-top: 2px;
  word-break: break-word;
}

/* Sections d'images de référence (Bot / Persona / NPC) */
.op4-ref-create-row {
  display: flex;
  gap: 7px;
  align-items: center;
}

.op4-ref-create-row .op4-input {
  flex: 1;
  min-width: 0;
}

.op4-ref-section-card {
  background: #141210;
  border: 1px solid #322d27;
  border-radius: 10px;
  padding: 9px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.op4-ref-section-head {
  display: flex;
  align-items: center;
  gap: 6px;
}

.op4-ref-section-name {
  flex: 1;
  min-width: 0;
  min-height: 34px;
  padding: 4px 8px;
  border-radius: 7px;
  border: 1px solid #342f2a;
  background: #1c1916;
  color: #efe8df;
  font-size: 13px;
  font-weight: 600;
}

.op4-ref-upload-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid rgba(207, 125, 97, 0.5);
  background: rgba(207, 125, 97, 0.14);
  color: #f0cbbd;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.op4-ref-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 7px;
}

.op4-ref-thumb {
  position: relative;
  aspect-ratio: 3 / 4;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid #342f2a;
  background: #0f0d0c;
  cursor: pointer;
}

.op4-ref-thumb.is-active {
  border-color: #cf7d61;
  box-shadow: 0 0 0 2px rgba(207, 125, 97, 0.25);
}

.op4-ref-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.op4-ref-active-pill {
  position: absolute;
  left: 4px;
  bottom: 4px;
  padding: 1px 6px;
  border-radius: 6px;
  background: #cf7d61;
  color: #161210;
  font-size: 10px;
  font-weight: 700;
}

.op4-ref-del {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 24px;
  height: 24px;
  padding: 0 5px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(16, 14, 12, 0.85);
  color: #efe8df;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.op4-ref-del.armed {
  background: #c7574f;
  border-color: #f0a49e;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
}

.op4-ref-slider-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: #c8bfb4;
}

.op4-ref-slider-row input[type="range"] {
  flex: 1;
  accent-color: #cf7d61;
}

.op4-ref-empty {
  font-size: 11.5px;
  color: #8f8579;
  text-align: center;
  padding: 8px;
  border: 1px dashed #2e2924;
  border-radius: 8px;
}

.op4-badge-ref {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(207, 125, 97, 0.16);
  color: #efb9a5;
  font-size: 10px;
  font-weight: 600;
  vertical-align: middle;
}

.op4-badge-form {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(127, 176, 142, 0.18);
  color: #cbe2d2;
  font-size: 10px;
  font-weight: 600;
  vertical-align: middle;
}

/* Versions & Transformations par personnage */
.op4-form-box {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #3a332d;
  background: #1a1714;
}

.op4-form-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #3a322c;
  background: #141210;
}

.op4-form-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.op4-form-head .op4-input {
  flex: 1 1 140px;
  min-width: 110px;
  min-height: 36px;
  padding: 6px 9px;
  font-weight: 600;
}

.op4-form-head .op4-select {
  flex: 1 1 150px;
  min-width: 130px;
  min-height: 36px;
  padding: 5px 8px;
  font-size: 12px;
}

.op4-btn-soft {
  background: rgba(207, 125, 97, 0.16);
  border-color: rgba(207, 125, 97, 0.45);
  color: #f3cbbd;
  font-weight: 600;
}

.op4-bg-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border-radius: 10px;
  border: 1px solid var(--op4-line);
  background: var(--op4-surface);
}

.op4-bg-row.is-active {
  border-color: var(--op4-accent);
  background: rgba(207, 125, 97, 0.1);
}

.op4-bg-row-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
  background: transparent;
  border: none;
  padding: 0;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.op4-bg-mini {
  width: 54px;
  height: 36px;
  border-radius: 7px;
  object-fit: cover;
  border: 1px solid var(--op4-line);
  flex-shrink: 0;
  background: #100e0d;
}

.op4-bg-row-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.op4-bg-row-actions .op4-mini-btn {
  min-width: 30px;
  padding: 0 7px;
  text-align: center;
}

.op4-persona-nav {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.op4-persona-nav .op4-nav-btn {
  min-width: 36px;
  min-height: 36px;
  border: 1px solid var(--op4-line);
  background: var(--op4-surface);
  border-radius: 8px;
  flex-shrink: 0;
}

.op4-persona-select {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 36px;
  font-weight: 600;
}
`;

  const indexJs = `/**
 * OPUS PRO v4.0.0 — Extension SillyTavern refaite à zéro en français pour NovelAI Opus
 * Inspiration API & licence AGPL-3.0-only : aceeenvw/notsosillynotsoimages & 0xl0cal/sillyimages
 * - Détection automatique du Bot et de Mon Persona actifs dans SillyTavern
 * - Fiches cliquables (Persona, Bot, NPCs) avec Prompt positif + Négatif individuels (NovelAI char_captions)
 * - Visionneuse au clic sur chaque image générée + Inspecteur complet du prompt utilisé
 * - Générateur de Background dédié (son propre artiste, son propre prompt, application directe + upload /api/backgrounds/upload)
 * - Proxy Prompt Model compatible OpenAI/DeepSeek & Gemini (corrige définitivement l'erreur 405)
 * - Détection automatique des nouveaux NPC
 */

(function () {
  'use strict';

  const MODULE_KEY = 'opus_pro_v4';
  const STORAGE_KEY = 'opus_pro_v4_store';
  const BG_CACHE_KEY = 'opus_pro_v4_bgs';
  const PROMPT_STORE_KEY = 'opus_pro_v4_image_prompts';
  const DEFAULT_SEED = ${seedJson};

  const MUDDY_RE = /\\b(soft painterly shading|oil painting|painterly shading|muddy watercolor|thick impasto)\\b/gi;
  const NSFW_DROP_NEG = new Set(['nude', 'nudity', 'nipples', 'explicit', 'sex', 'penis', 'erection', 'cum', 'bodily fluids']);
  const GLOBAL_NEG = new Set(['bad hands', 'bad anatomy', 'extra fingers', 'extra arms', 'weird pose', 'extra digits', 'missing fingers', 'fused limbs']);
  const STOP_WORDS = new Set([
    'The','This','That','When','Where','What','With','From','Into','Over','Then','They','Their','There','Here','After','Before','While',
    'Elle','Lui','Nous','Vous','Mais','Donc','Puis','Alors','Dans','Pour','Avec','Sans','Sous','Vers','Chez','Comme','Quand','Parce',
    'Cette','Tout','Tous','Toute','Rien','Bien','Plus','Moins','Soudain','Bonjour','Merci','Oui','Non','Paris','Tokyo','Lyon','Londres',
    'Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'
  ]);

  const NOVEL_SIZES = {
    '1:1': [1024, 1024],
    '2:3': [832, 1216],
    '3:2': [1216, 832],
    '3:4': [896, 1152],
    '4:3': [1152, 896],
    '4:5': [960, 1216],
    '5:4': [1216, 960],
    '9:16': [768, 1344],
    '16:9': [1344, 768],
  };

  const DIAG_KEY = 'opus_pro_v4_diag';
  let state = loadState();
  let activeTab = 'gen'; // 'gen' | 'gallery' | 'chars' | 'bg' | 'style' | 'proxy' | 'diag'
  let galleryFilter = 'all'; // 'all' | 'scene' | 'background'
  let galleryItemsCache = [];
  let galleryLoaded = false;
  const charRefCache = new Map(); // charKey -> { charKey, enabled, refType, strength, fidelity, defaultSectionId, sections: [...] }
  let uiStatus = null; // { kind: 'info'|'ok'|'err', text: string }
  let isBusy = false;
  let busyPhase = '';
  let busyStartedAt = 0;
  let busyTimerHandle = null;
  let lastBgPreview = null; // { id, botKey, name, dataUrl, prompt, summary, meta }
  let botSavedBgsCache = []; // saved backgrounds belonging strictly to current botKey
  let legacyOrphanBgsCache = []; // pre-4.8.3 untagged/global backgrounds available to claim
  let totalBgInDbCount = 0;
  let lastBgRestoreDiagSig = '';
  let isApplyingBgCss = false;
  let bgDomObserver = null;
  let promptHistory = loadPromptMap();
  let diagLogs = loadDiagLogs();
  let hooksRegistered = false;
  let novelQueue = Promise.resolve();
  const inFlightMesIds = new Set();
  const processedBgMesIds = new Set();
  const processedGreetingSkips = new Set();

  function loadDiagLogs() {
    try {
      const arr = JSON.parse(localStorage.getItem(DIAG_KEY) || '[]');
      return Array.isArray(arr) ? arr.slice(0, 40) : [];
    } catch (_) {
      return [];
    }
  }

  function addDiag(scope, level, message) {
    const safeMsg = String(message || '').replace(/pst-[A-Za-z0-9_-]+/g, 'pst-***').replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***').slice(0, 320);
    const entry = {
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      scope: String(scope || 'Système'),
      level: level === 'err' || level === 'ok' ? level : 'info',
      message: safeMsg,
    };
    diagLogs.unshift(entry);
    if (diagLogs.length > 40) diagLogs = diagLogs.slice(0, 40);
    try { localStorage.setItem(DIAG_KEY, JSON.stringify(diagLogs)); } catch (_) {}
    if (level === 'err') console.warn('[OpusPro]', scope, safeMsg);
  }

  function enqueueNovelTask(fn) {
    const next = novelQueue.then(() => fn(), () => fn());
    novelQueue = next.catch(() => {});
    return next;
  }

  // -------------------------------------------------------------------------
  // GALERIE PERSISTANTE INDEXEDDB (SAUVEGARDE PERMANENTE + VERSIONS / SWIPES)
  // -------------------------------------------------------------------------
  const GALLERY_DB_NAME = 'opus_pro_v4_gallery';
  const GALLERY_STORE = 'messages';
  const CHAR_REFS_STORE = 'char_refs';
  const BG_CHAT_ID = '__backgrounds__';
  let galleryDbPromise = null;
  let galleryStats = { messages: 0, images: 0 };

  function formatFrDateTime(ts) {
    try {
      const d = ts ? new Date(ts) : new Date();
      return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
        ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function extractTimestampFromMeta(meta, fallbackCreatedAt) {
    if (meta?.timestamp && Number.isFinite(Number(meta.timestamp))) return Number(meta.timestamp);
    if (typeof meta?.id === 'string') {
      const m = meta.id.match(/_(\\d{12,14})/);
      if (m) return Number(m[1]);
    }
    if (fallbackCreatedAt && !isNaN(Date.parse(fallbackCreatedAt))) return Date.parse(fallbackCreatedAt);
    return 0;
  }

  function slugKey(str) {
    return String(str || '').toLowerCase().trim()
      .normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'default';
  }

  function getCharRefKey(ch) {
    if (!ch) return 'unknown';
    if (ch.role === 'npc') return 'npc::' + String(ch.id || slugKey(ch.name));
    return String(ch.role || 'char') + '::' + slugKey(ch.name || ch.id);
  }

  function makeEmptyCharRefConfig(charKey, legacySheet) {
    const sections = [];
    if (legacySheet?.preciseRefDataUrl) {
      const imgId = 'refimg_legacy';
      sections.push({
        id: 'sec_legacy',
        name: 'Défaut',
        activeImageId: imgId,
        images: [{ id: imgId, dataUrl: legacySheet.preciseRefDataUrl, addedAt: formatFrDateTime(Date.now()) }],
      });
    }
    return {
      charKey,
      enabled: Boolean(legacySheet?.preciseRefEnabled),
      refType: legacySheet?.preciseRefType === 'character&style' ? 'character&style' : 'character',
      strength: Number.isFinite(Number(legacySheet?.preciseRefStrength)) ? Number(legacySheet.preciseRefStrength) : 0.85,
      fidelity: Number.isFinite(Number(legacySheet?.preciseRefFidelity)) ? Number(legacySheet.preciseRefFidelity) : 0.85,
      defaultSectionId: 'auto', // 'auto' | 'none' | section.id
      sections,
    };
  }

  function getCurrentBotContext() {
    const ctx = getCtx();
    const gIdVal = ctx?.groupId ?? globalThis.selected_group;
    if (gIdVal) {
      const gId = String(gIdVal);
      const groups = ctx?.groups || globalThis.groups;
      const grp = Array.isArray(groups) ? groups.find(g => String(g?.id) === gId) : null;
      return {
        isInChat: true,
        botKey: 'group::' + slugKey(gId),
        botName: String(grp?.name || ctx?.name2 || globalThis.name2 || 'Groupe').trim(),
        rawCharIdx: '',
      };
    }
    const rawCid = ctx?.characterId !== undefined ? ctx.characterId : globalThis.this_chid;
    const charsList = ctx?.characters || globalThis.characters;
    const charIndex = Number(rawCid);
    if (
      rawCid !== undefined &&
      rawCid !== null &&
      rawCid !== '' &&
      Number.isInteger(charIndex) &&
      charIndex >= 0 &&
      charsList?.[charIndex]
    ) {
      const card = charsList[charIndex];
      const botName = String(card.name || ctx?.name2 || globalThis.name2 || 'Bot').trim();
      return {
        isInChat: true,
        botKey: 'bot::' + slugKey(card.avatar || botName),
        botName,
        rawCharIdx: String(charIndex),
      };
    }
    return { isInChat: false, botKey: '', botName: '', rawCharIdx: '' };
  }

  function getCurrentChatId() {
    const ctx = getCtx();
    const raw = ctx?.getCurrentChatId?.() || ctx?.chatId;
    if (raw) return String(raw);
    const botCtx = getCurrentBotContext();
    if (botCtx.isInChat && botCtx.botKey) return 'chat_' + botCtx.botKey;
    return 'global';
  }

  function makeGalleryKey(chatId, mesId) {
    return String(chatId) + '::' + String(mesId);
  }

  function openGalleryDB() {
    if (galleryDbPromise) return galleryDbPromise;
    galleryDbPromise = new Promise((resolve) => {
      if (!globalThis.indexedDB) {
        addDiag('Galerie', 'err', 'IndexedDB indisponible sur ce navigateur.');
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(GALLERY_DB_NAME, 2);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(GALLERY_STORE)) {
            const store = db.createObjectStore(GALLERY_STORE, { keyPath: 'key' });
            store.createIndex('chatId', 'chatId', { unique: false });
          }
          if (!db.objectStoreNames.contains(CHAR_REFS_STORE)) {
            db.createObjectStore(CHAR_REFS_STORE, { keyPath: 'charKey' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          addDiag('Galerie', 'err', 'Impossible d’ouvrir IndexedDB.');
          resolve(null);
        };
      } catch (e) {
        addDiag('Galerie', 'err', e?.message || 'Erreur ouverture IndexedDB');
        resolve(null);
      }
    });
    return galleryDbPromise;
  }

  async function loadAllCharRefsToCache() {
    const db = await openGalleryDB();
    if (!db || !db.objectStoreNames.contains(CHAR_REFS_STORE)) return charRefCache;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(CHAR_REFS_STORE, 'readonly');
        const req = tx.objectStore(CHAR_REFS_STORE).getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          rows.forEach(r => {
            if (r && r.charKey) charRefCache.set(r.charKey, r);
          });
          resolve(charRefCache);
        };
        req.onerror = () => resolve(charRefCache);
      } catch (_) {
        resolve(charRefCache);
      }
    });
  }

  function getCharRefConfigSync(ch) {
    if (!ch) return makeEmptyCharRefConfig('unknown', null);
    const key = getCharRefKey(ch);
    const cached = charRefCache.get(key);
    if (cached) return cached;
    return makeEmptyCharRefConfig(key, ch);
  }

  async function loadCharRefConfig(ch) {
    const key = getCharRefKey(ch);
    const cached = charRefCache.get(key);
    if (cached) return structuredClone(cached);
    const db = await openGalleryDB();
    if (!db || !db.objectStoreNames.contains(CHAR_REFS_STORE)) {
      return makeEmptyCharRefConfig(key, ch);
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(CHAR_REFS_STORE, 'readonly');
        const req = tx.objectStore(CHAR_REFS_STORE).get(key);
        req.onsuccess = () => {
          const cfg = req.result || makeEmptyCharRefConfig(key, ch);
          charRefCache.set(key, cfg);
          resolve(structuredClone(cfg));
        };
        req.onerror = () => resolve(makeEmptyCharRefConfig(key, ch));
      } catch (_) {
        resolve(makeEmptyCharRefConfig(key, ch));
      }
    });
  }

  async function saveCharRefConfig(cfg) {
    if (!cfg || !cfg.charKey) return false;
    charRefCache.set(cfg.charKey, structuredClone(cfg));
    const db = await openGalleryDB();
    if (!db || !db.objectStoreNames.contains(CHAR_REFS_STORE)) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(CHAR_REFS_STORE, 'readwrite');
        tx.objectStore(CHAR_REFS_STORE).put(cfg);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => {
          addDiag('Références', 'err', 'Impossible de sauvegarder les références (stockage plein ?).');
          resolve(false);
        };
      } catch (e) {
        addDiag('Références', 'err', e?.message || 'Erreur sauvegarde références');
        resolve(false);
      }
    });
  }

  function countCharRefImages(cfg) {
    if (!cfg || !Array.isArray(cfg.sections)) return 0;
    return cfg.sections.reduce((acc, sec) => acc + (Array.isArray(sec.images) ? sec.images.length : 0), 0);
  }

  function getActiveRefImageForSection(sec) {
    if (!sec || !Array.isArray(sec.images) || sec.images.length === 0) return null;
    const found = sec.images.find(im => im.id === sec.activeImageId);
    return found || sec.images[0];
  }

  function findCharacterForm(sheet, requestedName) {
    const forms = Array.isArray(sheet?.forms) ? sheet.forms : [];
    const needle = String(requestedName || '').trim().toLowerCase();
    if (!needle || needle === 'base' || needle === 'default' || needle === 'normal' || needle === 'aucune' || needle === 'none' || needle === 'fiche de base') {
      return null;
    }
    return forms.find(f => String(f?.name || '').trim().toLowerCase() === needle) ||
      forms.find(f => {
        const fn = String(f?.name || '').trim().toLowerCase();
        return fn && (fn.includes(needle) || needle.includes(fn));
      }) || null;
  }

  function resolveSelectedRefForCharacter(sheet, castItem, activeForm = null) {
    if (!sheet) return null;
    if (state.settings.referenceMode === 'tags_only') return null;

    const cfg = getCharRefConfigSync(sheet);
    const sections = Array.isArray(cfg.sections) ? cfg.sections : [];
    const forms = Array.isArray(sheet.forms) ? sheet.forms : [];
    const formIdSet = new Set(forms.map(f => String(f?.id || '')).filter(Boolean));
    const formNameSet = new Set(forms.map(f => String(f?.name || '').trim().toLowerCase()).filter(Boolean));

    const findSectionForForm = (form) => {
      if (!form) return null;
      const fn = String(form.name || '').trim().toLowerCase();
      return sections.find(s => s && s.id === form.id) ||
        sections.find(s => s && fn && String(s.name || '').trim().toLowerCase() === fn) ||
        null;
    };

    // 1. If a specific Version/Transformation is active, strictly obey that version's image toggle
    if (activeForm) {
      if (!activeForm.useRefImage) return null;
      const sec = findSectionForForm(activeForm);
      const img = getActiveRefImageForSection(sec);
      if (!img || !img.dataUrl) return null;
      return {
        charName: sheet.name || '',
        sectionId: sec.id,
        sectionName: activeForm.name || sec.name || 'Version',
        refType: (sec.refType || cfg.refType) === 'character&style' ? 'character&style' : 'character',
        strength: Number.isFinite(Number(sec.strength)) ? Number(sec.strength) : (Number.isFinite(Number(cfg.strength)) ? Number(cfg.strength) : 0.85),
        fidelity: Number.isFinite(Number(sec.fidelity)) ? Number(sec.fidelity) : (Number.isFinite(Number(cfg.fidelity)) ? Number(cfg.fidelity) : 0.85),
        dataUrl: img.dataUrl,
      };
    }

    // 2. Otherwise base sheet: require base ref enabled and avoid leaking transformation-specific images onto base form
    if (!cfg.enabled) return null;
    const allUsable = sections
      .map(sec => ({ sec, img: getActiveRefImageForSection(sec) }))
      .filter(x => x.img && x.img.dataUrl);
    if (allUsable.length === 0) return null;

    const requestedName = String(castItem?.ref_section || '').trim().toLowerCase();
    if (requestedName === 'none' || requestedName === 'aucune' || requestedName === 'text') {
      return null;
    }

    let chosen = null;
    if (requestedName) {
      chosen = allUsable.find(x => String(x.sec.name || '').trim().toLowerCase() === requestedName) ||
        allUsable.find(x => {
          const sn = String(x.sec.name || '').trim().toLowerCase();
          return sn && (sn.includes(requestedName) || requestedName.includes(sn));
        }) || null;
    }

    const baseUsable = allUsable.filter(x => {
      const sn = String(x.sec.name || '').trim().toLowerCase();
      return !formIdSet.has(x.sec.id) && !formNameSet.has(sn);
    });

    if (!chosen && cfg.defaultSectionId && cfg.defaultSectionId !== 'auto') {
      if (cfg.defaultSectionId === 'none') return null;
      chosen = allUsable.find(x => x.sec.id === cfg.defaultSectionId) || null;
    }
    if (!chosen && !requestedName) {
      chosen = baseUsable.find(x => x.sec.id === 'sec_base' || x.sec.id === 'sec_legacy') || baseUsable[0] || null;
    }
    if (!chosen) return null;

    return {
      charName: sheet.name || '',
      sectionId: chosen.sec.id,
      sectionName: chosen.sec.name || 'Référence',
      refType: (chosen.sec.refType || cfg.refType) === 'character&style' ? 'character&style' : 'character',
      strength: Number.isFinite(Number(chosen.sec.strength)) ? Number(chosen.sec.strength) : (Number.isFinite(Number(cfg.strength)) ? Number(cfg.strength) : 0.85),
      fidelity: Number.isFinite(Number(chosen.sec.fidelity)) ? Number(chosen.sec.fidelity) : (Number.isFinite(Number(cfg.fidelity)) ? Number(cfg.fidelity) : 0.85),
      dataUrl: chosen.img.dataUrl,
    };
  }

  async function galleryGetRecord(chatId, mesId) {
    const db = await openGalleryDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).get(makeGalleryKey(chatId, mesId));
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function galleryPutRecord(rec) {
    const db = await openGalleryDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readwrite');
        tx.objectStore(GALLERY_STORE).put(rec);
        tx.oncomplete = () => {
          refreshGalleryStats().catch(() => {});
          resolve(true);
        };
        tx.onerror = () => {
          addDiag('Galerie', 'err', 'Échec sauvegarde image (stockage plein ?).');
          resolve(false);
        };
      } catch (e) {
        addDiag('Galerie', 'err', e?.message || 'Erreur sauvegarde galerie');
        resolve(false);
      }
    });
  }

  async function galleryDeleteRecord(chatId, mesId) {
    const db = await openGalleryDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readwrite');
        tx.objectStore(GALLERY_STORE).delete(makeGalleryKey(chatId, mesId));
        tx.oncomplete = () => {
          refreshGalleryStats().catch(() => {});
          resolve(true);
        };
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function galleryGetAllForChat(chatId) {
    const db = await openGalleryDB();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const store = tx.objectStore(GALLERY_STORE);
        const target = String(chatId);
        const req = store.indexNames.contains('chatId') ? store.index('chatId').getAll(target) : store.getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          resolve(rows.filter(r => r && r.chatId === target && Array.isArray(r.items) && r.items.length > 0));
        };
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function refreshGalleryStats() {
    const db = await openGalleryDB();
    if (!db) return galleryStats;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          let imgs = 0;
          rows.forEach(r => { if (Array.isArray(r.items)) imgs += r.items.length; });
          galleryStats = { messages: rows.length, images: imgs };
          resolve(galleryStats);
        };
        req.onerror = () => resolve(galleryStats);
      } catch (_) {
        resolve(galleryStats);
      }
    });
  }

  async function galleryClearAll() {
    const db = await openGalleryDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readwrite');
        tx.objectStore(GALLERY_STORE).clear();
        tx.oncomplete = () => {
          galleryStats = { messages: 0, images: 0 };
          resolve(true);
        };
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function galleryAddImage(chatId, mesId, dataUrl, meta) {
    const cid = String(chatId);
    const mid = String(mesId);
    const existing = await galleryGetRecord(cid, mid);
    const items = existing && Array.isArray(existing.items) ? [...existing.items] : [];
    items.push({
      id: meta.id,
      dataUrl,
      meta,
      createdAt: meta.createdAt || new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    });
    const rec = {
      key: makeGalleryKey(cid, mid),
      chatId: cid,
      mesId: mid,
      activeIndex: items.length - 1,
      items,
    };
    await galleryPutRecord(rec);
    return rec;
  }

  async function gallerySetActiveIndex(chatId, mesId, nextIndex) {
    const rec = await galleryGetRecord(chatId, mesId);
    if (!rec || !Array.isArray(rec.items) || rec.items.length === 0) return null;
    rec.activeIndex = Math.max(0, Math.min(rec.items.length - 1, nextIndex));
    await galleryPutRecord(rec);
    return rec;
  }

  async function galleryDeleteActiveVersion(chatId, mesId) {
    const rec = await galleryGetRecord(chatId, mesId);
    if (!rec || !Array.isArray(rec.items) || rec.items.length === 0) return null;
    const idx = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
    rec.items.splice(idx, 1);
    if (rec.items.length === 0) {
      await galleryDeleteRecord(chatId, mesId);
      return null;
    }
    rec.activeIndex = Math.max(0, Math.min(rec.items.length - 1, idx));
    await galleryPutRecord(rec);
    return rec;
  }

  async function galleryGetAllImages() {
    const db = await openGalleryDB();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          const flat = [];
          rows.forEach(rec => {
            if (!rec || !Array.isArray(rec.items)) return;
            rec.items.forEach((item, idx) => {
              if (!item || !item.dataUrl) return;
              const ts = extractTimestampFromMeta(item.meta, item.createdAt);
              flat.push({
                key: rec.key,
                chatId: rec.chatId,
                mesId: rec.mesId,
                itemId: item.id || item.meta?.id || String(idx),
                dataUrl: item.dataUrl,
                meta: item.meta || {},
                createdAt: item.meta?.dateLabel || item.createdAt || item.meta?.createdAt || '',
                timestamp: ts,
                versionIndex: idx,
                versionTotal: rec.items.length,
              });
            });
          });
          flat.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          galleryItemsCache = flat;
          galleryLoaded = true;
          resolve(flat);
        };
        req.onerror = () => resolve(galleryItemsCache);
      } catch (_) {
        resolve(galleryItemsCache);
      }
    });
  }

  async function galleryDeleteByItem(chatId, mesId, itemId) {
    const rec = await galleryGetRecord(chatId, mesId);
    if (!rec || !Array.isArray(rec.items)) return null;
    const nextItems = rec.items.filter((it, idx) => (it.id || it.meta?.id || String(idx)) !== String(itemId));
    if (String(chatId) === BG_CHAT_ID) {
      try {
        const cache = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}');
        if (cache && typeof cache === 'object') {
          if (cache.chats && typeof cache.chats === 'object') {
            Object.keys(cache.chats).forEach(ck => {
              if (cache.chats[ck]?.id === String(itemId)) delete cache.chats[ck];
            });
          }
          Object.keys(cache).forEach(ck => {
            if (ck !== 'chats' && cache[ck]?.id === String(itemId)) delete cache[ck];
          });
          localStorage.setItem(BG_CACHE_KEY, JSON.stringify(cache));
        }
      } catch (_) {}
      if (lastBgPreview?.id === String(itemId)) {
        lastBgPreview = null;
        lastAnalyzedBgKey = '';
        clearChatBackgroundCss();
      }
    }
    if (nextItems.length === 0) {
      await galleryDeleteRecord(chatId, mesId);
      const wrap = document.querySelector('#chat .op4-inline-wrap[data-op4-key="' + rec.key + '"]');
      if (wrap) wrap.remove();
      await galleryGetAllImages();
      if (String(chatId) === BG_CHAT_ID) {
        const botCtx = getCurrentBotContext();
        botSavedBgsCache = botCtx.isInChat ? await getBotSavedBackgrounds(botCtx.botKey) : [];
      }
      return null;
    }
    rec.items = nextItems;
    rec.activeIndex = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
    await galleryPutRecord(rec);
    const wrap = document.querySelector('#chat .op4-inline-wrap[data-op4-key="' + rec.key + '"]');
    if (wrap) renderInlineImageCardFromRecord(rec, wrap);
    await galleryGetAllImages();
    if (String(chatId) === BG_CHAT_ID) {
      const botCtx = getCurrentBotContext();
      botSavedBgsCache = botCtx.isInChat ? await getBotSavedBackgrounds(botCtx.botKey) : [];
    }
    return rec;
  }

  async function restoreImagesForVisibleChat() {
    const chatId = getCurrentChatId();
    const records = await galleryGetAllForChat(chatId);
    if (!records.length) return 0;

    let restored = 0;
    for (const rec of records) {
      const msgEl = document.querySelector('#chat .mes[mesid="' + rec.mesId + '"]');
      if (!msgEl) continue;
      const mesText = msgEl.querySelector('.mes_text');
      if (!mesText) continue;

      // Avoid duplicating if card is already mounted for this message
      const existingCard = mesText.querySelector('.op4-inline-wrap[data-op4-key="' + rec.key + '"]');
      if (existingCard) continue;

      // Remove/replace any broken [IMG:GEN] sun placeholder left after reload
      const broken = mesText.querySelector('img[data-iig-instruction], img[src="[IMG:GEN]"]');
      if (broken) {
        renderInlineImageCardFromRecord(rec, broken);
      } else {
        const holder = document.createElement('div');
        mesText.appendChild(holder);
        renderInlineImageCardFromRecord(rec, holder);
      }
      restored++;
    }
    if (restored > 0) addDiag('Galerie', 'ok', restored + ' image(s) restaurée(s) dans le chat.');
    return restored;
  }

  function startPanelBusy(phase) {
    isBusy = true;
    busyPhase = phase || 'En cours…';
    busyStartedAt = Date.now();
    clearInterval(busyTimerHandle);
    busyTimerHandle = setInterval(() => {
      const el = document.getElementById('op4_busy_timer');
      if (el) el.textContent = ((Date.now() - busyStartedAt) / 1000).toFixed(1) + 's';
      const ph = document.getElementById('op4_busy_phase');
      if (ph) ph.textContent = busyPhase;
    }, 100);
    renderPanel();
  }

  function setPanelBusyPhase(phase) {
    busyPhase = phase;
    const ph = document.getElementById('op4_busy_phase');
    if (ph) ph.textContent = phase;
  }

  function stopPanelBusy() {
    isBusy = false;
    busyPhase = '';
    clearInterval(busyTimerHandle);
    busyTimerHandle = null;
  }

  function createLoadingCard(initialPhase, subText) {
    const started = Date.now();
    const el = document.createElement('div');
    el.className = 'op4-inline-loading';
    el.innerHTML =
      '<div class="op4-loader-top">' +
      '<div class="op4-loader-label"><span class="op4-loader-dot"></span><span class="op4-loader-text">' + esc(initialPhase || 'Préparation…') + '</span></div>' +
      '<span class="op4-loader-timer">0.0s</span>' +
      '</div>' +
      '<div class="op4-loader-sub">' + esc(subText || 'Ton illustration arrive…') + '</div>';

    const textEl = el.querySelector('.op4-loader-text');
    const subEl = el.querySelector('.op4-loader-sub');
    const timerEl = el.querySelector('.op4-loader-timer');

    const iv = setInterval(() => {
      if (!el.isConnected) {
        clearInterval(iv);
        return;
      }
      if (timerEl) timerEl.textContent = ((Date.now() - started) / 1000).toFixed(1) + 's';
    }, 100);

    return {
      el,
      setPhase(phase, sub) {
        if (textEl) textEl.textContent = phase;
        if (sub !== undefined && subEl) subEl.textContent = sub;
      },
      stop() {
        clearInterval(iv);
      },
    };
  }

  function normalizeAvatarSrc(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^(https?:|data:|\\/)/i.test(s)) return s;
    if (/^User Avatars\\//i.test(s)) return '/' + s;
    return '/User Avatars/' + encodeURIComponent(s);
  }

  function isBotCharAvatarUrl(url) {
    return /\\/characters\\//i.test(String(url || ''));
  }

  function isUserAvatarUrl(url) {
    return /\\/User%20Avatars\\/|\\/User Avatars\\//i.test(String(url || ''));
  }

  function resolvePersonaAvatarUrl(ctx) {
    // 1. SillyTavern explicit persona avatar filename (most reliable — never points to a bot!)
    const candidates = [
      ctx?.powerUserSettings?.persona_selected,
      ctx?.user_avatar,
      globalThis.user_avatar,
    ];
    for (const c of candidates) {
      if (c && String(c).trim()) {
        const url = normalizeAvatarSrc(c);
        if (url && !isBotCharAvatarUrl(url) && !/ai4\\.png|default/i.test(url)) return url;
      }
    }
    // 2. Selected thumbnail strictly inside Persona Management panel (NEVER #avatar_load_preview which is the BOT!)
    const domSelected = document.querySelector('#user_avatar_block .avatar.selected img, .persona_management_current_avatar img');
    if (domSelected) {
      const src = domSelected.getAttribute('src') || domSelected.src || '';
      if (src && !isBotCharAvatarUrl(src) && !/ai4\\.png|default/i.test(src)) return src;
    }
    // 3. Last user message avatar in active chat (strictly non-bot URL)
    const userMsgImgs = document.querySelectorAll('#chat .mes[is_user="true"] .avatar img');
    for (let i = userMsgImgs.length - 1; i >= 0; i--) {
      const src = userMsgImgs[i].getAttribute('src') || userMsgImgs[i].src || '';
      if (src && !isBotCharAvatarUrl(src) && !/ai4\\.png/i.test(src)) return src;
    }
    return '';
  }

  function resolveBotAvatarUrl(ctx, card) {
    if (card?.avatar) {
      const url = '/characters/' + encodeURIComponent(card.avatar);
      if (!isUserAvatarUrl(url)) return url;
    }
    const botMsgImgs = document.querySelectorAll('#chat .mes[is_user="false"] .avatar img');
    for (let i = botMsgImgs.length - 1; i >= 0; i--) {
      const src = botMsgImgs[i].getAttribute('src') || botMsgImgs[i].src || '';
      if (src && !isUserAvatarUrl(src) && !/ai4\\.png/i.test(src)) return src;
    }
    return '';
  }

  function splitTags(text) {
    return String(text || '').split(',').map(t => t.trim()).filter(Boolean);
  }

  function dedupeTags(list) {
    const seen = new Set();
    return list.filter(item => {
      const k = String(item || '').toLowerCase().trim();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function spacedX(count) {
    if (count <= 1) return [0.5];
    if (count === 2) return [0.32, 0.68];
    if (count === 3) return [0.22, 0.5, 0.78];
    const step = 0.72 / (count - 1);
    return Array.from({ length: count }, (_, i) => Number((0.14 + step * i).toFixed(2)));
  }

  function getCtx() {
    try {
      return globalThis.SillyTavern?.getContext?.() || null;
    } catch (_) {
      return null;
    }
  }

  function loadPromptMap() {
    try {
      return JSON.parse(localStorage.getItem(PROMPT_STORE_KEY) || '{}') || {};
    } catch (_) {
      return {};
    }
  }

  function savePromptRecord(id, meta) {
    promptHistory[id] = meta;
    const keys = Object.keys(promptHistory);
    if (keys.length > 60) {
      keys.slice(0, keys.length - 60).forEach(k => delete promptHistory[k]);
    }
    try {
      localStorage.setItem(PROMPT_STORE_KEY, JSON.stringify(promptHistory));
    } catch (_) {}
  }

  function defaultState() {
    const s = DEFAULT_SEED.settings || {};
    return {
      enabled: true,
      autoIllustrate: false,
      novelToken: '',
      novelEndpoint: 'https://image.novelai.net',
      proxyProtocol: s.proxyProtocol || 'auto',
      proxyUrl: '',
      proxyKey: '',
      proxyModel: '',
      settings: {
        model: s.model || 'nai-diffusion-4-5-full',
        steps: s.steps ?? 28,
        promptGuidance: s.promptGuidance ?? 5,
        guidanceRescale: s.guidanceRescale ?? 0,
        ucPreset: s.ucPreset ?? 0,
        sampler: s.sampler || 'k_euler_ancestral',
        noiseSchedule: s.noiseSchedule || 'karras',
        defaultRatio: s.defaultRatio || '2:3',
        positivePrefix: s.positivePrefix || '0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text',
        negativePrompt: s.negativePrompt || 'worst quality, bad quality, very displeasing, lowres, bad anatomy, bad proportions, bad face, bad hands, deformed, extra digits, missing fingers, fused limbs, blurry, bad eyes, messy eyes, asymmetrical eyes, cross-eyed, poorly drawn eyes, blurry eyes',
        lockStyleIgnoreLlm: s.lockStyleIgnoreLlm !== false,
        stripMuddyPainterlyTags: s.stripMuddyPainterlyTags !== false,
        deduplicateLighting: s.deduplicateLighting !== false,
        referenceMode: s.referenceMode || 'tags_only',
        autoDetectNpc: s.autoDetectNpc !== false,
        autoBackgroundEnabled: s.autoBackgroundEnabled !== false,
        backgroundRatio: s.backgroundRatio || '16:9',
        backgroundKeepMainArtist: s.backgroundKeepMainArtist !== false,
        backgroundArtistPrefix: s.backgroundArtistPrefix || s.positivePrefix || '0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text',
        backgroundStyleSuffix: s.backgroundStyleSuffix || 'no humans, scenery, detailed background',
        backgroundNegativeExtra: s.backgroundNegativeExtra || '1girl, 1boy, people, character, silhouette, crowd, text, watermark',
        customPromptRules: s.customPromptRules || '',
      },
      characters: structuredClone(DEFAULT_SEED.characters || []),
      backgrounds: structuredClone(DEFAULT_SEED.backgrounds || []),
      savedProfiles: {},
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      const mergedSettings = { ...base.settings, ...(parsed.settings || {}) };
      if (
        base.settings.customPromptRules &&
        (!mergedSettings.customPromptRules || !String(mergedSettings.customPromptRules).includes('13. VERSIONS'))
      ) {
        mergedSettings.customPromptRules = base.settings.customPromptRules;
      }
      return {
        ...base,
        ...parsed,
        settings: mergedSettings,
        characters: Array.isArray(parsed.characters) ? parsed.characters : base.characters,
        backgrounds: Array.isArray(parsed.backgrounds) ? parsed.backgrounds : base.backgrounds,
        savedProfiles: (parsed.savedProfiles && typeof parsed.savedProfiles === 'object') ? parsed.savedProfiles : {},
      };
    } catch (_) {
      return base;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function setStatus(kind, text) {
    uiStatus = text ? { kind, text } : null;
    renderPanel();
  }

  // -------------------------------------------------------------------------
  // 1. AUTO-DETECTION DU BOT ET DE MON PERSONA ACTIFS DANS SILLYTAVERN
  // -------------------------------------------------------------------------
  function stripRawOutfitClauses(text) {
    return String(text || '')
      .replace(/(?:;\\s*)?\\b(?:outfit|clothing|clothes|attire|tenue|vêtements)\\s*:\\s*[^\\]\\n]+/gi, '')
      .replace(/\\s{2,}/g, ' ')
      .trim();
  }

  function extractShortVisualHint(rawText) {
    const text = stripRawOutfitClauses(String(rawText || '').replace(/\\s+/g, ' '));
    if (!text) return '';
    if (text.length <= 360) return text;
    const cut = text.slice(0, 360);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > 200 ? cut.slice(0, lastSpace) : cut).trim();
  }

  function getLiveSillyTavernSourceDesc(role) {
    const ctx = getCtx();
    if (!ctx) return '';
    if (role === 'user') {
      return String(
        ctx.powerUserSettings?.persona_description ||
        document.getElementById('persona_description')?.value ||
        ''
      ).trim();
    }
    if (role === 'bot') {
      const rawCid = ctx.characterId !== undefined ? ctx.characterId : globalThis.this_chid;
      const charsList = ctx.characters || globalThis.characters;
      const charIndex = Number(rawCid);
      const card = (
        rawCid !== undefined &&
        rawCid !== null &&
        rawCid !== '' &&
        Number.isInteger(charIndex) &&
        charIndex >= 0 &&
        charsList?.[charIndex]
      ) ? charsList[charIndex] : null;
      return [card?.description, card?.personality].filter(Boolean).join('\\n\\n').trim();
    }
    return '';
  }

  function getActiveCharactersForCurrentBot() {
    const curBot = getCurrentBotContext();
    return state.characters.filter(c => {
      if (c.role !== 'npc') return true;
      if (!c.botKey || !curBot.isInChat) return true;
      return c.botKey === curBot.botKey;
    });
  }

  function ensureSavedProfilesMap() {
    if (!state.savedProfiles || typeof state.savedProfiles !== 'object') {
      state.savedProfiles = {};
    }
    return state.savedProfiles;
  }

  function isPlaceholderProfileKey(key, ch) {
    if (!key) return true;
    if ((key === 'user::mon_persona' || key === 'user::user' || key === 'bot::bot_actif') && !ch?.userEdited) return true;
    return false;
  }

  function saveProfileSnapshot(profileKey, ch) {
    if (!ch || (ch.role !== 'user' && ch.role !== 'bot')) return;
    if (isPlaceholderProfileKey(profileKey, ch)) return;
    const map = ensureSavedProfilesMap();
    map[profileKey] = {
      profileKey,
      role: ch.role,
      name: ch.name || '',
      aliases: ch.aliases || ch.name || '',
      origin: ch.origin || 'oc',
      series: ch.series || '',
      canonicalTag: ch.canonicalTag || '',
      genderTag: ch.genderTag || (ch.role === 'user' ? '1girl' : '1boy'),
      appearanceTags: ch.appearanceTags || '',
      defaultHairstyle: ch.defaultHairstyle || '',
      outfitTags: ch.outfitTags || '',
      extraNegatives: ch.extraNegatives || '',
      hairColorGroup: ch.hairColorGroup || '',
      skinColorTag: ch.skinColorTag || '',
      customX: ch.customX ?? null,
      alwaysSend: ch.alwaysSend !== false,
      avatarUrl: ch.avatarUrl || '',
      sourceDesc: ch.sourceDesc || '',
      userEdited: Boolean(ch.userEdited),
      userEditedSourceDesc: Boolean(ch.userEditedSourceDesc),
      forms: Array.isArray(ch.forms) ? structuredClone(ch.forms) : [],
      preciseRefEnabled: Boolean(ch.preciseRefEnabled),
      preciseRefStrength: Number(ch.preciseRefStrength ?? 0.85),
      preciseRefFidelity: Number(ch.preciseRefFidelity ?? 0.85),
      preciseRefType: ch.preciseRefType === 'character&style' ? 'character&style' : 'character',
    };
  }

  function extractAvatarFileFromUrl(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    try {
      const u = new URL(s, 'http://localhost');
      const qp = u.searchParams.get('file');
      if (qp) return qp.trim();
      const m = u.pathname.match(/\\/User(?:%20|\\s)Avatars\\/(.+)$/i);
      if (m?.[1]) return decodeURIComponent(m[1]).trim();
    } catch (_) {
      const m = s.match(/\\/User(?:%20|\\s)Avatars\\/([^?#]+)/i);
      if (m?.[1]) return decodeURIComponent(m[1]).trim();
    }
    return '';
  }

  function getAvailablePersonas() {
    const ctx = getCtx();
    const list = [];
    const byKey = new Map();

    const upsert = (entry) => {
      const rawName = String(entry?.name || '').trim();
      const avatarFile = String(entry?.avatarFile || '').trim();
      if (!rawName && !avatarFile) return;
      const name = rawName || avatarFile.replace(/\\.[^.]+$/, '');
      const key = avatarFile ? ('file::' + avatarFile.toLowerCase()) : ('user::' + slugKey(name));
      const normNameKey = 'user::' + slugKey(name);

      // Merge by exact file key OR same normalized persona name
      let existing = byKey.get(key) || Array.from(byKey.values()).find(it => it.profileKey === normNameKey && (!it.avatarFile || !avatarFile || it.avatarFile === avatarFile));
      if (!existing) {
        existing = {
          key: avatarFile || normNameKey,
          profileKey: normNameKey,
          name,
          avatarFile,
          avatarUrl: entry.avatarUrl || (avatarFile ? normalizeAvatarSrc(avatarFile) : ''),
          description: String(entry.description || '').trim(),
          source: entry.source || 'st',
        };
        byKey.set(key, existing);
        list.push(existing);
      } else {
        if (!existing.avatarFile && avatarFile) {
          existing.avatarFile = avatarFile;
          existing.key = avatarFile;
        }
        if (!existing.avatarUrl && (entry.avatarUrl || avatarFile)) {
          existing.avatarUrl = entry.avatarUrl || normalizeAvatarSrc(avatarFile);
        }
        if (!existing.description && entry.description) {
          existing.description = String(entry.description).trim();
        }
      }
    };

    // 1. SillyTavern powerUserSettings.personas dictionary
    const stPersonas = ctx?.powerUserSettings?.personas;
    const stDescs = ctx?.powerUserSettings?.persona_descriptions || {};
    if (stPersonas && typeof stPersonas === 'object') {
      Object.keys(stPersonas).forEach(fileKey => {
        const displayName = String(stPersonas[fileKey] || '').trim();
        const descObj = stDescs[fileKey];
        const desc = typeof descObj === 'string' ? descObj : String(descObj?.description || '').trim();
        upsert({
          name: displayName || fileKey.replace(/\\.[^.]+$/, ''),
          avatarFile: fileKey,
          avatarUrl: normalizeAvatarSrc(fileKey),
          description: desc,
          source: 'st',
        });
      });
    }

    // 2. DOM Persona Management drawer items (fallback / additional)
    document.querySelectorAll('#user_avatar_block .avatar-container[data-avatar-id], #user_avatar_block .avatar[data-avatar-id]').forEach(el => {
      const avId = String(el.getAttribute('data-avatar-id') || '').trim();
      if (!avId) return;
      const nameEl = el.querySelector('.avatar_name, .ch_name');
      const imgEl = el.querySelector('img');
      const name = String(nameEl?.textContent || el.getAttribute('title') || imgEl?.getAttribute('alt') || avId.replace(/\\.[^.]+$/, '')).trim();
      const src = imgEl?.getAttribute('src') || '';
      upsert({
        name,
        avatarFile: avId,
        avatarUrl: src && !isBotCharAvatarUrl(src) ? src : normalizeAvatarSrc(avId),
        description: String(stDescs[avId]?.description || '').trim(),
        source: 'dom',
      });
    });

    // 3. Currently active SillyTavern Persona
    const activeName = String(ctx?.name1 || globalThis.name1 || '').trim();
    const activeFile = String(ctx?.powerUserSettings?.persona_selected || ctx?.user_avatar || globalThis.user_avatar || '').trim();
    const activeUrl = resolvePersonaAvatarUrl(ctx);
    const activeDesc = String(ctx?.powerUserSettings?.persona_description || document.getElementById('persona_description')?.value || '').trim();
    if (activeName && (activeName !== 'User' || activeFile || activeDesc || list.length === 0)) {
      upsert({
        name: activeName,
        avatarFile: activeFile || extractAvatarFileFromUrl(activeUrl),
        avatarUrl: activeUrl,
        description: activeDesc,
        source: 'active',
      });
    }

    // 4. Saved Opus Pro Persona profiles
    const profiles = ensureSavedProfilesMap();
    Object.keys(profiles).forEach(pk => {
      if (!pk.startsWith('user::')) return;
      const prof = profiles[pk];
      if (!prof || isPlaceholderProfileKey(pk, prof)) return;
      upsert({
        name: prof.name || pk.replace(/^user::/, ''),
        avatarFile: extractAvatarFileFromUrl(prof.avatarUrl),
        avatarUrl: isBotCharAvatarUrl(prof.avatarUrl) ? '' : (prof.avatarUrl || ''),
        description: prof.sourceDesc || '',
        source: 'saved',
      });
    });

    return list;
  }

  async function switchActivePersona(targetInput) {
    const ctx = getCtx();
    const personas = getAvailablePersonas();
    let target = null;
    if (targetInput && typeof targetInput === 'object') {
      target = personas.find(p =>
        (targetInput.avatarFile && p.avatarFile === targetInput.avatarFile) ||
        (targetInput.key && p.key === targetInput.key) ||
        (targetInput.name && slugKey(p.name) === slugKey(targetInput.name))
      ) || targetInput;
    } else {
      const needle = String(targetInput || '').trim();
      target = personas.find(p =>
        p.key === needle ||
        p.avatarFile === needle ||
        p.profileKey === needle ||
        slugKey(p.name) === slugKey(needle)
      ) || null;
    }
    if (!target || !target.name) return { ok: false, reason: 'Persona introuvable' };

    try {
      if (ctx) {
        ctx.name1 = target.name;
        if (ctx.powerUserSettings) {
          if (target.avatarFile) ctx.powerUserSettings.persona_selected = target.avatarFile;
          if (target.description !== undefined) ctx.powerUserSettings.persona_description = target.description;
        }
        if (target.avatarFile) ctx.user_avatar = target.avatarFile;
      }
      if ('name1' in globalThis) globalThis.name1 = target.name;
      if (target.avatarFile && 'user_avatar' in globalThis) globalThis.user_avatar = target.avatarFile;
      const descEl = document.getElementById('persona_description');
      if (descEl && target.description !== undefined) descEl.value = target.description;

      if (target.avatarFile && typeof globalThis.setUserAvatar === 'function') {
        await globalThis.setUserAvatar(target.avatarFile);
      } else if (typeof ctx?.executeSlashCommandsWithOptions === 'function') {
        await ctx.executeSlashCommandsWithOptions('/persona ' + target.name);
      } else if (target.avatarFile) {
        const domTile = Array.from(document.querySelectorAll('#user_avatar_block [data-avatar-id]'))
          .find(el => el.getAttribute('data-avatar-id') === target.avatarFile);
        domTile?.click?.();
      }
    } catch (e) {
      addDiag('Persona', 'info', 'Basculé localement vers ' + target.name + ' (' + (e?.message || 'ST API indisponible') + ').');
    }

    syncBotAndPersona(false, target);
    addDiag('Persona', 'ok', 'Persona actif changé pour : ' + target.name);
    setStatus('ok', 'Persona actif : ' + target.name);
    return { ok: true, persona: target };
  }

  function syncBotAndPersona(forceOverwriteDesc = false, overridePersona = null) {
    const ctx = getCtx();
    if (!ctx) return { changed: false, botName: '', personaName: '' };

    let changed = false;
    const profiles = ensureSavedProfilesMap();

    // Detect active User Persona
    const personaName = String(overridePersona?.name || ctx.name1 || 'User').trim();
    const personaDesc = String(
      (overridePersona && overridePersona.description !== undefined ? overridePersona.description : '') ||
      ctx.powerUserSettings?.persona_description ||
      document.getElementById('persona_description')?.value ||
      ''
    ).trim();
    const personaAvatarUrl =
      overridePersona?.avatarUrl ||
      (overridePersona?.avatarFile ? normalizeAvatarSrc(overridePersona.avatarFile) : '') ||
      resolvePersonaAvatarUrl(ctx);
    const nextUserKey = 'user::' + slugKey(personaName || 'user');
    const isRealUserName = Boolean(personaName && (personaName !== 'User' || personaAvatarUrl || personaDesc));

    let userChar = state.characters.find(c => c.role === 'user');
    if (!userChar) {
      const savedUser = profiles[nextUserKey];
      userChar = savedUser ? {
        ...structuredClone(savedUser),
        id: 'user-auto',
        role: 'user',
        profileKey: nextUserKey,
        name: personaName,
        avatarUrl: personaAvatarUrl || savedUser.avatarUrl || '',
        sourceDesc: savedUser.sourceDesc || personaDesc,
      } : {
        id: 'user-auto',
        role: 'user',
        profileKey: nextUserKey,
        name: personaName,
        aliases: personaName,
        origin: 'oc',
        series: '',
        canonicalTag: '',
        genderTag: '1girl',
        appearanceTags: extractShortVisualHint(personaDesc),
        defaultHairstyle: '',
        outfitTags: '',
        extraNegatives: '',
        hairColorGroup: '',
        skinColorTag: '',
        customX: null,
        preciseRefEnabled: false,
        preciseRefStrength: 0.85,
        preciseRefFidelity: 0.85,
        preciseRefDataUrl: '',
        alwaysSend: true,
        avatarUrl: personaAvatarUrl,
        sourceDesc: personaDesc,
        forms: [],
      };
      state.characters.unshift(userChar);
      saveProfileSnapshot(nextUserKey, userChar);
      changed = true;
    } else {
      const oldUserKey = userChar.profileKey || ('user::' + slugKey(userChar.name || 'user'));
      const samePersonaName = userChar.name.toLowerCase().trim() === personaName.toLowerCase().trim();
      const switchedPersona = Boolean(
        isRealUserName &&
        ((userChar.profileKey && userChar.profileKey !== nextUserKey) || !samePersonaName)
      );

      if (switchedPersona) {
        saveProfileSnapshot(oldUserKey, userChar);
        const savedTarget = profiles[nextUserKey];
        if (savedTarget) {
          Object.assign(userChar, structuredClone(savedTarget), {
            id: userChar.id || 'user-auto',
            role: 'user',
            profileKey: nextUserKey,
            name: personaName,
            avatarUrl: personaAvatarUrl || savedTarget.avatarUrl || '',
          });
          if (!userChar.sourceDesc && personaDesc) {
            userChar.sourceDesc = personaDesc;
            if (!userChar.appearanceTags) userChar.appearanceTags = extractShortVisualHint(personaDesc);
          }
        } else {
          Object.assign(userChar, {
            id: userChar.id || 'user-auto',
            role: 'user',
            profileKey: nextUserKey,
            name: personaName,
            aliases: personaName,
            origin: 'oc',
            series: '',
            canonicalTag: '',
            genderTag: '1girl',
            appearanceTags: extractShortVisualHint(personaDesc),
            defaultHairstyle: '',
            outfitTags: '',
            extraNegatives: '',
            hairColorGroup: '',
            skinColorTag: '',
            customX: null,
            preciseRefEnabled: false,
            preciseRefStrength: 0.85,
            preciseRefFidelity: 0.85,
            preciseRefType: 'character',
            preciseRefDataUrl: '',
            alwaysSend: true,
            avatarUrl: personaAvatarUrl,
            sourceDesc: personaDesc,
            userEdited: false,
            userEditedSourceDesc: false,
            forms: [],
          });
        }
        saveProfileSnapshot(nextUserKey, userChar);
        changed = true;
      } else {
        if (!userChar.profileKey && isRealUserName) {
          userChar.profileKey = nextUserKey;
          changed = true;
        }
        if (isBotCharAvatarUrl(userChar.avatarUrl)) {
          userChar.avatarUrl = personaAvatarUrl || '';
          changed = true;
        } else if (personaAvatarUrl && userChar.avatarUrl !== personaAvatarUrl) {
          userChar.avatarUrl = personaAvatarUrl;
          changed = true;
        }
        if (personaDesc && (forceOverwriteDesc || (!userChar.sourceDesc && !userChar.userEditedSourceDesc))) {
          userChar.sourceDesc = personaDesc;
          if (forceOverwriteDesc || !userChar.appearanceTags) {
            userChar.appearanceTags = extractShortVisualHint(personaDesc);
          }
          changed = true;
        }
        if (changed) saveProfileSnapshot(userChar.profileKey || nextUserKey, userChar);
      }
    }

    // Detect active Bot Character (strict check avoids Number('') === 0 bug!)
    const curBotCtx = getCurrentBotContext();
    const rawCid = ctx.characterId !== undefined ? ctx.characterId : globalThis.this_chid;
    const charsList = ctx.characters || globalThis.characters;
    const charIndex = Number(rawCid);
    const hasValidCid =
      rawCid !== undefined &&
      rawCid !== null &&
      rawCid !== '' &&
      Number.isInteger(charIndex) &&
      charIndex >= 0 &&
      Boolean(charsList?.[charIndex]);
    const card = hasValidCid ? charsList[charIndex] : null;
    const botName = curBotCtx.isInChat
      ? String(card?.name || curBotCtx.botName || ctx.name2 || '').trim()
      : '';
    const botDesc = card ? [card?.description, card?.personality].filter(Boolean).join('\\n\\n').trim() : '';
    const botAvatarUrl = card ? resolveBotAvatarUrl(ctx, card) : '';

    if (botName) {
      const nextBotKey = curBotCtx.botKey || ('bot::' + slugKey(botName));
      const legacyBotKey = 'bot::' + slugKey(botName);
      let botChar = state.characters.find(c => c.role === 'bot');
      if (!botChar) {
        const savedBot = profiles[nextBotKey] || profiles[legacyBotKey];
        botChar = savedBot ? {
          ...structuredClone(savedBot),
          id: 'bot-auto',
          role: 'bot',
          profileKey: nextBotKey,
          name: botName,
          avatarUrl: botAvatarUrl || savedBot.avatarUrl || '',
          sourceDesc: savedBot.sourceDesc || botDesc,
        } : {
          id: 'bot-auto',
          role: 'bot',
          profileKey: nextBotKey,
          name: botName,
          aliases: botName,
          origin: 'oc',
          series: '',
          canonicalTag: '',
          genderTag: '1boy',
          appearanceTags: extractShortVisualHint(botDesc),
          defaultHairstyle: '',
          outfitTags: '',
          extraNegatives: '',
          hairColorGroup: '',
          skinColorTag: '',
          customX: null,
          preciseRefEnabled: false,
          preciseRefStrength: 0.85,
          preciseRefFidelity: 0.85,
          preciseRefDataUrl: '',
          alwaysSend: true,
          avatarUrl: botAvatarUrl,
          sourceDesc: botDesc,
          forms: [],
        };
        const userIdx = state.characters.findIndex(c => c.role === 'user');
        state.characters.splice(userIdx >= 0 ? userIdx + 1 : 0, 0, botChar);
        saveProfileSnapshot(nextBotKey, botChar);
        changed = true;
      } else {
        const oldBotKey = botChar.profileKey || ('bot::' + slugKey(botChar.name || 'bot'));
        const sameBotName = botChar.name.toLowerCase().trim() === botName.toLowerCase().trim();
        const switchedBot = Boolean((botChar.profileKey && botChar.profileKey !== nextBotKey) || !sameBotName);
        if (switchedBot) {
          saveProfileSnapshot(oldBotKey, botChar);
          const savedTarget = profiles[nextBotKey] || profiles[legacyBotKey];
          if (savedTarget) {
            Object.assign(botChar, structuredClone(savedTarget), {
              id: botChar.id || 'bot-auto',
              role: 'bot',
              profileKey: nextBotKey,
              name: botName,
              avatarUrl: botAvatarUrl || savedTarget.avatarUrl || '',
            });
            if (!botChar.sourceDesc && botDesc) {
              botChar.sourceDesc = botDesc;
              if (!botChar.appearanceTags) botChar.appearanceTags = extractShortVisualHint(botDesc);
            }
          } else {
            Object.assign(botChar, {
              id: botChar.id || 'bot-auto',
              role: 'bot',
              profileKey: nextBotKey,
              name: botName,
              aliases: botName,
              origin: 'oc',
              series: '',
              canonicalTag: '',
              genderTag: '1boy',
              appearanceTags: extractShortVisualHint(botDesc),
              defaultHairstyle: '',
              outfitTags: '',
              extraNegatives: '',
              hairColorGroup: '',
              skinColorTag: '',
              customX: null,
              preciseRefEnabled: false,
              preciseRefStrength: 0.85,
              preciseRefFidelity: 0.85,
              preciseRefType: 'character',
              preciseRefDataUrl: '',
              alwaysSend: true,
              avatarUrl: botAvatarUrl,
              sourceDesc: botDesc,
              userEdited: false,
              userEditedSourceDesc: false,
              forms: [],
            });
          }
          saveProfileSnapshot(nextBotKey, botChar);
          changed = true;
        } else {
          if (!botChar.profileKey) {
            botChar.profileKey = nextBotKey;
            changed = true;
          }
          if (isUserAvatarUrl(botChar.avatarUrl)) {
            botChar.avatarUrl = botAvatarUrl || '';
            changed = true;
          } else if (botAvatarUrl && botChar.avatarUrl !== botAvatarUrl) {
            botChar.avatarUrl = botAvatarUrl;
            changed = true;
          }
          if (botDesc && (forceOverwriteDesc || (!botChar.sourceDesc && !botChar.userEditedSourceDesc))) {
            botChar.sourceDesc = botDesc;
            if (forceOverwriteDesc || !botChar.appearanceTags) {
              botChar.appearanceTags = extractShortVisualHint(botDesc);
            }
            changed = true;
          }
          if (changed) saveProfileSnapshot(nextBotKey, botChar);
        }
      }
    }

    if (changed) saveState();
    return { changed, botName, personaName };
  }

  // -------------------------------------------------------------------------
  // 2. CONSTRUCTION DU PAYLOAD NOVELAI V4.5 / V5 (CHARACTER CAPTIONS + COORDS)
  // -------------------------------------------------------------------------
  function findCharacterByName(name) {
    const needle = String(name || '').toLowerCase().trim();
    if (!needle) return null;
    const pool = getActiveCharactersForCurrentBot();
    return pool.find(c => {
      if (c.name.toLowerCase().trim() === needle) return true;
      return splitTags(c.aliases).some(a => a.toLowerCase() === needle);
    }) || null;
  }

  function computeCastOutfitState(castItem, activeForm = null) {
    const combinedDynamic = [
      castItem?.outfit || '',
      castItem?.pose || '',
      castItem?.expression || '',
      castItem?.tags || '',
    ].filter(Boolean).join(', ');

    const isFeralForm = Boolean(
      activeForm &&
      activeForm.replaceBase !== false &&
      /\\b(cat|black cat|fox|wolf|dog|animal|feral|quadruped)\\b/i.test(activeForm.positiveTags || '')
    );

    const isFullyNude = !isFeralForm && (
      Boolean(castItem?.undressed && /\\b(completely nude|naked|full nudity)\\b/i.test(combinedDynamic)) ||
      /\\b(completely nude|naked)\\b/i.test(combinedDynamic) ||
      Boolean(castItem?.undressed && !String(castItem?.outfit || '').trim())
    );

    const hasAlternateGarmentHint = /\\b(shirtless|topless|bath towel|towel only|wrapped in towel|towel|underwear|boxers|briefs|panties|pajamas|pyjamas|sleepwear|nightgown|bathrobe|robe|swimsuit|bikini|lingerie|apron|nude|naked|undressed|unbuttoned|open shirt|no shirt|bare chest|tank top|t-shirt|hoodie|sweater|oversized shirt|cardigan|shorts|jeans|pants|skirt|dress|uniform|suit|blazer|trench coat|coat|jacket|kimono|yukata|maid|nurse|wearing)\\b/i.test(combinedDynamic);

    const outfitChanged = Boolean(
      isFullyNude ||
      castItem?.undressed ||
      castItem?.outfit_changed ||
      String(castItem?.outfit || '').trim() ||
      hasAlternateGarmentHint
    );
    const hairChanged = Boolean(
      castItem?.hair_changed ||
      String(castItem?.hair || '').trim()
    );
    return { isFullyNude, outfitChanged, hairChanged, isFeralForm };
  }

  function buildCharPositive(sheet, castItem, activeForm = null) {
    const parts = [];
    const { isFullyNude, outfitChanged, hairChanged } = computeCastOutfitState(castItem, activeForm);
    const replaceBase = activeForm ? (activeForm.replaceBase !== false) : false;

    if (activeForm && replaceBase) {
      // Version replaces base sheet completely (e.g. Cat form instead of 1boy/canonical demon)
      if (activeForm.positiveTags) {
        const cleanFormPos = outfitChanged ? stripRawOutfitClauses(activeForm.positiveTags) : activeForm.positiveTags;
        parts.push(...splitTags(cleanFormPos));
      }
      if (hairChanged) {
        if (castItem?.hair) parts.push(...splitTags(castItem.hair));
      } else if (activeForm.hairstyle) {
        parts.push(...splitTags(activeForm.hairstyle));
      }
      if (isFullyNude) {
        parts.push('completely nude', 'naked');
      } else if (outfitChanged) {
        if (castItem?.outfit) parts.push(...splitTags(castItem.outfit));
      } else if (activeForm.outfitTags) {
        parts.push(...splitTags(activeForm.outfitTags));
      }
    } else if (sheet) {
      if (sheet.origin === 'known_anime_game' && sheet.canonicalTag) {
        parts.push(...splitTags(sheet.canonicalTag));
      }
      const cleanAppearance = outfitChanged ? stripRawOutfitClauses(sheet.appearanceTags) : sheet.appearanceTags;
      parts.push(...splitTags(cleanAppearance));
      if (activeForm && activeForm.positiveTags) {
        const cleanFormPos = outfitChanged ? stripRawOutfitClauses(activeForm.positiveTags) : activeForm.positiveTags;
        parts.push(...splitTags(cleanFormPos));
      }
      const formOrBaseHair = activeForm?.hairstyle || sheet.defaultHairstyle;
      const formOrBaseOutfit = activeForm?.outfitTags || sheet.outfitTags;
      // Hairstyle: strictly use dynamic hair if changed or specified
      if (hairChanged) {
        if (castItem?.hair) parts.push(...splitTags(castItem.hair));
      } else if (formOrBaseHair) {
        parts.push(...splitTags(formOrBaseHair));
      }
      // Outfit: NEVER force default outfit when message specifies a different outfit or undressing
      if (isFullyNude) {
        parts.push('completely nude', 'naked');
      } else if (outfitChanged) {
        if (castItem?.outfit) parts.push(...splitTags(castItem.outfit));
      } else if (formOrBaseOutfit) {
        parts.push(...splitTags(formOrBaseOutfit));
      }
    } else {
      if (castItem?.hair) parts.push(...splitTags(castItem.hair));
      if (isFullyNude) parts.push('completely nude', 'naked');
      else if (castItem?.outfit) parts.push(...splitTags(castItem.outfit));
    }

    if (castItem?.pose) parts.push(...splitTags(castItem.pose));
    if (castItem?.expression) parts.push(...splitTags(castItem.expression));
    if (castItem?.tags) parts.push(...splitTags(castItem.tags));
    return dedupeTags(parts).join(', ');
  }

  function buildCharNegative(sheet, castItem, otherSheets, isClose, posText, activeForm = null) {
    const posLower = String(posText || '').toLowerCase();
    const { isFullyNude, outfitChanged } = computeCastOutfitState(castItem, activeForm);
    const baseNegs = activeForm
      ? (activeForm.replaceBase !== false
          ? splitTags(activeForm.negativeTags || '')
          : [...splitTags(sheet?.extraNegatives || ''), ...splitTags(activeForm.negativeTags || '')])
      : splitTags(sheet?.extraNegatives || '');

    let negs = [
      ...baseNegs,
      ...splitTags(castItem?.undesired || ''),
    ].filter(t => !GLOBAL_NEG.has(t.toLowerCase()));

    // Suppress unused default garments when chat changed outfit or undressed (crucial for canonical tags!)
    if (outfitChanged) {
      const overriddenOutfit = activeForm
        ? (activeForm.replaceBase !== false ? activeForm.outfitTags : (activeForm.outfitTags || sheet?.outfitTags))
        : sheet?.outfitTags;
      const newOutfitLower = String(castItem?.outfit || '').toLowerCase();
      const GARMENT_NOUN_RE = /\\b(shirt|t-shirt|tee|pants|trousers|jeans|shorts|hoodie|sweater|cardigan|jacket|coat|blazer|dress|skirt|suit|vest|tie|bow tie|bowtie|suspenders|hat|cap|top hat|gloves|boots|shoes|uniform|kimono|yukata|apron|robe|bathrobe|pajamas|pyjamas|bikini|swimsuit|lingerie|underwear|boxers|towel)\\b/i;

      splitTags(overriddenOutfit || '').forEach(oldTag => {
        const oldLower = oldTag.toLowerCase().trim();
        if (!oldLower || posLower.includes(oldLower)) return;
        if (!isFullyNude) {
          const m = oldLower.match(GARMENT_NOUN_RE);
          if (m && new RegExp('\\\\b' + m[1].replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&') + '\\\\b', 'i').test(newOutfitLower)) {
            return;
          }
        }
        negs.push(oldTag);
      });
    }

    if (/\\b(completely nude|naked)\\b/i.test(posLower)) {
      negs.push('clothed', 'shirt', 't-shirt', 'pants', 'underwear');
    }

    if (isClose) {
      const partnerColors = new Set();
      otherSheets.forEach(o => {
        if (!o) return;
        if (o.hairColorGroup) partnerColors.add(o.hairColorGroup.toLowerCase().trim());
        if (o.skinColorTag) partnerColors.add(o.skinColorTag.toLowerCase().trim());
      });
      negs = negs.filter(t => !partnerColors.has(t.toLowerCase()));
    }

    negs = negs.filter(t => !posLower.includes(t.toLowerCase()));
    return dedupeTags(negs).join(', ');
  }

  function buildNovelPayload(instruction) {
    const s = state.settings;
    const rawPrompt = String(instruction?.prompt || '').trim();
    const isPov = Boolean(instruction?.pov || /\\bpov\\b|first-person view/i.test(rawPrompt));
    const isNsfw = Boolean(instruction?.nsfw || /\\b(nsfw|sex|penetration|missionary|cowgirl position|doggy style|completely nude)\\b/i.test(rawPrompt));
    const isClose = Boolean(instruction?.close_contact || instruction?.closeContact || /embrace|hugging|kissing|cuddling|straddling/i.test(rawPrompt));

    const prefixTags = splitTags(s.positivePrefix);
    const cleanedPrompt = s.stripMuddyPainterlyTags !== false
      ? rawPrompt.replace(MUDDY_RE, '')
      : rawPrompt;
    const llmStyle = s.lockStyleIgnoreLlm ? [] : splitTags(instruction?.style || '');
    let baseTags = dedupeTags([...prefixTags, ...llmStyle, ...splitTags(cleanedPrompt)]);

    if (s.deduplicateLighting !== false) {
      const lightSeen = new Set();
      baseTags = baseTags.filter(tag => {
        if (!/lighting|light\\b/i.test(tag)) return true;
        const sig = tag.toLowerCase().split(/\\s+/).sort().join(' ');
        if (lightSeen.has(sig)) return false;
        lightSeen.add(sig);
        return true;
      });
    }

    // Match characters in scene
    const castList = Array.isArray(instruction?.cast) ? instruction.cast : [];
    const matched = [];
    if (castList.length > 0) {
      for (const item of castList) {
        const sheet = findCharacterByName(item.name);
        if (isPov && sheet?.role === 'user') continue;
        matched.push({ item, sheet });
      }
    } else {
      const lower = rawPrompt.toLowerCase();
      for (const sheet of state.characters) {
        if (isPov && sheet.role === 'user') continue;
        const names = [sheet.name, ...splitTags(sheet.aliases)].map(n => n.toLowerCase()).filter(Boolean);
        const mentioned = names.some(n => new RegExp('\\\\b' + n.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&') + '\\\\b', 'i').test(lower));
        if (sheet.alwaysSend || mentioned) {
          matched.push({ item: { name: sheet.name, tags: '', hair: '', undesired: '' }, sheet });
        }
      }
    }

    const xs = spacedX(matched.length);
    const charEntries = matched.map(({ item, sheet }, idx) => {
      const requestedFormName = item.form || item.version || item.ref_section || '';
      const activeForm = findCharacterForm(sheet, requestedFormName);
      const pos = buildCharPositive(sheet, item, activeForm);
      const x = Number.isFinite(Number(item.x))
        ? Number(item.x)
        : Number.isFinite(Number(sheet?.customX)) && sheet?.customX !== null && sheet?.customX !== ''
        ? Number(sheet.customX)
        : (xs[idx] ?? 0.5);
      const y = Number.isFinite(Number(item.y)) ? Number(item.y) : 0.5;
      return {
        name: sheet?.name || item.name || ('Perso ' + (idx + 1)),
        sheet,
        item,
        activeForm,
        pos,
        x: Math.min(1, Math.max(0, x)),
        y: Math.min(1, Math.max(0, y)),
      };
    }).filter(e => e.pos);

    charEntries.forEach((entry, idx) => {
      const others = charEntries.filter((_, oIdx) => oIdx !== idx).map(e => e.sheet);
      entry.neg = buildCharNegative(entry.sheet, entry.item, others, isClose, entry.pos, entry.activeForm);
    });

    let negTags = splitTags(s.negativePrompt);
    if (!isPov && charEntries.length >= 2 && !negTags.some(t => /looking at viewer/i.test(t))) {
      negTags.push('looking at viewer');
    }
    if (isNsfw) {
      negTags = negTags.filter(t => !NSFW_DROP_NEG.has(t.toLowerCase()));
      if (!negTags.some(t => /censored bar/i.test(t))) negTags.push('censored bar', 'mosaic censoring');
    }

    const baseCaption = baseTags.join(', ');
    const mainNegative = dedupeTags(negTags).join(', ');
    const ratio = NOVEL_SIZES[instruction?.aspect_ratio] ? instruction.aspect_ratio : (s.defaultRatio || '2:3');
    const [width, height] = NOVEL_SIZES[ratio] || [832, 1216];
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const useCoords = charEntries.length > 1;
    const v5 = String(s.model || '').startsWith('nai-diffusion-5');

    const charCaptions = charEntries.map(e => ({ char_caption: e.pos, centers: [{ x: e.x, y: e.y }] }));
    const charNegCaptions = charEntries.map(e => ({ char_caption: e.neg, centers: [{ x: e.x, y: e.y }] }));

    const request = {
      action: 'generate',
      input: baseCaption,
      model: s.model || 'nai-diffusion-4-5-full',
      parameters: {
        params_version: 3,
        width,
        height,
        n_samples: 1,
        steps: Math.max(1, Math.min(50, Math.round(Number(s.steps) || 28))),
        scale: Math.max(0, Math.min(10, Number(s.promptGuidance) ?? 5)),
        cfg_rescale: Math.max(0, Math.min(1, Number(s.guidanceRescale) ?? 0)),
        ucPreset: Math.max(0, Math.min(3, Math.round(Number(s.ucPreset) ?? 0))),
        qualityToggle: false,
        seed,
        sampler: s.sampler || 'k_euler_ancestral',
        noise_schedule: s.noiseSchedule || 'karras',
        negative_prompt: mainNegative,
        use_coords: useCoords,
        v4_prompt: {
          caption: { base_caption: baseCaption, char_captions: charCaptions },
          use_coords: useCoords,
          use_order: true,
        },
        v4_negative_prompt: {
          caption: { base_caption: mainNegative, char_captions: charNegCaptions },
        },
      },
    };

    const nowTs = Date.now();
    const preciseChars = [];
    const charRefUsedByIdx = [];
    if (s.referenceMode === 'multi_precise') {
      charEntries.forEach((e, idx) => {
        if (preciseChars.length >= 4) return;
        const selectedRef = resolveSelectedRefForCharacter(e.sheet, e.item, e.activeForm);
        if (selectedRef) {
          preciseChars.push(selectedRef);
          charRefUsedByIdx[idx] = selectedRef.sectionName;
        }
      });
    }

    const meta = {
      id: 'img_' + nowTs + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'scene',
      timestamp: nowTs,
      dateLabel: formatFrDateTime(nowTs),
      createdAt: new Date(nowTs).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      model: request.model,
      ratio,
      width,
      height,
      steps: request.parameters.steps,
      scale: request.parameters.scale,
      cfgRescale: request.parameters.cfg_rescale,
      ucPreset: request.parameters.ucPreset,
      sampler: request.parameters.sampler,
      noiseSchedule: request.parameters.noise_schedule,
      seed,
      mainPrompt: baseCaption,
      mainNegative,
      characters: charEntries.map((e, idx) => ({
        name: e.name,
        x: e.x,
        y: e.y,
        positive: e.pos,
        negative: e.neg,
        formUsed: e.activeForm?.name || '',
        refSectionUsed: charRefUsedByIdx[idx] || '',
      })),
      instruction,
    };

    return { request, meta, preciseChars, v5 };
  }

  // NovelAI Precise Reference official preprocessing:
  // Fit & black-pad reference image to 1024x1536 (portrait), 1536x1024 (landscape) or 1472x1472 (square)
  async function preparePreciseRefPngDataUrl(dataUrl) {
    return new Promise((resolve) => {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const natW = img.naturalWidth || img.width || 1024;
          const natH = img.naturalHeight || img.height || 1024;
          const ar = natW / natH;
          let targetW = 1472;
          let targetH = 1472;
          if (ar < 0.85) {
            targetW = 1024;
            targetH = 1536;
          } else if (ar > 1.18) {
            targetW = 1536;
            targetH = 1024;
          }
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx2d = canvas.getContext('2d');
          ctx2d.fillStyle = '#000000';
          ctx2d.fillRect(0, 0, targetW, targetH);
          const scale = Math.min(targetW / natW, targetH / natH);
          const drawW = Math.round(natW * scale);
          const drawH = Math.round(natH * scale);
          const dx = Math.round((targetW - drawW) / 2);
          const dy = Math.round((targetH - drawH) / 2);
          ctx2d.drawImage(img, dx, dy, drawW, drawH);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      } catch (_) {
        resolve(dataUrl);
      }
    });
  }

  async function sendNovelAIRequest(request, preciseChars, v5) {
    const token = String(state.novelToken || '').trim();
    if (!token) throw new Error('Token NovelAI manquant. Renseignez-le dans l’onglet Scène.');
    const endpoint = String(state.novelEndpoint || 'https://image.novelai.net').replace(/\\/+$/, '');

    let body = request;
    let headers = {
      Authorization: 'Bearer ' + token,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };

    if (Array.isArray(preciseChars) && preciseChars.length > 0) {
      const prepared = [];
      for (const r of preciseChars) {
        const paddedUrl = await preparePreciseRefPngDataUrl(r.dataUrl || r.preciseRefDataUrl);
        prepared.push({
          ...r,
          paddedUrl,
          baseCaption: r.refType === 'character&style' ? 'character&style' : 'character',
          strength: Math.max(0, Math.min(1, Number.isFinite(Number(r.strength)) ? Number(r.strength) : (Number(r.preciseRefStrength) || 0.85))),
          // NovelAI API secondary_strength is INVERTED vs. UI fidelity slider (0 = max fidelity, 1 = min fidelity)
          secondaryStrength: Math.max(0, Math.min(1, 1 - (Number.isFinite(Number(r.fidelity)) ? Number(r.fidelity) : (Number(r.preciseRefFidelity) || 0.85)))),
        });
      }

      if (v5) {
        const blobs = [];
        const cachedMeta = [];
        for (let i = 0; i < prepared.length; i++) {
          const res = await fetch(prepared[i].paddedUrl);
          const blob = await res.blob();
          const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
          blobs.push(blob);
          cachedMeta.push({ cache_secret_key: key, data: 'director_ref_' + i });
        }
        request.parameters.director_reference_images_cached = cachedMeta;
        request.parameters.director_reference_descriptions = prepared.map(r => ({ caption: { base_caption: r.baseCaption, char_captions: [] }, legacy_uc: false }));
        request.parameters.director_reference_information_extracted = prepared.map(() => 1);
        request.parameters.director_reference_strength_values = prepared.map(r => r.strength);
        request.parameters.director_reference_secondary_strength_values = prepared.map(r => r.secondaryStrength);
        request.parameters.normalize_reference_strength_multiple = true;

        const fd = new FormData();
        fd.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }), 'blob');
        blobs.forEach((b, i) => fd.append('director_ref_' + i, b, 'blob'));
        body = fd;
        headers = { Authorization: 'Bearer ' + token, Accept: 'application/json' };
        addDiag('Références', 'info', prepared.length + ' réf. V5 envoyée(s) : ' + prepared.map(r => r.charName + ' [' + r.sectionName + ']').join(', '));
      } else {
        request.parameters.director_reference_images = prepared.map(r => String(r.paddedUrl).split(',')[1] || '');
        request.parameters.director_reference_descriptions = prepared.map(r => ({ caption: { base_caption: r.baseCaption, char_captions: [] }, legacy_uc: false }));
        request.parameters.director_reference_information_extracted = prepared.map(() => 1);
        request.parameters.director_reference_strength_values = prepared.map(r => r.strength);
        request.parameters.director_reference_secondary_strength_values = prepared.map(r => r.secondaryStrength);
        request.parameters.normalize_reference_strength_multiple = true;
        addDiag('Références', 'info', prepared.length + ' réf. V4.5 envoyée(s) : ' + prepared.map(r => r.charName + ' [' + r.sectionName + ']').join(', '));
      }
    }

    const res = await fetch(endpoint + '/ai/generate-image', {
      method: 'POST',
      headers,
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      const err = new Error('NovelAI HTTP ' + res.status + (txt ? ' — ' + txt.slice(0, 160) : ''));
      addDiag('NovelAI', 'err', err.message);
      throw err;
    }
    const data = await res.json();
    const b64 = data?.images?.[0]?.image;
    if (typeof b64 !== 'string' || !b64.startsWith('iVBORw0KGgo')) {
      addDiag('NovelAI', 'err', 'Réponse PNG invalide reçue de NovelAI.');
      throw new Error('NovelAI n’a pas renvoyé d’image PNG valide.');
    }
    addDiag('NovelAI', 'ok', 'Image générée (' + request.parameters.width + 'x' + request.parameters.height + ', ' + request.model + ').');
    return 'data:image/png;base64,' + b64;
  }

  // -------------------------------------------------------------------------
  // 3. BACKGROUND ISOLÉ PAR BOT (UNIQUE AU BOT + RÉUTILISATION PAR LIEU)
  // -------------------------------------------------------------------------
  function setImportantStyle(el, prop, val) {
    if (!el?.style) return;
    if (typeof el.style.setProperty === 'function') {
      el.style.setProperty(prop, val, 'important');
    } else {
      const camel = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      el.style[camel] = val;
    }
  }

  function clearImportantStyle(el, prop) {
    if (!el?.style) return;
    if (typeof el.style.removeProperty === 'function') {
      el.style.removeProperty(prop);
    } else {
      const camel = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      el.style[camel] = '';
    }
  }

  function installBgDomGuard() {
    if (bgDomObserver || typeof MutationObserver !== 'function') return;
    const bg1 = document.getElementById('bg1');
    const bgCustom = document.getElementById('bg_custom');
    if (!bg1 && !bgCustom) return;
    bgDomObserver = new MutationObserver(() => {
      if (isApplyingBgCss) return;
      if (!lastBgPreview?.dataUrl || !lastBgPreview?.botKey) return;
      const botCtx = getCurrentBotContext();
      if (!botCtx.isInChat || botCtx.botKey !== lastBgPreview.botKey) return;
      const sig = lastBgPreview.dataUrl.slice(0, 64);
      const curBg1 = String(bg1?.style?.backgroundImage || '');
      const curBgCustom = String(bgCustom?.style?.backgroundImage || '');
      if ((bg1 && !curBg1.includes(sig)) || (bgCustom && !curBgCustom.includes(sig))) {
        applyChatBackgroundCss(lastBgPreview.dataUrl);
      }
    });
    const opts = { attributes: true, attributeFilter: ['style', 'class'] };
    if (bg1) bgDomObserver.observe(bg1, opts);
    if (bgCustom) bgDomObserver.observe(bgCustom, opts);
  }

  function applyChatBackgroundCss(dataUrl) {
    if (!dataUrl || !getCurrentBotContext().isInChat) return;
    isApplyingBgCss = true;
    try {
      const applyToEl = (el) => {
        if (!el) return;
        el.dataset.op4BgApplied = '1';
        setImportantStyle(el, 'background-image', 'url("' + dataUrl + '")');
        setImportantStyle(el, 'background-size', 'cover');
        setImportantStyle(el, 'background-position', 'center');
        setImportantStyle(el, 'background-repeat', 'no-repeat');
        setImportantStyle(el, 'opacity', '1');
        setImportantStyle(el, 'display', 'block');
      };
      applyToEl(document.getElementById('bg1'));
      applyToEl(document.getElementById('bg_custom'));
      installBgDomGuard();
    } finally {
      isApplyingBgCss = false;
    }
  }

  function clearChatBackgroundCss() {
    isApplyingBgCss = true;
    try {
      const clearEl = (el) => {
        if (!el || el.dataset?.op4BgApplied !== '1') return;
        clearImportantStyle(el, 'background-image');
        clearImportantStyle(el, 'background-size');
        clearImportantStyle(el, 'background-position');
        clearImportantStyle(el, 'background-repeat');
        clearImportantStyle(el, 'opacity');
        clearImportantStyle(el, 'display');
        delete el.dataset.op4BgApplied;
      };
      clearEl(document.getElementById('bg1'));
      clearEl(document.getElementById('bg_custom'));
    } finally {
      isApplyingBgCss = false;
    }
  }

  function saveChatBgPointer(chatKey, botKey, meta, cleared = false) {
    if (!chatKey || chatKey === 'global' || !botKey) return;
    try {
      const raw = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}') || {};
      const chats = raw.chats && typeof raw.chats === 'object' ? { ...raw.chats } : {};
      if (cleared) {
        chats[chatKey] = { id: '', botKey, cleared: true };
      } else if (meta?.id) {
        chats[chatKey] = {
          id: meta.id,
          botKey,
          name: meta.name || 'Décor',
          locationKey: meta.locationKey || slugKey(meta.name || ''),
        };
      }
      localStorage.setItem(BG_CACHE_KEY, JSON.stringify({ chats }));
    } catch (_) {}
  }

  function clearChatBgPointer(chatKey) {
    if (!chatKey) return;
    try {
      const raw = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}') || {};
      if (raw.chats && typeof raw.chats === 'object') {
        delete raw.chats[chatKey];
        localStorage.setItem(BG_CACHE_KEY, JSON.stringify({ chats: raw.chats }));
      } else {
        delete raw[chatKey];
        localStorage.setItem(BG_CACHE_KEY, JSON.stringify(raw));
      }
    } catch (_) {}
  }

  async function galleryGetAllRawRecords() {
    const db = await openGalleryDB();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function getBotSavedBackgrounds(botKey, adoptCtx = null) {
    if (!botKey) return [];
    const rows = await galleryGetAllRawRecords();
    const out = [];
    const orphans = [];
    let allBgCount = 0;
    const activeChatKey = adoptCtx?.chatKey || getCurrentChatId();
    const botCtx = adoptCtx?.botCtx || getCurrentBotContext();
    const botSlug = slugKey(botCtx?.botName || '');

    for (const rec of rows) {
      if (!rec || !Array.isArray(rec.items)) continue;
      let recMutated = false;
      rec.items.forEach((item, idx) => {
        if (!item?.dataUrl) return;
        const m = item.meta || {};
        if (m.kind !== 'background') return;
        allBgCount++;

        // Auto-adopt legacy pre-v4.8.3 backgrounds belonging to this exact chat or bot!
        if (!m.botKey && botCtx?.isInChat && botCtx.botKey === botKey) {
          const itemChat = String(m.chatKey || '');
          const belongsByChat = itemChat && itemChat !== 'global' && (
            itemChat === activeChatKey ||
            (botCtx.rawCharIdx && itemChat === botCtx.rawCharIdx) ||
            (botSlug && botSlug !== 'default' && slugKey(itemChat).startsWith(botSlug + '_'))
          );
          if (belongsByChat) {
            m.botKey = botKey;
            m.botName = botCtx.botName || '';
            if (!m.cleanPrompt && m.mainPrompt) m.cleanPrompt = m.mainPrompt;
            recMutated = true;
          }
        }

        const entry = {
          key: rec.key,
          chatId: rec.chatId,
          mesId: rec.mesId,
          itemId: item.id || m.id || String(idx),
          dataUrl: item.dataUrl,
          meta: m,
          createdAt: m.dateLabel || item.createdAt || m.createdAt || '',
          timestamp: extractTimestampFromMeta(m, item.createdAt),
        };

        if (m.botKey === botKey) {
          out.push(entry);
        } else if (!m.botKey) {
          orphans.push(entry);
        }
      });
      if (recMutated) {
        await galleryPutRecord(rec).catch(() => {});
      }
    }
    out.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    orphans.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    legacyOrphanBgsCache = orphans;
    totalBgInDbCount = allBgCount;
    return out;
  }

  async function assignOrphanBgToCurrentBot(item) {
    const botCtx = getCurrentBotContext();
    const chatKey = getCurrentChatId();
    if (!botCtx.isInChat || !botCtx.botKey || !item) return false;
    const rec = await galleryGetRecord(item.chatId, item.mesId);
    if (rec && Array.isArray(rec.items)) {
      rec.items.forEach(it => {
        if ((it.id || it.meta?.id) === item.itemId || rec.items.length === 1) {
          it.meta = {
            ...(it.meta || {}),
            botKey: botCtx.botKey,
            botName: botCtx.botName,
            chatKey,
          };
          if (!it.meta.cleanPrompt && it.meta.mainPrompt) it.meta.cleanPrompt = it.meta.mainPrompt;
          item.meta = it.meta;
        }
      });
      await galleryPutRecord(rec).catch(() => {});
    }
    await applySavedBackgroundItem(item);
    botSavedBgsCache = await getBotSavedBackgrounds(botCtx.botKey, { botCtx, chatKey });
    renderPanel();
    return true;
  }

  const BG_MATCH_STOP = new Set([
    'the','a','an','of','in','at','on','to','and','or','with','no','humans','scenery','detailed','background',
    'indoors','outdoors','le','la','les','de','du','des','un','une','en','au','aux','et','dans','sous','sur','pour','decor','lieu',
  ]);

  function tokenizeBgTerms(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\\u0300-\\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .split(/\\s+/)
      .filter(w => w && w.length >= 2 && !BG_MATCH_STOP.has(w));
  }

  function extractBgMoodGroup(str) {
    const s = String(str || '').toLowerCase();
    const time = /\\b(night|midnight|moonlight|nuit|minuit)\\b/.test(s)
      ? 'night'
      : /\\b(sunset|dusk|evening|twilight|crepuscule|crépuscule|soir)\\b/.test(s)
      ? 'dusk'
      : /\\b(day|daylight|morning|afternoon|noon|sunny|jour|matin|apres-midi|après-midi)\\b/.test(s)
      ? 'day'
      : '';
    const weather = /\\b(rain|rainy|storm|thunder|downpour|pluie|orage)\\b/.test(s)
      ? 'rain'
      : /\\b(snow|snowy|blizzard|neige)\\b/.test(s)
      ? 'snow'
      : '';
    return { time, weather };
  }

  function findMatchingBotBackground(botBgs, targetName, targetPrompt = '') {
    if (!Array.isArray(botBgs) || botBgs.length === 0) return null;
    const targetNameSlug = slugKey(targetName);
    const targetAll = String(targetName || '') + ' ' + String(targetPrompt || '');
    const targetAllNorm = targetAll.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
    const targetMood = extractBgMoodGroup(targetAll);
    const targetNameTerms = tokenizeBgTerms(targetName);
    const targetAllTerms = new Set(tokenizeBgTerms(targetAll));

    let best = null;
    let bestScore = 0;

    for (const bg of botBgs) {
      const bgName = String(bg.meta?.name || '');
      const bgPrompt = String(bg.meta?.cleanPrompt || bg.meta?.mainPrompt || '');
      const bgAll = bgName + ' ' + bgPrompt;
      const bgMood = extractBgMoodGroup(bgAll);

      // Don't reuse a daytime/clear background for a rainy/night scene or vice-versa
      if (targetMood.time && bgMood.time && targetMood.time !== bgMood.time) continue;
      if (targetMood.weather && bgMood.weather !== targetMood.weather) continue;
      if (!targetMood.weather && bgMood.weather) continue;

      if (targetName && slugKey(bgName) === targetNameSlug && targetNameSlug !== 'default' && targetNameSlug !== 'decor') {
        return bg;
      }

      const bgNameTerms = tokenizeBgTerms(bgName);
      if (targetNameTerms.length > 0 && bgNameTerms.length > 0) {
        const bgSet = new Set(bgNameTerms);
        const sharedName = targetNameTerms.filter(t => bgSet.has(t)).length;
        const nameRatio = sharedName / Math.max(targetNameTerms.length, bgNameTerms.length);
        if (nameRatio >= 0.7 && sharedName >= 1) {
          const score = 2 + nameRatio;
          if (score > bestScore) {
            bestScore = score;
            best = bg;
          }
          continue;
        }
      }

      // Direct location name match inside recent chat text / prompt (e.g. "bar du casino")
      const bgNameNorm = bgName.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').trim();
      if (bgNameNorm.length >= 4 && bgNameNorm !== 'decor' && targetAllNorm.includes(bgNameNorm)) {
        const score = 2.5 + Math.min(1, bgNameNorm.length / 20);
        if (score > bestScore) {
          bestScore = score;
          best = bg;
        }
        continue;
      }

      if (bgNameTerms.length >= 2 && bgNameTerms.every(t => targetAllTerms.has(t))) {
        const score = 1.8 + bgNameTerms.length * 0.1;
        if (score > bestScore) {
          bestScore = score;
          best = bg;
        }
        continue;
      }

      const bgAllTerms = new Set(tokenizeBgTerms(bgAll));
      if (targetAllTerms.size >= 2 && bgAllTerms.size >= 2) {
        let shared = 0;
        targetAllTerms.forEach(t => { if (bgAllTerms.has(t)) shared++; });
        const denom = Math.min(targetAllTerms.size, bgAllTerms.size);
        const overlap = denom > 0 ? shared / denom : 0;
        if (shared >= 3 && overlap >= 0.6) {
          if (overlap > bestScore) {
            bestScore = overlap;
            best = bg;
          }
        }
      }
    }
    return best;
  }

  async function applySavedBackgroundItem(item) {
    const botCtx = getCurrentBotContext();
    const chatKey = getCurrentChatId();
    if (!botCtx.isInChat || !botCtx.botKey || !item?.dataUrl) return false;
    if (item.meta?.botKey && item.meta.botKey !== botCtx.botKey) return false;

    applyChatBackgroundCss(item.dataUrl);
    saveChatBgPointer(chatKey, botCtx.botKey, item.meta || { id: item.itemId, name: 'Décor' });
    lastBgPreview = {
      id: item.itemId,
      botKey: botCtx.botKey,
      name: item.meta?.name || 'Décor actuel',
      dataUrl: item.dataUrl,
      prompt: item.meta?.mainPrompt || '',
      summary: item.meta?.weather || '',
      meta: item.meta || {},
    };
    lastAnalyzedBgKey = String(lastBgPreview.name || '').toLowerCase().trim();
    addDiag('Décor', 'ok', 'Décor de ' + botCtx.botName + ' réutilisé (0 Anlas) : ' + lastBgPreview.name);
    renderPanel();
    return true;
  }

  async function tryUploadBackgroundToST(dataUrl, filename) {
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const fd = new FormData();
      fd.append('avatar', blob, filename);
      fd.append('background', blob, filename);
      const ctx = getCtx();
      const hdrs = ctx?.getRequestHeaders ? { ...ctx.getRequestHeaders() } : (typeof globalThis.getRequestHeaders === 'function' ? { ...globalThis.getRequestHeaders() } : {});
      delete hdrs['Content-Type'];
      const up = await fetch('/api/backgrounds/upload', { method: 'POST', headers: hdrs, body: fd });
      return up.ok;
    } catch (_) {
      return false;
    }
  }

  async function generateBackground({ name, prompt, saveToPresets = false }) {
    const s = state.settings;
    const botCtx = getCurrentBotContext();
    if (!botCtx.isInChat || !botCtx.botKey) {
      throw new Error('Ouvre d’abord le chat d’un bot pour lui créer un décor unique.');
    }
    const cleanDesc = String(prompt || '').trim();
    if (!cleanDesc) throw new Error('Décrivez le décor avant de générer.');

    const artistPrefix = s.backgroundKeepMainArtist !== false ? s.positivePrefix : (s.backgroundArtistPrefix || s.positivePrefix);
    const input = dedupeTags([
      ...splitTags(artistPrefix),
      ...splitTags(s.backgroundStyleSuffix || 'no humans, scenery, detailed background'),
      ...splitTags(cleanDesc),
    ]).join(', ');
    const negative = dedupeTags([
      ...splitTags(s.negativePrompt),
      ...splitTags(s.backgroundNegativeExtra || '1girl, 1boy, people, character, text'),
    ]).join(', ');

    const ratio = NOVEL_SIZES[s.backgroundRatio] ? s.backgroundRatio : '16:9';
    const [width, height] = NOVEL_SIZES[ratio];
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const request = {
      action: 'generate',
      input,
      model: s.model || 'nai-diffusion-4-5-full',
      parameters: {
        params_version: 3,
        width,
        height,
        n_samples: 1,
        steps: Math.max(1, Math.min(50, Math.round(Number(s.steps) || 28))),
        scale: Math.max(0, Math.min(10, Number(s.promptGuidance) ?? 5)),
        cfg_rescale: Math.max(0, Math.min(1, Number(s.guidanceRescale) ?? 0)),
        ucPreset: Math.max(0, Math.min(3, Math.round(Number(s.ucPreset) ?? 0))),
        qualityToggle: false,
        seed,
        sampler: s.sampler || 'k_euler_ancestral',
        noise_schedule: s.noiseSchedule || 'karras',
        negative_prompt: negative,
        use_coords: false,
        v4_prompt: {
          caption: { base_caption: input, char_captions: [] },
          use_coords: false,
          use_order: true,
        },
        v4_negative_prompt: {
          caption: { base_caption: negative, char_captions: [] },
        },
      },
    };

    const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(request, [], false));
    applyChatBackgroundCss(dataUrl);
    addDiag('Décor', 'ok', 'Décor unique créé pour ' + botCtx.botName + ' : ' + (name || 'Décor'));

    const slug = String(name || 'decor').toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32) || 'decor';
    const filename = 'opus_bg_' + slug + '.png';
    const uploaded = await tryUploadBackgroundToST(dataUrl, filename);

    const chatKey = getCurrentChatId();
    const bgTs = Date.now();
    const meta = {
      id: 'bg_' + bgTs + '_' + Math.random().toString(36).slice(2, 5),
      kind: 'background',
      botKey: botCtx.botKey,
      botName: botCtx.botName,
      chatKey,
      locationKey: slugKey(name || cleanDesc.slice(0, 40)),
      name: name || 'Décor',
      cleanPrompt: cleanDesc,
      timestamp: bgTs,
      dateLabel: formatFrDateTime(bgTs),
      createdAt: new Date(bgTs).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      model: request.model,
      ratio,
      width,
      height,
      steps: request.parameters.steps,
      scale: request.parameters.scale,
      cfgRescale: request.parameters.cfg_rescale,
      ucPreset: request.parameters.ucPreset,
      sampler: request.parameters.sampler,
      noiseSchedule: request.parameters.noise_schedule,
      seed,
      mainPrompt: input,
      mainNegative: negative,
      characters: [],
      uploadedToST: uploaded,
    };
    savePromptRecord(meta.id, meta);
    await galleryAddImage(BG_CHAT_ID, meta.id, dataUrl, meta).catch(() => {});
    saveChatBgPointer(chatKey, botCtx.botKey, meta);

    lastBgPreview = { id: meta.id, botKey: botCtx.botKey, name: meta.name, dataUrl, prompt: input, meta };
    lastAnalyzedBgKey = String(meta.name || input || '').toLowerCase().trim();
    botSavedBgsCache = await getBotSavedBackgrounds(botCtx.botKey);

    if (saveToPresets) {
      state.backgrounds.unshift({
        id: 'bg-' + Date.now(),
        name: name || 'Nouveau décor',
        keywords: slug.replace(/_/g, ', '),
        prompt: cleanDesc,
        weather: '',
        timeOfDay: '',
      });
      saveState();
    }

    renderPanel();
    return { dataUrl, meta, uploaded };
  }

  async function applyOrGenerateBotBackground({ name, prompt, reuseName = '', forceNew = false }) {
    const botCtx = getCurrentBotContext();
    if (!botCtx.isInChat || !botCtx.botKey) return { changed: false, reason: 'not_in_bot' };

    const botBgs = await getBotSavedBackgrounds(botCtx.botKey);
    botSavedBgsCache = botBgs;

    if (!forceNew) {
      const candidate = findMatchingBotBackground(botBgs, reuseName || name, prompt);
      if (candidate) {
        if (lastBgPreview?.id === candidate.itemId && lastBgPreview?.botKey === botCtx.botKey) {
          applyChatBackgroundCss(candidate.dataUrl);
          return { changed: false, reason: 'same_bg' };
        }
        await applySavedBackgroundItem(candidate);
        return { changed: true, reused: true, name: candidate.meta?.name || name, item: candidate };
      }
    }

    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return { changed: false, reason: 'empty_prompt' };
    const generated = await generateBackground({ name: name || 'Décor', prompt: cleanPrompt });
    return { changed: true, reused: false, name: name || 'Décor', generated };
  }

  function diagBgOnce(sig, level, msg) {
    if (lastBgRestoreDiagSig === sig) return;
    lastBgRestoreDiagSig = sig;
    addDiag('Décor', level, msg);
  }

  async function restoreChatBackground() {
    try {
      const botCtx = getCurrentBotContext();
      const chatKey = getCurrentChatId();

      // Strictly clear any Opus Pro background outside an active bot/group chat!
      if (!botCtx.isInChat || !botCtx.botKey || !chatKey || chatKey === 'global') {
        lastBgPreview = null;
        lastAnalyzedBgKey = '';
        botSavedBgsCache = [];
        clearChatBackgroundCss();
        diagBgOnce('outside:' + chatKey, 'info', 'Hors bot — fond nettoyé.');
        if (activeTab === 'bg') renderPanel();
        return false;
      }

      const botBgs = await getBotSavedBackgrounds(botCtx.botKey, { botCtx, chatKey });
      botSavedBgsCache = botBgs;

      let ptrId = '';
      let ptrCleared = false;
      try {
        const raw = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}') || {};
        const ptr = raw.chats?.[chatKey] ||
          (raw[chatKey]?.id ? raw[chatKey] : null) ||
          (botCtx.rawCharIdx && raw[botCtx.rawCharIdx]?.id ? raw[botCtx.rawCharIdx] : null);
        if (ptr?.cleared && (!ptr.botKey || ptr.botKey === botCtx.botKey)) {
          ptrCleared = true;
        } else if (ptr && ptr.id && (!ptr.botKey || ptr.botKey === botCtx.botKey)) {
          ptrId = ptr.id;
        }
      } catch (_) {}

      if (ptrCleared) {
        lastBgPreview = null;
        lastAnalyzedBgKey = '';
        clearChatBackgroundCss();
        diagBgOnce('cleared:' + botCtx.botKey + ':' + chatKey, 'info', 'Décor retiré manuellement pour ce chat.');
        if (activeTab === 'bg') renderPanel();
        return false;
      }

      if (ptrId) {
        const directRec = await galleryGetRecord(BG_CHAT_ID, ptrId);
        let directItem = Array.isArray(directRec?.items) ? directRec.items[directRec.items.length - 1] : null;
        let matchedRec = directRec;
        if (!directItem?.dataUrl) {
          const found = botBgs.find(b => b.itemId === ptrId) || legacyOrphanBgsCache.find(b => b.itemId === ptrId);
          if (found) {
            matchedRec = await galleryGetRecord(found.chatId || BG_CHAT_ID, found.mesId);
            directItem = Array.isArray(matchedRec?.items) ? matchedRec.items.find(it => (it.id || it.meta?.id) === ptrId) || matchedRec.items[matchedRec.items.length - 1] : { id: found.itemId, dataUrl: found.dataUrl, meta: found.meta };
          }
        }
        if (directItem?.dataUrl && (!directItem.meta?.botKey || directItem.meta?.botKey === botCtx.botKey)) {
          if (!directItem.meta?.botKey) {
            directItem.meta = { ...(directItem.meta || {}), botKey: botCtx.botKey, botName: botCtx.botName, chatKey };
            if (matchedRec) await galleryPutRecord(matchedRec).catch(() => {});
            saveChatBgPointer(chatKey, botCtx.botKey, directItem.meta);
          }
          lastBgPreview = {
            id: ptrId,
            botKey: botCtx.botKey,
            name: directItem.meta?.name || 'Décor actuel',
            dataUrl: directItem.dataUrl,
            prompt: directItem.meta?.mainPrompt || '',
            summary: directItem.meta?.weather || '',
            meta: directItem.meta || {},
          };
          applyChatBackgroundCss(directItem.dataUrl);
          if (lastBgPreview.name) lastAnalyzedBgKey = String(lastBgPreview.name).toLowerCase().trim();
          diagBgOnce('ok:' + botCtx.botKey + ':' + chatKey + ':' + ptrId, 'ok', 'Décor restauré (' + botCtx.botName + ') : ' + lastBgPreview.name);
          if (activeTab === 'bg') renderPanel();
          return true;
        }
      }

      // 1. Match background belonging to THIS exact bot & chat
      let chosen = botBgs.find(it =>
        it.meta?.botKey === botCtx.botKey &&
        it.meta?.chatKey === chatKey
      ) || null;

      // 2. If this is another/new chat of THIS same bot with messages, auto-match saved location (0 Anlas)
      if (!chosen && botBgs.length > 0) {
        const ctx = getCtx();
        const chatMsgs = Array.isArray(ctx?.chat) ? ctx.chat.filter(m => !m.is_system && m.mes) : [];
        if (chatMsgs.length > 0) {
          const recentText = chatMsgs.slice(-12).map(m => String(m.mes || '').replace(/<img[^>]*>/gi, '')).join(' ');
          chosen = findMatchingBotBackground(botBgs, '', recentText);
        }
      }

      // 3. Fallback to legacy rawCharIdx-tagged background of THIS same bot if still unmatched
      if (!chosen && botCtx.rawCharIdx) {
        chosen = botBgs.find(it =>
          it.meta?.botKey === botCtx.botKey &&
          it.meta?.chatKey === botCtx.rawCharIdx
        ) || null;
      }

      if (chosen?.dataUrl) {
        saveChatBgPointer(chatKey, botCtx.botKey, chosen.meta);
        lastBgPreview = {
          id: chosen.itemId,
          botKey: botCtx.botKey,
          name: chosen.meta?.name || 'Décor actuel',
          dataUrl: chosen.dataUrl,
          prompt: chosen.meta?.mainPrompt || '',
          summary: chosen.meta?.weather || '',
          meta: chosen.meta || {},
        };
        applyChatBackgroundCss(chosen.dataUrl);
        if (lastBgPreview.name) lastAnalyzedBgKey = String(lastBgPreview.name).toLowerCase().trim();
        diagBgOnce('ok:' + botCtx.botKey + ':' + chatKey + ':' + chosen.itemId, 'ok', 'Décor restauré (' + botCtx.botName + ') : ' + lastBgPreview.name);
        if (activeTab === 'bg') renderPanel();
        return true;
      }

      // Switching to another bot or a fresh chat without a background must restore ST's clean background
      lastBgPreview = null;
      lastAnalyzedBgKey = '';
      clearChatBackgroundCss();
      diagBgOnce('none:' + botCtx.botKey + ':' + chatKey + ':' + botBgs.length + ':' + legacyOrphanBgsCache.length, 'info', 'Aucun décor lié à ' + botCtx.botName + ' (bot=' + botBgs.length + ', sansBot=' + legacyOrphanBgsCache.length + ', totalBase=' + totalBgInDbCount + ').');
      if (activeTab === 'bg') renderPanel();
    } catch (e) {
      addDiag('Décor', 'err', 'Erreur restauration décor : ' + (e?.message || e));
    }
    return false;
  }

  function detectMatchingBackgroundPreset(text) {
    const lower = String(text || '').toLowerCase();
    for (const preset of state.backgrounds) {
      const kws = splitTags(preset.keywords).map(k => k.toLowerCase());
      if (kws.some(kw => kw && lower.includes(kw))) return preset;
    }
    return null;
  }

  // -------------------------------------------------------------------------
  // 4. PROXY PROMPT MODEL (COMPATIBLE OPENAI/DEEPSEEK & GEMINI — SANS 405)
  // -------------------------------------------------------------------------
  async function callProxyLLM(messages, isTest = false) {
    const rawUrl = String(state.proxyUrl || '').trim().replace(/\\/+$/, '');
    const apiKey = String(state.proxyKey || '').trim();
    const model = String(state.proxyModel || '').trim();
    if (!rawUrl || !apiKey || !model) {
      throw new Error('Remplissez URL, clé API et modèle dans l’onglet Proxy.');
    }

    const base = rawUrl
      .replace(/\\/v1\\/chat\\/completions$/i, '')
      .replace(/\\/chat\\/completions$/i, '')
      .replace(/\\/v1beta\\/models\\/.+:generateContent$/i, '')
      .replace(/\\/v1beta\\/models$/i, '')
      .replace(/\\/v1beta$/i, '')
      .replace(/\\/v1$/i, '');

    const proto = state.proxyProtocol || 'auto';
    const tryOpenAI = async () => {
      const urls = Array.from(new Set([
        /\\/chat\\/completions$/i.test(rawUrl) ? rawUrl : '',
        base + '/v1/chat/completions',
        base + '/chat/completions',
      ].filter(Boolean)));
      let lastErr = null;
      for (const target of urls) {
        const res = await fetch(target, {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages,
            max_tokens: isTest ? 20 : 1800,
            temperature: isTest ? 0 : 0.7,
          }),
        });
        if (!res.ok) {
          const txt = await res.text().catch(() => '');
          lastErr = new Error('OpenAI HTTP ' + res.status + (txt ? ' — ' + txt.slice(0, 160) : ''));
          if ([404, 405].includes(res.status)) continue;
          throw lastErr;
        }
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        return { text: String(text || ''), protocol: 'OpenAI-compatible', endpoint: target };
      }
      throw lastErr || new Error('Aucune route OpenAI valide trouvée.');
    };

    const tryGemini = async () => {
      const target = base + '/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
      const isGoogle = /generativelanguage\\.googleapis\\.com/i.test(base);
      const headers = isGoogle
        ? { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' }
        : { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' };
      const contents = messages
        .filter(m => m.role !== 'system')
        .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
      const sysText = messages.filter(m => m.role === 'system').map(m => m.content).join('\\n\\n');
      const body = { contents, ...(sysText ? { systemInstruction: { parts: [{ text: sysText }] } } : {}) };
      const res = await fetch(target, { method: 'POST', headers, body: JSON.stringify(body) });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        const err = new Error('Gemini HTTP ' + res.status + (txt ? ' — ' + txt.slice(0, 160) : ''));
        err.status = res.status;
        throw err;
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
      return { text, protocol: 'Gemini', endpoint: target };
    };

    if (proto === 'openai') return tryOpenAI();
    if (proto === 'gemini') return tryGemini();
    // Auto: try OpenAI first (fixes 405 on DeepSeek/proxies immediately!), then Gemini
    try {
      return await tryOpenAI();
    } catch (err) {
      try {
        return await tryGemini();
      } catch (_) {
        throw err;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. AFFICHAGE INLINE DANS LE CHAT + SWIPES + LIGHTBOX + INSPECTEUR
  // -------------------------------------------------------------------------
  function renderInlineImageCardFromRecord(record, targetEl) {
    let rec = record;
    const chatId = rec.chatId;
    const mesId = rec.mesId;

    const wrap = document.createElement('div');
    wrap.className = 'op4-inline-wrap';
    wrap.dataset.op4Key = rec.key;

    const img = document.createElement('img');
    img.className = 'op4-inline-img';
    img.alt = 'Illustration générée';

    const bar = document.createElement('div');
    bar.className = 'op4-inline-bar';

    const left = document.createElement('div');
    left.className = 'op4-inline-left';

    const nav = document.createElement('div');
    nav.className = 'op4-swipe-nav';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'op4-nav-btn';
    prevBtn.title = 'Version précédente';
    prevBtn.textContent = '‹';

    const countEl = document.createElement('span');
    countEl.className = 'op4-swipe-count';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'op4-nav-btn';
    nextBtn.title = 'Version suivante';
    nextBtn.textContent = '›';

    nav.appendChild(prevBtn);
    nav.appendChild(countEl);
    nav.appendChild(nextBtn);

    const infoEl = document.createElement('span');
    left.appendChild(nav);
    left.appendChild(infoEl);

    const btns = document.createElement('div');
    btns.className = 'op4-inline-bar-btns';

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'op4-btn op4-btn-sm op4-btn-prompt';
    viewBtn.textContent = 'Prompt';

    const regenBtn = document.createElement('button');
    regenBtn.type = 'button';
    regenBtn.className = 'op4-btn op4-btn-sm';
    regenBtn.textContent = 'Régénérer';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'op4-btn op4-btn-sm op4-btn-quiet';
    delBtn.textContent = 'Suppr.';

    let deleteArmTimer = null;
    let deleteArmed = false;
    const resetDeleteArm = () => {
      deleteArmed = false;
      clearTimeout(deleteArmTimer);
      delBtn.classList.remove('op4-btn-del-confirm');
      delBtn.textContent = 'Suppr.';
    };

    const getCurrentItem = () => {
      const idx = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
      rec.activeIndex = idx;
      return rec.items[idx];
    };

    const syncView = () => {
      const cur = getCurrentItem();
      if (!cur) return;
      wrap.dataset.op4Id = cur.meta.id;
      img.src = cur.dataUrl;
      const total = rec.items.length;
      const idx = rec.activeIndex;
      countEl.textContent = (idx + 1) + ' / ' + total;
      prevBtn.disabled = idx <= 0;
      nextBtn.disabled = idx >= total - 1;
      nav.style.display = total > 1 ? 'inline-flex' : 'none';
      const nChars = Array.isArray(cur.meta?.characters) ? cur.meta.characters.length : 0;
      infoEl.textContent = (cur.meta?.ratio || '') + (nChars ? ' · ' + nChars + ' perso(s)' : '');
      viewBtn.onclick = () => openPromptInspector(cur.meta);
      img.onclick = () => openLightbox(rec, {
        onRecordChange(updated) {
          if (!updated) {
            wrap.remove();
            return;
          }
          rec = updated;
          syncView();
        },
      });
    };

    prevBtn.onclick = async () => {
      resetDeleteArm();
      if (rec.activeIndex <= 0) return;
      const updated = await gallerySetActiveIndex(chatId, mesId, rec.activeIndex - 1);
      if (updated) { rec = updated; syncView(); }
    };

    nextBtn.onclick = async () => {
      resetDeleteArm();
      if (rec.activeIndex >= rec.items.length - 1) return;
      const updated = await gallerySetActiveIndex(chatId, mesId, rec.activeIndex + 1);
      if (updated) { rec = updated; syncView(); }
    };

    regenBtn.onclick = async () => {
      resetDeleteArm();
      const cur = getCurrentItem();
      if (!cur) return;
      const started = Date.now();
      regenBtn.disabled = true;
      const iv = setInterval(() => {
        regenBtn.textContent = ((Date.now() - started) / 1000).toFixed(1) + 's';
      }, 100);
      try {
        const built = buildNovelPayload(cur.meta.instruction || { prompt: cur.meta.mainPrompt });
        const newUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
        savePromptRecord(built.meta.id, built.meta);
        const updated = await galleryAddImage(chatId, mesId, newUrl, built.meta);
        rec = updated;
        syncView();
        addDiag('Scène', 'ok', 'Nouvelle version ajoutée (' + rec.items.length + ' sauvegardées).');
      } catch (e) {
        addDiag('Scène', 'err', e?.message || String(e));
        if (globalThis.toastr) globalThis.toastr.error(e.message, 'Opus Pro');
      } finally {
        clearInterval(iv);
        regenBtn.disabled = false;
        regenBtn.textContent = 'Régénérer';
      }
    };

    delBtn.onclick = async () => {
      if (!deleteArmed) {
        deleteArmed = true;
        delBtn.classList.add('op4-btn-del-confirm');
        delBtn.textContent = 'Confirmer ?';
        deleteArmTimer = setTimeout(resetDeleteArm, 3500);
        return;
      }
      resetDeleteArm();
      const updated = await galleryDeleteActiveVersion(chatId, mesId);
      if (!updated) {
        wrap.remove();
        addDiag('Galerie', 'info', 'Image supprimée.');
        return;
      }
      rec = updated;
      syncView();
      addDiag('Galerie', 'info', 'Version supprimée (' + rec.items.length + ' restante(s)).');
    };

    btns.appendChild(viewBtn);
    btns.appendChild(regenBtn);
    btns.appendChild(delBtn);
    bar.appendChild(left);
    bar.appendChild(btns);
    wrap.appendChild(img);
    wrap.appendChild(bar);
    syncView();
    if (targetEl?.parentNode) targetEl.replaceWith(wrap);
    return wrap;
  }

  function renderInlineImageCard(dataUrl, meta, targetEl) {
    const rec = {
      key: meta.id,
      chatId: getCurrentChatId(),
      mesId: meta.id,
      activeIndex: 0,
      items: [{ id: meta.id, dataUrl, meta, createdAt: meta.createdAt }],
    };
    return renderInlineImageCardFromRecord(rec, targetEl);
  }

  function getExtensionsDrawerEls() {
    const root = document.getElementById('op4_drawer_root');
    const content = root?.closest('.drawer-content') || document.querySelector('#extensions-settings-button .drawer-content');
    const toggle = content?.closest('.drawer')?.querySelector('.drawer-toggle') || document.querySelector('#extensions-settings-button .drawer-toggle');
    return { content, toggle };
  }

  function isExtensionsDrawerOpen() {
    const { content } = getExtensionsDrawerEls();
    if (!content) return false;
    if (content.classList.contains('openDrawer')) return true;
    if (content.classList.contains('closedDrawer')) return false;
    return content.offsetParent !== null && getComputedStyle(content).display !== 'none';
  }

  function isolateModalEvents(el) {
    // Empêche les clics/taps dans une fenêtre Opus Pro de remonter jusqu'à SillyTavern et de fermer le tiroir Extensions
    ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach((evt) => {
      el.addEventListener(evt, (e) => {
        e.stopPropagation();
      });
    });
  }

  function removeModalSafely(el, restoreExtDrawer) {
    if (el && el.parentNode) el.remove();
    if (restoreExtDrawer) {
      setTimeout(() => {
        if (!isExtensionsDrawerOpen()) {
          const { content, toggle } = getExtensionsDrawerEls();
          if (content) {
            content.classList.remove('closedDrawer');
            content.classList.add('openDrawer');
            if (content.style.display === 'none') content.style.display = '';
          }
          if (toggle) {
            toggle.classList.remove('closedIcon');
            toggle.classList.add('openIcon');
          }
        }
      }, 25);
    }
  }

  function openLightbox(recordOrUrl, metaOrOpts) {
    document.querySelector('.op4-lightbox')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    const isRecordMode = Boolean(recordOrUrl && typeof recordOrUrl === 'object' && Array.isArray(recordOrUrl.items));
    let rec = isRecordMode ? recordOrUrl : null;
    const onRecordChange = isRecordMode ? metaOrOpts?.onRecordChange : null;
    let singleUrl = isRecordMode ? '' : recordOrUrl;
    let singleMeta = isRecordMode ? null : metaOrOpts;

    const box = document.createElement('div');
    box.className = 'op4-lightbox';
    const closeBox = () => removeModalSafely(box, wasExtOpen);

    const img = document.createElement('img');

    const actions = document.createElement('div');
    actions.className = 'op4-lightbox-actions';

    const nav = document.createElement('div');
    nav.className = 'op4-swipe-nav';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'op4-nav-btn';
    prevBtn.textContent = '‹';
    const countEl = document.createElement('span');
    countEl.className = 'op4-swipe-count';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'op4-nav-btn';
    nextBtn.textContent = '›';
    nav.appendChild(prevBtn);
    nav.appendChild(countEl);
    nav.appendChild(nextBtn);

    const promptBtn = document.createElement('button');
    promptBtn.type = 'button';
    promptBtn.className = 'op4-btn op4-btn-primary';
    promptBtn.textContent = 'Voir le prompt';

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'op4-btn';
    dlBtn.textContent = 'Télécharger';

    const regenBtn = document.createElement('button');
    regenBtn.type = 'button';
    regenBtn.className = 'op4-btn op4-btn-prompt';
    regenBtn.textContent = 'Régénérer';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'op4-btn op4-btn-quiet';
    delBtn.textContent = 'Suppr.';

    let deleteArmed = false;
    let deleteTimer = null;
    const resetDel = () => {
      deleteArmed = false;
      clearTimeout(deleteTimer);
      delBtn.classList.remove('op4-btn-del-confirm');
      delBtn.textContent = 'Suppr.';
    };

    const getCur = () => {
      if (!rec) return { dataUrl: singleUrl, meta: singleMeta };
      const idx = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
      rec.activeIndex = idx;
      return rec.items[idx];
    };

    const syncBox = () => {
      const cur = getCur();
      if (!cur) return;
      img.src = cur.dataUrl;
      promptBtn.onclick = () => openPromptInspector(cur.meta);
      dlBtn.onclick = () => {
        const prefix = cur.meta?.kind === 'background' ? 'opus_decor_' : 'opus_scene_';
        downloadDataUrl(cur.dataUrl, prefix + (cur.meta?.seed || Date.now()) + '.png');
        if (globalThis.toastr) globalThis.toastr.success('Téléchargement lancé !', 'Opus Pro');
      };
      if (rec) {
        const total = rec.items.length;
        countEl.textContent = (rec.activeIndex + 1) + ' / ' + total;
        prevBtn.disabled = rec.activeIndex <= 0;
        nextBtn.disabled = rec.activeIndex >= total - 1;
        nav.style.display = total > 1 ? 'inline-flex' : 'none';
      } else {
        nav.style.display = 'none';
      }
      regenBtn.style.display = cur.meta?.kind === 'scene' ? '' : 'none';
      delBtn.style.display = rec ? '' : 'none';
    };

    prevBtn.onclick = async () => {
      resetDel();
      if (!rec || rec.activeIndex <= 0) return;
      const updated = await gallerySetActiveIndex(rec.chatId, rec.mesId, rec.activeIndex - 1);
      if (updated) { rec = updated; onRecordChange?.(rec); syncBox(); }
    };

    nextBtn.onclick = async () => {
      resetDel();
      if (!rec || rec.activeIndex >= rec.items.length - 1) return;
      const updated = await gallerySetActiveIndex(rec.chatId, rec.mesId, rec.activeIndex + 1);
      if (updated) { rec = updated; onRecordChange?.(rec); syncBox(); }
    };

    regenBtn.onclick = async () => {
      resetDel();
      const cur = getCur();
      if (!cur?.meta) return;
      const started = Date.now();
      regenBtn.disabled = true;
      const iv = setInterval(() => {
        regenBtn.textContent = ((Date.now() - started) / 1000).toFixed(1) + 's';
      }, 100);
      try {
        const built = buildNovelPayload(cur.meta.instruction || { prompt: cur.meta.mainPrompt });
        const newUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
        savePromptRecord(built.meta.id, built.meta);
        if (rec) {
          rec = await galleryAddImage(rec.chatId, rec.mesId, newUrl, built.meta);
          onRecordChange?.(rec);
        } else {
          singleUrl = newUrl;
          singleMeta = built.meta;
        }
        syncBox();
      } catch (e) {
        addDiag('Scène', 'err', e?.message || String(e));
        if (globalThis.toastr) globalThis.toastr.error(e.message, 'Opus Pro');
      } finally {
        clearInterval(iv);
        regenBtn.disabled = false;
        regenBtn.textContent = 'Régénérer';
      }
    };

    delBtn.onclick = async () => {
      if (!rec) return;
      if (!deleteArmed) {
        deleteArmed = true;
        delBtn.classList.add('op4-btn-del-confirm');
        delBtn.textContent = 'Confirmer ?';
        deleteTimer = setTimeout(resetDel, 3500);
        return;
      }
      resetDel();
      const updated = await galleryDeleteActiveVersion(rec.chatId, rec.mesId);
      onRecordChange?.(updated);
      if (!updated) {
        closeBox();
        return;
      }
      rec = updated;
      syncBox();
    };

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'op4-btn';
    closeBtn.textContent = 'Fermer';
    closeBtn.onclick = closeBox;

    actions.appendChild(nav);
    actions.appendChild(promptBtn);
    actions.appendChild(dlBtn);
    actions.appendChild(regenBtn);
    actions.appendChild(delBtn);
    actions.appendChild(closeBtn);
    box.appendChild(img);
    box.appendChild(actions);
    box.addEventListener('click', e => { if (e.target === box) closeBox(); });
    isolateModalEvents(box);
    syncBox();
    document.body.appendChild(box);
  }

  async function copyTextSafe(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch (__) {
        return false;
      }
    }
  }

  function downloadDataUrl(dataUrl, filename) {
    try {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename || ('opus_pro_' + Date.now() + '.png');
      document.body.appendChild(a);
      a.click();
      a.remove();
      return true;
    } catch (_) {
      return false;
    }
  }

  function formatPromptForCopy(meta) {
    if (!meta) return '';
    return [
      '=== PROMPT POSITIF ===\\n' + (meta.mainPrompt || ''),
      '=== PROMPT NÉGATIF ===\\n' + (meta.mainNegative || ''),
      ...(meta.characters || []).map((c, i) =>
        '=== PERSONNAGE ' + (i + 1) + ' : ' + c.name + ' (x:' + c.x + ', y:' + c.y + ')' +
        (c.formUsed ? ' [Version: ' + c.formUsed + ']' : '') +
        (c.refSectionUsed ? ' [Réf. img: ' + c.refSectionUsed + ']' : '') + ' ===\\n' +
        '+ ' + (c.positive || '') + '\\n- ' + (c.negative || '')
      ),
      '=== RÉGLAGES ===\\nModèle: ' + (meta.model || '-') +
        ' | Format: ' + (meta.ratio || '-') + ' (' + (meta.width || '?') + 'x' + (meta.height || '?') + ')' +
        ' | Steps: ' + (meta.steps ?? '-') +
        ' | CFG: ' + (meta.scale ?? '-') +
        ' | Rescale: ' + (meta.cfgRescale ?? '-') +
        ' | Sampler: ' + (meta.sampler || '-') +
        ' | Noise: ' + (meta.noiseSchedule || '-') +
        ' | UC: ' + (meta.ucPreset ?? '-') +
        ' | Seed: ' + (meta.seed ?? '-') +
        ' | Date: ' + (meta.dateLabel || meta.createdAt || '-'),
    ].join('\\n\\n');
  }

  function openGalleryImageDetail(entry, onDeleted) {
    document.querySelector('.op4-modal')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    const modal = document.createElement('div');
    modal.className = 'op4-modal';
    const closeModal = () => removeModalSafely(modal, wasExtOpen);
    const meta = entry.meta || {};
    const dateStr = meta.dateLabel || entry.createdAt || meta.createdAt || '—';
    const settingsLine = [
      meta.ratio ? meta.ratio : '',
      meta.width && meta.height ? meta.width + '×' + meta.height : '',
      meta.steps !== undefined ? 'Steps ' + meta.steps : '',
      meta.scale !== undefined ? 'CFG ' + meta.scale : '',
      meta.sampler || '',
      meta.noiseSchedule || '',
      meta.cfgRescale !== undefined ? 'Rescale ' + meta.cfgRescale : '',
      meta.ucPreset !== undefined ? 'UC ' + meta.ucPreset : '',
    ].filter(Boolean).join(' · ');

    const charBlocks = (meta.characters || []).map((ch, idx) =>
      '<div class="op4-prompt-block">' +
      '<div class="op4-prompt-block-label">Personnage ' + (idx + 1) + ' : ' + esc(ch.name) + ' (x: ' + ch.x + ', y: ' + ch.y + ')' +
      (ch.formUsed ? '<span class="op4-badge-form">Version : ' + esc(ch.formUsed) + '</span>' : '') +
      (ch.refSectionUsed ? '<span class="op4-badge-ref">Réf. img : ' + esc(ch.refSectionUsed) + '</span>' : '') +
      '</div>' +
      '<pre><b>Positif :</b> ' + esc(ch.positive || '(vide)') + '\\n<b>Négatif :</b> ' + esc(ch.negative || '(vide)') + '</pre>' +
      '</div>'
    ).join('');

    modal.innerHTML =
      '<div class="op4-modal-sheet">' +
      '<div class="op4-modal-head"><div><h3>' + (meta.kind === 'background' ? 'Décor : ' + esc(meta.name || 'Sans nom') + (meta.botName ? ' · ' + esc(meta.botName) : '') : 'Image générée') + '</h3><div class="op4-sub">' + esc(dateStr) + '</div></div><button type="button" class="op4-close-btn" data-close>×</button></div>' +
      '<div class="op4-modal-body">' +
      '<img src="' + esc(entry.dataUrl) + '" class="op4-detail-img" id="op4_gd_img" alt="" />' +
      '<div class="op4-detail-kv">' +
      '<div class="op4-detail-cell"><div class="op4-detail-k">Modèle</div><div class="op4-detail-v">' + esc(meta.model || '—') + '</div></div>' +
      '<div class="op4-detail-cell"><div class="op4-detail-k">Seed</div><div class="op4-detail-v op4-mono">' + esc(meta.seed ?? '—') + '</div></div>' +
      '<div class="op4-detail-cell" style="grid-column:span 2;"><div class="op4-detail-k">Réglages</div><div class="op4-detail-v">' + esc(settingsLine || '—') + '</div></div>' +
      '<div class="op4-detail-cell" style="grid-column:span 2;"><div class="op4-detail-k">Date</div><div class="op4-detail-v">' + esc(dateStr) + '</div></div>' +
      '</div>' +
      '<div class="op4-prompt-block"><div class="op4-prompt-block-label">Prompt positif</div><pre>' + esc(meta.mainPrompt || '(vide)') + '</pre></div>' +
      '<div class="op4-prompt-block"><div class="op4-prompt-block-label">Prompt négatif</div><pre>' + esc(meta.mainNegative || '(vide)') + '</pre></div>' +
      (charBlocks || '<div class="op4-hint">Aucun prompt de personnage individuel (décor ou image simple).</div>') +
      '</div>' +
      '<div class="op4-modal-foot" style="flex-wrap:wrap;">' +
      '<button type="button" class="op4-btn op4-btn-primary" id="op4_gd_copy">Copier le prompt</button>' +
      '<button type="button" class="op4-btn" id="op4_gd_dl">Télécharger</button>' +
      '<button type="button" class="op4-btn op4-btn-danger" id="op4_gd_del">Supprimer</button>' +
      '</div>' +
      '</div>';

    modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
    modal.querySelector('#op4_gd_img')?.addEventListener('click', () => openLightbox(entry.dataUrl, meta));
    modal.querySelector('#op4_gd_copy')?.addEventListener('click', async () => {
      const ok = await copyTextSafe(formatPromptForCopy(meta));
      if (globalThis.toastr) {
        if (ok) globalThis.toastr.success('Prompt copié !', 'Opus Pro');
        else globalThis.toastr.error('Copie impossible sur cet appareil.', 'Opus Pro');
      }
    });
    modal.querySelector('#op4_gd_dl')?.addEventListener('click', () => {
      const prefix = meta.kind === 'background' ? 'opus_decor_' : 'opus_scene_';
      downloadDataUrl(entry.dataUrl, prefix + (meta.seed || Date.now()) + '.png');
      if (globalThis.toastr) globalThis.toastr.success('Téléchargement lancé !', 'Opus Pro');
    });

    let delArmed = false;
    let delTimer = null;
    const delBtn = modal.querySelector('#op4_gd_del');
    delBtn?.addEventListener('click', async () => {
      if (!delArmed) {
        delArmed = true;
        delBtn.textContent = 'Confirmer ?';
        delTimer = setTimeout(() => {
          delArmed = false;
          delBtn.textContent = 'Supprimer';
        }, 3500);
        return;
      }
      clearTimeout(delTimer);
      await galleryDeleteByItem(entry.chatId, entry.mesId, entry.itemId);
      addDiag('Galerie', 'info', 'Image supprimée depuis la galerie.');
      closeModal();
      onDeleted?.();
    });

    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    isolateModalEvents(modal);
    document.body.appendChild(modal);
  }

  function openPromptInspector(meta) {
    document.querySelector('.op4-modal')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    const modal = document.createElement('div');
    modal.className = 'op4-modal';
    const closeModal = () => removeModalSafely(modal, wasExtOpen);

    const charBlocks = (meta.characters || []).map((ch, idx) =>
      '<div class="op4-prompt-block">' +
      '<div class="op4-prompt-block-label">Personnage ' + (idx + 1) + ' : ' + esc(ch.name) + ' (x: ' + ch.x + ', y: ' + ch.y + ')' +
      (ch.formUsed ? '<span class="op4-badge-form">Version : ' + esc(ch.formUsed) + '</span>' : '') +
      (ch.refSectionUsed ? '<span class="op4-badge-ref">Réf. img : ' + esc(ch.refSectionUsed) + '</span>' : '') +
      '</div>' +
      '<pre><b>Positif :</b> ' + esc(ch.positive || '(vide)') + '\\n<b>Négatif :</b> ' + esc(ch.negative || '(vide)') + '</pre>' +
      '</div>'
    ).join('');

    const fullCopy = formatPromptForCopy(meta);

    modal.innerHTML =
      '<div class="op4-modal-sheet">' +
      '<div class="op4-modal-head"><div><h3>Prompt utilisé</h3><div class="op4-sub">' + esc(meta.model) + ' · ' + esc(meta.ratio) + ' · Steps ' + esc(meta.steps) + ' · CFG ' + esc(meta.scale) + ' · Seed ' + esc(meta.seed) + (meta.dateLabel ? ' · ' + esc(meta.dateLabel) : '') + '</div></div><button type="button" class="op4-close-btn" data-close>×</button></div>' +
      '<div class="op4-modal-body">' +
      '<div class="op4-prompt-block"><div class="op4-prompt-block-label">Main prompt (base_caption)</div><pre>' + esc(meta.mainPrompt) + '</pre></div>' +
      '<div class="op4-prompt-block"><div class="op4-prompt-block-label">Main négatif</div><pre>' + esc(meta.mainNegative) + '</pre></div>' +
      charBlocks +
      '</div>' +
      '<div class="op4-modal-foot">' +
      '<button type="button" class="op4-btn op4-btn-primary" id="op4_copy_prompt">Copier tout</button>' +
      '<button type="button" class="op4-btn" data-close>Fermer</button>' +
      '</div>' +
      '</div>';

    modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
    modal.querySelector('#op4_copy_prompt').onclick = async () => {
      const ok = await copyTextSafe(fullCopy);
      if (globalThis.toastr) {
        if (ok) globalThis.toastr.success('Prompt copié !', 'Opus Pro');
        else globalThis.toastr.error('Copie impossible sur cet appareil.', 'Opus Pro');
      }
    };
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    isolateModalEvents(modal);
    document.body.appendChild(modal);
  }

  // -------------------------------------------------------------------------
  // 6. ÉDITEUR DE FICHE PERSONNAGE (CLIQUABLE POUR PERSONA, BOT & NPCS)
  // -------------------------------------------------------------------------
  async function analyzeCharacterSheetDeep(payload) {
    if (!state.proxyUrl || !state.proxyKey || !state.proxyModel) {
      throw new Error('Configure d’abord ton proxy séparé dans l’onglet Proxy (URL, clé API et modèle).');
    }

    const sysPrompt =
      'You are an expert analyst of fictional characters from anime, manga, animated series, cartoons, comics, video games, movies, and TV shows.\\n' +
      'Analyze the character sheet carefully and decide whether the character comes from a known franchise/work or is an original character (OC).\\n' +
      'Note: the text may accidentally mention more than one character (e.g. a user persona + a bot). Focus ONLY on the target character name given.\\n' +
      'Return ONLY ONE valid JSON object (no markdown fences, no commentary):\\n' +
      '{\\n' +
      '  "is_known": true,\\n' +
      '  "origin": "known_anime_game",\\n' +
      '  "series": "Exact franchise name (or empty string if OC)",\\n' +
      '  "canonicalTag": "Danbooru tag if anime/manga/animated series/game/comic, e.g. husk (hazbin hotel), else empty string",\\n' +
      '  "genderTag": "1boy or 1girl or 1other",\\n' +
      '  "appearanceTags": "comma-separated visual Danbooru tags: species/build/fur or skin color/hair/ears/wings/tail/eyes/sclera/markings/facial features",\\n' +
      '  "defaultHairstyle": "short hairstyle tag if applicable, else empty string",\\n' +
      '  "outfitTags": "signature outfit tags",\\n' +
      '  "hairColorGroup": "single dominant hair or fur color group if obvious, else empty string",\\n' +
      '  "extraNegatives": "ONLY character-specific drift negatives (e.g. human, wrong eye/hair/fur color). NEVER quality tags or bad hands.",\\n' +
      '  "confidence_note": "1 short French sentence explaining the identified work/origin"\\n' +
      '}\\n' +
      'Rules for "origin":\\n' +
      '- "known_anime_game": anime, manga, animated TV series (e.g. Hazbin Hotel, Helluva Boss, Arcane), cartoons, comics, video games.\\n' +
      '- "live_action": live-action movie or TV series (set "series", keep "canonicalTag" EMPTY, put detailed visual traits in appearanceTags).\\n' +
      '- "oc": truly original character with no known franchise.';

    const parts = [
      'Target character name: ' + (payload.name || '(unknown)'),
      payload.aliases ? 'Aliases: ' + payload.aliases : '',
      payload.roleLabel ? 'Role: ' + payload.roleLabel : '',
      payload.cardTags ? 'SillyTavern card tags: ' + payload.cardTags : '',
      payload.description ? 'Full description:\\n' + payload.description.slice(0, 6000) : '',
      payload.currentPos ? 'Existing visual tags:\\n' + payload.currentPos : '',
    ].filter(Boolean).join('\\n\\n');

    const res = await callProxyLLM([
      { role: 'system', content: sysPrompt },
      { role: 'user', content: parts },
    ]);

    const match = res.text.match(/\\{[\\s\\S]*\\}/);
    if (!match) throw new Error('Réponse du proxy invalide (aucun JSON détecté).');
    return JSON.parse(match[0]);
  }

  function openCharacterEditor(charId, prefillName = '') {
    document.querySelector('.op4-modal')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    let ch = charId ? state.characters.find(c => c.id === charId) : null;
    const isNew = !ch;
    if (!ch) {
      const curBot = getCurrentBotContext();
      ch = {
        id: 'npc-' + Date.now(),
        role: 'npc',
        botKey: curBot.isInChat ? curBot.botKey : '',
        name: prefillName || '',
        aliases: prefillName || '',
        origin: 'known_anime_game',
        series: '',
        canonicalTag: '',
        genderTag: '1girl',
        appearanceTags: '',
        defaultHairstyle: 'loose hair, natural bangs',
        outfitTags: '',
        extraNegatives: '',
        hairColorGroup: '',
        skinColorTag: '',
        customX: null,
        preciseRefEnabled: false,
        preciseRefStrength: 0.85,
        preciseRefFidelity: 0.85,
        preciseRefDataUrl: '',
        alwaysSend: false,
        sourceDesc: '',
        forms: [],
      };
    }

    const modal = document.createElement('div');
    modal.className = 'op4-modal';
    const closeModal = () => removeModalSafely(modal, wasExtOpen);
    const roleLabel = ch.role === 'user' ? 'Mon Persona' : ch.role === 'bot' ? 'Bot actuel' : 'NPC';
    const canReloadFromST = ch.role === 'user' || ch.role === 'bot';

    modal.innerHTML =
      '<div class="op4-modal-sheet">' +
      '<div class="op4-modal-head"><div><h3>' + (isNew ? 'Nouveau personnage' : esc(ch.name)) + '</h3><div class="op4-sub">' + esc(roleLabel) + ' — Fiche de base &amp; versions</div></div><button type="button" class="op4-close-btn" data-close>×</button></div>' +
      '<div class="op4-modal-body">' +
      '<div class="op4-prompt-block">' +
      '<div class="op4-prompt-head-row">' +
      '<div class="op4-prompt-block-label">Description détectée dans SillyTavern (modifiable)</div>' +
      (canReloadFromST ? '<div style="display:flex;gap:6px;"><button type="button" id="op4_ce_reload_src" class="op4-mini-btn">Recharger ST</button><button type="button" id="op4_ce_reset_src" class="op4-mini-btn">Réinitialiser</button></div>' : '') +
      '</div>' +
      '<textarea id="op4_ce_source_desc" class="op4-textarea op4-source-desc" placeholder="Colle ou modifie ici la fiche complète du personnage (rien n’est coupé)…">' + esc(ch.sourceDesc || '') + '</textarea>' +
      '</div>' +
      '<button type="button" id="op4_ce_analyze" class="op4-btn op4-btn-analyze op4-btn-full">Analyser la fiche en profondeur (série / film / jeu)</button>' +
      '<div class="op4-hint" style="margin-top:-4px;">Appuie seulement si ce perso vient d’une série, un film, un anime ou un jeu. Ignore ce bouton pour un OC original.</div>' +
      '<div id="op4_ce_ai_status" class="op4-ce-status" style="display:none;"></div>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Nom</span><input id="op4_ce_name" class="op4-input" value="' + esc(ch.name) + '" /></label>' +
      '<label class="op4-field"><span>Alias</span><input id="op4_ce_aliases" class="op4-input" value="' + esc(ch.aliases) + '" placeholder="surnoms..." /></label>' +
      '</div>' +
      '<label class="op4-field"><span>Type de personnage</span><select id="op4_ce_origin" class="op4-select">' +
      '<option value="known_anime_game" ' + (ch.origin === 'known_anime_game' ? 'selected' : '') + '>Connu (Anime / Manga / Jeu — tag canonique)</option>' +
      '<option value="oc" ' + (ch.origin === 'oc' ? 'selected' : '') + '>Original (OC — description visuelle uniquement)</option>' +
      '<option value="live_action" ' + (ch.origin === 'live_action' ? 'selected' : '') + '>Film / Série / Célébrité (sans nom en tag)</option>' +
      '</select></label>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Série / Univers (si connu)</span><input id="op4_ce_series" class="op4-input" value="' + esc(ch.series || '') + '" placeholder="ex: jujutsu kaisen" /></label>' +
      '<label class="op4-field"><span>Tag Danbooru canonique</span><input id="op4_ce_canon" class="op4-input op4-mono" value="' + esc(ch.canonicalTag || '') + '" placeholder="ex: gojo satoru" /></label>' +
      '</div>' +
      '<label class="op4-field"><span>Prompt POSITIF de base (apparence normale)</span><textarea id="op4_ce_pos" class="op4-textarea op4-mono" placeholder="1girl, olive skin, amber eyes, long dark brown hair...">' + esc(ch.appearanceTags || '') + '</textarea></label>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Coiffure par défaut</span><input id="op4_ce_hair" class="op4-input op4-mono" placeholder="(facultatif)" value="' + esc(ch.defaultHairstyle || '') + '" /></label>' +
      '<label class="op4-field"><span>Tenue par défaut</span><input id="op4_ce_outfit" class="op4-input op4-mono" placeholder="(facultatif)" value="' + esc(ch.outfitTags || '') + '" /></label>' +
      '</div>' +
      '<div class="op4-hint" style="margin-top:-6px;">Tu peux laisser la tenue par défaut vide si ton perso change souvent de vêtements : Opus Pro lit les 12 derniers messages du RP pour savoir ce qu’il porte vraiment.</div>' +
      '<label class="op4-field"><span>Prompt NÉGATIF de base (Undesired NovelAI)</span><textarea id="op4_ce_neg" class="op4-textarea op4-mono" placeholder="ex: blonde hair, blue eyes (jamais bad hands ici)">' + esc(ch.extraNegatives || '') + '</textarea></label>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Couleur cheveux (anti-bavure)</span><input id="op4_ce_hcolor" class="op4-input op4-mono" value="' + esc(ch.hairColorGroup || '') + '" placeholder="ex: brown hair" /></label>' +
      '<label class="op4-field"><span>Position X par défaut</span><select id="op4_ce_x" class="op4-select">' +
      '<option value="" ' + (ch.customX === null || ch.customX === undefined || ch.customX === '' ? 'selected' : '') + '>Auto (espacement intelligent)</option>' +
      '<option value="0.22" ' + (String(ch.customX) === '0.22' ? 'selected' : '') + '>Gauche (0.22)</option>' +
      '<option value="0.32" ' + (String(ch.customX) === '0.32' ? 'selected' : '') + '>Mi-gauche (0.32)</option>' +
      '<option value="0.5" ' + (String(ch.customX) === '0.5' ? 'selected' : '') + '>Centre (0.50)</option>' +
      '<option value="0.68" ' + (String(ch.customX) === '0.68' ? 'selected' : '') + '>Mi-droite (0.68)</option>' +
      '<option value="0.78" ' + (String(ch.customX) === '0.78' ? 'selected' : '') + '>Droite (0.78)</option>' +
      '</select></label>' +
      '</div>' +
      '<label class="op4-check"><input type="checkbox" id="op4_ce_always" ' + (ch.alwaysSend ? 'checked' : '') + ' /><span>Inclure automatiquement ce perso même sans mention du nom</span></label>' +

      '<div class="op4-form-box">' +
      '<div class="op4-prompt-head-row"><div class="op4-prompt-block-label">Versions &amp; Transformations (Humain, Chat, Démon…)</div><span class="op4-sub" id="op4_ce_forms_count">0 version</span></div>' +
      '<div class="op4-hint">Crée autant de versions que tu veux pour <b>' + esc(ch.name || 'ce personnage') + '</b>. Chaque version a son propre <b>texte</b> (0 Anlas) et le modèle choisit automatiquement la bonne d’après le RP. L’option image de référence reste cachée tant que tu ne cliques pas dessus.</div>' +
      '<div class="op4-ref-create-row">' +
      '<input id="op4_ce_form_new_name" class="op4-input" placeholder="Nom (ex: Chat, Humain, Transformation)" />' +
      '<button type="button" id="op4_ce_form_add" class="op4-btn op4-btn-sm op4-btn-primary">+ Ajouter</button>' +
      '</div>' +
      '<div id="op4_ce_forms_list" style="display:flex;flex-direction:column;gap:8px;"></div>' +
      '</div>' +

      '<button type="button" id="op4_ce_refs_toggle" class="op4-btn op4-btn-quiet op4-btn-full">Utiliser une image de référence (fiche de base)</button>' +
      '<div class="op4-ref-box" id="op4_ce_refs_root" style="display:none;">' +
      '<div class="op4-prompt-head-row"><div class="op4-prompt-block-label">Image de référence — Fiche de base</div><div style="display:flex;align-items:center;gap:6px;"><span class="op4-sub" id="op4_ce_ref_count"></span><button type="button" id="op4_ce_refs_hide" class="op4-mini-btn">Masquer</button></div></div>' +
      '<div class="op4-hint">Utilisé uniquement quand le personnage est dans sa <b>forme de base</b> (pas une transformation ci-dessus). Seule l’image <b>active</b> est envoyée (+5 Anlas).</div>' +
      '<label class="op4-field"><span>Mode global des images de référence</span><select id="op4_ce_global_mode" class="op4-select">' +
      '<option value="tags_only" ' + (state.settings.referenceMode !== 'multi_precise' ? 'selected' : '') + '>Texte uniquement (0 Anlas — coupe toutes les images)</option>' +
      '<option value="multi_precise" ' + (state.settings.referenceMode === 'multi_precise' ? 'selected' : '') + '>Autoriser les images actives (+5 Anlas / réf.)</option>' +
      '</select></label>' +
      '<label class="op4-check"><input type="checkbox" id="op4_ce_ref_on" /><span>Envoyer l’image active de la fiche de base</span></label>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Type</span><select id="op4_ce_ref_type" class="op4-select">' +
      '<option value="character">Personnage</option>' +
      '<option value="character&style">Personnage + style</option>' +
      '</select></label>' +
      '<label class="op4-field"><span>Par défaut</span><select id="op4_ce_ref_default" class="op4-select"></select></label>' +
      '</div>' +
      '<div class="op4-ref-slider-row"><span>Force</span><input type="range" id="op4_ce_ref_str" min="0.1" max="1" step="0.05" value="0.85" /><span id="op4_ce_ref_str_v" class="op4-mono">0.85</span></div>' +
      '<div class="op4-ref-slider-row"><span>Fidélité</span><input type="range" id="op4_ce_ref_fid" min="0" max="1" step="0.05" value="0.85" /><span id="op4_ce_ref_fid_v" class="op4-mono">0.85</span></div>' +
      '<div class="op4-ref-create-row">' +
      '<input id="op4_ce_sec_new_name" class="op4-input" placeholder="Dossier d’images de base (facultatif)" />' +
      '<button type="button" id="op4_ce_sec_add" class="op4-btn op4-btn-sm op4-btn-primary">+ Créer</button>' +
      '</div>' +
      '<div id="op4_ce_sections_list" style="display:flex;flex-direction:column;gap:8px;"></div>' +
      '</div>' +
      '</div>' +
      '<div class="op4-modal-foot">' +
      (ch.role === 'npc' && !isNew ? '<button type="button" id="op4_ce_del" class="op4-btn op4-btn-danger">Supprimer</button>' : '<button type="button" class="op4-btn" data-close>Annuler</button>') +
      '<button type="button" id="op4_ce_save" class="op4-btn op4-btn-primary">Enregistrer</button>' +
      '</div>' +
      '</div>';

    let forms = Array.isArray(ch.forms) ? structuredClone(ch.forms) : [];
    const openFormRefIds = new Set();
    let refCfg = structuredClone(getCharRefConfigSync(ch));
    let refDirty = false;

    const refsRootEl = modal.querySelector('#op4_ce_refs_root');
    const refsToggleBtn = modal.querySelector('#op4_ce_refs_toggle');
    const refsHideBtn = modal.querySelector('#op4_ce_refs_hide');
    const globalModeEl = modal.querySelector('#op4_ce_global_mode');
    const updateRefToggleLabel = () => {
      if (!refsToggleBtn) return;
      const n = countCharRefImages(refCfg);
      refsToggleBtn.textContent = refCfg.enabled && n > 0
        ? 'Gérer l’image de référence (base : ' + n + ')'
        : 'Utiliser une image de référence (fiche de base)';
    };
    const showRefsBox = (show) => {
      if (refsRootEl) refsRootEl.style.display = show ? 'flex' : 'none';
      if (refsToggleBtn) refsToggleBtn.style.display = show ? 'none' : 'inline-flex';
      updateRefToggleLabel();
    };
    refsToggleBtn?.addEventListener('click', () => showRefsBox(true));
    refsHideBtn?.addEventListener('click', () => showRefsBox(false));
    showRefsBox(false);
    let detectedGenderTag = ch.genderTag || '';
    const aiStatusEl = modal.querySelector('#op4_ce_ai_status');
    const setAiStatus = (kind, msg) => {
      if (!aiStatusEl) return;
      aiStatusEl.className = 'op4-ce-status ' + kind;
      aiStatusEl.textContent = msg;
      aiStatusEl.style.display = 'block';
    };

    const refOnEl = modal.querySelector('#op4_ce_ref_on');
    const refTypeEl = modal.querySelector('#op4_ce_ref_type');
    const refDefaultEl = modal.querySelector('#op4_ce_ref_default');
    const refStrEl = modal.querySelector('#op4_ce_ref_str');
    const refStrValEl = modal.querySelector('#op4_ce_ref_str_v');
    const refFidEl = modal.querySelector('#op4_ce_ref_fid');
    const refFidValEl = modal.querySelector('#op4_ce_ref_fid_v');
    const refCountEl = modal.querySelector('#op4_ce_ref_count');
    const secListEl = modal.querySelector('#op4_ce_sections_list');
    const newSecNameEl = modal.querySelector('#op4_ce_sec_new_name');
    const formsCountEl = modal.querySelector('#op4_ce_forms_count');
    const formsListEl = modal.querySelector('#op4_ce_forms_list');
    const newFormNameEl = modal.querySelector('#op4_ce_form_new_name');

    const ensureSectionForForm = (form) => {
      refCfg.sections = Array.isArray(refCfg.sections) ? refCfg.sections : [];
      const fn = String(form.name || '').trim().toLowerCase();
      let sec = refCfg.sections.find(s => s.id === form.id) ||
        refCfg.sections.find(s => fn && String(s.name || '').trim().toLowerCase() === fn);
      if (!sec) {
        sec = {
          id: form.id,
          name: form.name || 'Version',
          activeImageId: '',
          images: [],
          refType: refCfg.refType || 'character',
          strength: Number(refCfg.strength ?? 0.85),
          fidelity: Number(refCfg.fidelity ?? 0.85),
        };
        refCfg.sections.push(sec);
      } else {
        sec.id = form.id;
        sec.name = form.name || sec.name || 'Version';
      }
      return sec;
    };

    const getSectionForFormReadonly = (form) => {
      const fn = String(form.name || '').trim().toLowerCase();
      return (refCfg.sections || []).find(s => s.id === form.id) ||
        (refCfg.sections || []).find(s => fn && String(s.name || '').trim().toLowerCase() === fn) ||
        null;
    };

    const renderForms = () => {
      if (!formsListEl) return;
      if (formsCountEl) {
        formsCountEl.textContent = forms.length + ' version' + (forms.length > 1 ? 's' : '');
      }
      if (forms.length === 0) {
        formsListEl.innerHTML = '<div class="op4-ref-empty">Aucune version créée pour l’instant. Tape par exemple <b>Chat</b> ou <b>Humain</b> au-dessus puis appuie sur <b>+ Ajouter</b>.</div>';
        return;
      }

      formsListEl.innerHTML = forms.map((f) => {
        const sec = getSectionForFormReadonly(f);
        const imgs = Array.isArray(sec?.images) ? sec.images : [];
        const activeId = sec?.activeImageId || imgs[0]?.id || '';
        const refOpen = openFormRefIds.has(f.id);
        const refStr = Number.isFinite(Number(sec?.strength)) ? Number(sec.strength) : Number(refCfg.strength ?? 0.85);
        const refFid = Number.isFinite(Number(sec?.fidelity)) ? Number(sec.fidelity) : Number(refCfg.fidelity ?? 0.85);
        const refType = (sec?.refType || refCfg.refType) === 'character&style' ? 'character&style' : 'character';

        const thumbs = imgs.length
          ? '<div class="op4-ref-grid">' + imgs.map(im => {
              const isAct = im.id === activeId;
              return '<div class="op4-ref-thumb ' + (isAct ? 'is-active' : '') + '" data-form-thumb="' + esc(f.id) + '" data-img-id="' + esc(im.id) + '">' +
                '<img src="' + esc(im.dataUrl) + '" alt="" />' +
                (isAct ? '<span class="op4-ref-active-pill">Active</span>' : '') +
                '<button type="button" class="op4-ref-del" data-form-del-img="' + esc(im.id) + '" data-form-id="' + esc(f.id) + '" title="Supprimer cette image">×</button>' +
                '</div>';
            }).join('') + '</div>'
          : '<div class="op4-ref-empty">Aucune image importée pour « ' + esc(f.name) + ' ». Appuie sur <b>+ Importer</b> pour ajouter une ou plusieurs images.</div>';

        const refBtnLabel = f.useRefImage && imgs.length > 0
          ? 'Image de référence active (' + imgs.length + ') — Gérer'
          : (imgs.length > 0 ? 'Image de référence (' + imgs.length + ' enregistrée(s))' : 'Ajouter une image de référence (facultatif)');

        return '<div class="op4-form-card" data-form-card="' + esc(f.id) + '">' +
          '<div class="op4-form-head">' +
          '<input type="text" class="op4-input" data-form-field="name" data-form-id="' + esc(f.id) + '" value="' + esc(f.name || '') + '" placeholder="Nom (ex: Chat, Humain)" />' +
          '<select class="op4-select" data-form-field="replaceBase" data-form-id="' + esc(f.id) + '">' +
          '<option value="replace" ' + (f.replaceBase !== false ? 'selected' : '') + '>Remplace la fiche de base</option>' +
          '<option value="add" ' + (f.replaceBase === false ? 'selected' : '') + '>S’ajoute à la fiche de base</option>' +
          '</select>' +
          '<button type="button" class="op4-btn op4-btn-sm op4-btn-danger" data-del-form="' + esc(f.id) + '">Suppr.</button>' +
          '</div>' +
          '<label class="op4-field"><span>Quand le modèle doit choisir cette version</span><input class="op4-input" data-form-field="whenHint" data-form-id="' + esc(f.id) + '" value="' + esc(f.whenHint || '') + '" placeholder="ex: quand il est transformé en chat / forme humaine" /></label>' +
          '<label class="op4-field"><span>Prompt POSITIF de cette version (texte — 0 Anlas)</span><textarea class="op4-textarea op4-mono" data-form-field="positiveTags" data-form-id="' + esc(f.id) + '" placeholder="ex: black cat, quadruped, yellow eyes, furry, cat tail...">' + esc(f.positiveTags || '') + '</textarea></label>' +
          '<div class="op4-grid2">' +
          '<label class="op4-field"><span>Coiffure (facultatif)</span><input class="op4-input op4-mono" data-form-field="hairstyle" data-form-id="' + esc(f.id) + '" value="' + esc(f.hairstyle || '') + '" placeholder="(laisser vide si sans)" /></label>' +
          '<label class="op4-field"><span>Tenue (facultatif)</span><input class="op4-input op4-mono" data-form-field="outfitTags" data-form-id="' + esc(f.id) + '" value="' + esc(f.outfitTags || '') + '" placeholder="(laisser vide si nu/animal)" /></label>' +
          '</div>' +
          '<label class="op4-field"><span>Prompt NÉGATIF de cette version (Undesired)</span><textarea class="op4-textarea op4-mono" data-form-field="negativeTags" data-form-id="' + esc(f.id) + '" placeholder="ex: human, 1boy, bipedal, clothes, suit">' + esc(f.negativeTags || '') + '</textarea></label>' +
          (refOpen
            ? ''
            : '<button type="button" class="op4-btn op4-btn-sm op4-btn-soft op4-btn-full" data-toggle-form-ref="' + esc(f.id) + '">' + refBtnLabel + '</button>') +
          '<div class="op4-ref-box" data-form-ref-box="' + esc(f.id) + '" style="display:' + (refOpen ? 'flex' : 'none') + ';">' +
          '<div class="op4-prompt-head-row"><div class="op4-prompt-block-label">Image de réf. — ' + esc(f.name || 'Version') + '</div><div style="display:flex;align-items:center;gap:6px;"><label class="op4-ref-upload-label">+ Importer<input type="file" accept="image/*" multiple data-form-upload="' + esc(f.id) + '" style="display:none;" /></label><button type="button" class="op4-mini-btn" data-hide-form-ref="' + esc(f.id) + '">Masquer</button></div></div>' +
          '<label class="op4-check"><input type="checkbox" data-form-use-ref="' + esc(f.id) + '" ' + (f.useRefImage ? 'checked' : '') + ' /><span>Envoyer l’image active à NovelAI (+5 Anlas) — sinon 0 Anlas texte</span></label>' +
          '<div class="op4-grid2">' +
          '<label class="op4-field"><span>Type</span><select class="op4-select" data-form-ref-type="' + esc(f.id) + '"><option value="character" ' + (refType === 'character' ? 'selected' : '') + '>Personnage</option><option value="character&style" ' + (refType === 'character&style' ? 'selected' : '') + '>Personnage + style</option></select></label>' +
          '<div class="op4-hint" style="align-self:center;">Touche une miniature pour la choisir comme <b>Active</b> sans supprimer les autres.</div>' +
          '</div>' +
          '<div class="op4-ref-slider-row"><span>Force</span><input type="range" min="0.1" max="1" step="0.05" value="' + refStr + '" data-form-ref-str="' + esc(f.id) + '" /><span class="op4-mono" data-form-ref-str-v="' + esc(f.id) + '">' + refStr.toFixed(2) + '</span></div>' +
          '<div class="op4-ref-slider-row"><span>Fidélité</span><input type="range" min="0" max="1" step="0.05" value="' + refFid + '" data-form-ref-fid="' + esc(f.id) + '" /><span class="op4-mono" data-form-ref-fid-v="' + esc(f.id) + '">' + refFid.toFixed(2) + '</span></div>' +
          thumbs +
          '</div>' +
          '</div>';
      }).join('');

      // Bind form text fields
      formsListEl.querySelectorAll('[data-form-field]').forEach(el => {
        const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(eventName, () => {
          const fid = el.getAttribute('data-form-id');
          const field = el.getAttribute('data-form-field');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          if (field === 'replaceBase') {
            form.replaceBase = el.value !== 'add';
          } else {
            form[field] = el.value;
            if (field === 'name') {
              const sec = getSectionForFormReadonly(form);
              if (sec) sec.name = el.value.trim() || 'Version';
            }
          }
        });
      });

      // Bind open/hide form reference drawer (hidden by default!)
      formsListEl.querySelectorAll('[data-toggle-form-ref]').forEach(btn => {
        btn.addEventListener('click', () => {
          const fid = btn.getAttribute('data-toggle-form-ref');
          if (fid) {
            openFormRefIds.add(fid);
            renderForms();
          }
        });
      });
      formsListEl.querySelectorAll('[data-hide-form-ref]').forEach(btn => {
        btn.addEventListener('click', () => {
          const fid = btn.getAttribute('data-hide-form-ref');
          if (fid) {
            openFormRefIds.delete(fid);
            renderForms();
          }
        });
      });

      // Bind per-form ref toggle & sliders
      formsListEl.querySelectorAll('[data-form-use-ref]').forEach(chk => {
        chk.addEventListener('change', () => {
          const fid = chk.getAttribute('data-form-use-ref');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          refDirty = true;
          form.useRefImage = chk.checked;
          if (chk.checked && globalModeEl) {
            globalModeEl.value = 'multi_precise';
            state.settings.referenceMode = 'multi_precise';
          }
          renderForms();
        });
      });
      formsListEl.querySelectorAll('[data-form-ref-type]').forEach(sel => {
        sel.addEventListener('change', () => {
          const fid = sel.getAttribute('data-form-ref-type');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          sec.refType = sel.value === 'character&style' ? 'character&style' : 'character';
        });
      });
      formsListEl.querySelectorAll('[data-form-ref-str]').forEach(rng => {
        rng.addEventListener('input', () => {
          const fid = rng.getAttribute('data-form-ref-str');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          sec.strength = Number(rng.value);
          const lbl = formsListEl.querySelector('[data-form-ref-str-v="' + fid + '"]');
          if (lbl) lbl.textContent = sec.strength.toFixed(2);
        });
      });
      formsListEl.querySelectorAll('[data-form-ref-fid]').forEach(rng => {
        rng.addEventListener('input', () => {
          const fid = rng.getAttribute('data-form-ref-fid');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          sec.fidelity = Number(rng.value);
          const lbl = formsListEl.querySelector('[data-form-ref-fid-v="' + fid + '"]');
          if (lbl) lbl.textContent = sec.fidelity.toFixed(2);
        });
      });

      // Bind upload multiple images to a specific version
      formsListEl.querySelectorAll('[data-form-upload]').forEach(fileInp => {
        fileInp.addEventListener('change', async (ev) => {
          const fid = fileInp.getAttribute('data-form-upload');
          const form = forms.find(x => x.id === fid);
          const files = Array.from(ev.target.files || []);
          if (!form || !files.length) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          for (const file of files) {
            await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  const id = 'refimg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
                  sec.images = Array.isArray(sec.images) ? sec.images : [];
                  sec.images.push({ id, dataUrl: reader.result, addedAt: formatFrDateTime(Date.now()) });
                  if (!sec.activeImageId) sec.activeImageId = id;
                }
                resolve(null);
              };
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(file);
            });
          }
          form.useRefImage = true;
          if (globalModeEl) {
            globalModeEl.value = 'multi_precise';
            state.settings.referenceMode = 'multi_precise';
          }
          openFormRefIds.add(form.id);
          renderForms();
          renderRefSections();
        });
      });

      // Bind choose active image on version thumbnail
      formsListEl.querySelectorAll('[data-form-thumb]').forEach(tile => {
        tile.addEventListener('click', (ev) => {
          if (ev.target.closest('[data-form-del-img]')) return;
          const fid = tile.getAttribute('data-form-thumb');
          const iid = tile.getAttribute('data-img-id');
          const form = forms.find(x => x.id === fid);
          if (!form || !iid) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          sec.activeImageId = iid;
          renderForms();
          renderRefSections();
        });
      });

      // Bind delete single image from version (2-tap safe)
      formsListEl.querySelectorAll('[data-form-del-img]').forEach(btn => {
        let armed = false;
        let t = null;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (!armed) {
            armed = true;
            btn.classList.add('armed');
            btn.textContent = 'OK?';
            t = setTimeout(() => { armed = false; btn.classList.remove('armed'); btn.textContent = '×'; }, 3000);
            return;
          }
          clearTimeout(t);
          refDirty = true;
          const fid = btn.getAttribute('data-form-id');
          const iid = btn.getAttribute('data-form-del-img');
          const form = forms.find(x => x.id === fid);
          const sec = form ? getSectionForFormReadonly(form) : null;
          if (!sec) return;
          sec.images = (sec.images || []).filter(im => im.id !== iid);
          if (sec.activeImageId === iid) sec.activeImageId = sec.images[0]?.id || '';
          renderForms();
          renderRefSections();
        });
      });

      // Bind delete version (2-tap safe)
      formsListEl.querySelectorAll('[data-del-form]').forEach(btn => {
        let armed = false;
        let t = null;
        btn.addEventListener('click', () => {
          if (!armed) {
            armed = true;
            btn.classList.add('op4-btn-del-confirm');
            btn.textContent = 'Confirmer ?';
            t = setTimeout(() => { armed = false; btn.classList.remove('op4-btn-del-confirm'); btn.textContent = 'Suppr.'; }, 3000);
            return;
          }
          clearTimeout(t);
          refDirty = true;
          const fid = btn.getAttribute('data-del-form');
          forms = forms.filter(x => x.id !== fid);
          openFormRefIds.delete(fid);
          refCfg.sections = (refCfg.sections || []).filter(s => s.id !== fid);
          if (refCfg.defaultSectionId === fid) refCfg.defaultSectionId = 'auto';
          renderForms();
          renderRefSections();
        });
      });
    };

    const syncRefControlsFromCfg = () => {
      if (refOnEl) refOnEl.checked = Boolean(refCfg.enabled);
      if (refTypeEl) refTypeEl.value = refCfg.refType === 'character&style' ? 'character&style' : 'character';
      if (refStrEl) refStrEl.value = String(refCfg.strength ?? 0.85);
      if (refStrValEl) refStrValEl.textContent = Number(refCfg.strength ?? 0.85).toFixed(2);
      if (refFidEl) refFidEl.value = String(refCfg.fidelity ?? 0.85);
      if (refFidValEl) refFidValEl.textContent = Number(refCfg.fidelity ?? 0.85).toFixed(2);
    };

    const renderRefDefaultSelect = () => {
      if (!refDefaultEl) return;
      const opts = [
        '<option value="auto" ' + (refCfg.defaultSectionId === 'auto' || !refCfg.defaultSectionId ? 'selected' : '') + '>Auto (choisi par le modèle)</option>',
        '<option value="none" ' + (refCfg.defaultSectionId === 'none' ? 'selected' : '') + '>Texte uniquement (aucune)</option>',
        ...(refCfg.sections || []).map(sec =>
          '<option value="' + esc(sec.id) + '" ' + (refCfg.defaultSectionId === sec.id ? 'selected' : '') + '>Forcer : ' + esc(sec.name || 'Section') + '</option>'
        ),
      ];
      refDefaultEl.innerHTML = opts.join('');
    };

    const renderRefSections = () => {
      if (!secListEl) return;
      const totalImgs = countCharRefImages(refCfg);
      if (refCountEl) refCountEl.textContent = (refCfg.sections || []).length + ' dossier(s) · ' + totalImgs + ' img';
      renderRefDefaultSelect();

      if (!refCfg.sections || refCfg.sections.length === 0) {
        secListEl.innerHTML = '<div class="op4-ref-empty">Aucune image de base importée. Crée un dossier ci-dessus ou importe dans une version.</div>';
        return;
      }

      secListEl.innerHTML = refCfg.sections.map((sec) => {
        const imgs = Array.isArray(sec.images) ? sec.images : [];
        const activeId = sec.activeImageId || imgs[0]?.id || '';
        const thumbs = imgs.length
          ? '<div class="op4-ref-grid">' + imgs.map(im => {
              const isAct = im.id === activeId;
              return '<div class="op4-ref-thumb ' + (isAct ? 'is-active' : '') + '" data-sec-id="' + esc(sec.id) + '" data-img-id="' + esc(im.id) + '">' +
                '<img src="' + esc(im.dataUrl) + '" alt="" />' +
                (isAct ? '<span class="op4-ref-active-pill">Active</span>' : '') +
                '<button type="button" class="op4-ref-del" data-del-img="' + esc(im.id) + '" data-sec-id="' + esc(sec.id) + '" title="Supprimer cette image">×</button>' +
                '</div>';
            }).join('') + '</div>'
          : '<div class="op4-ref-empty">Aucune image ici. Appuie sur « + Importer » pour ajouter une ou plusieurs images.</div>';

        return '<div class="op4-ref-section-card" data-card-sec="' + esc(sec.id) + '">' +
          '<div class="op4-ref-section-head">' +
          '<input type="text" class="op4-ref-section-name" data-rename-sec="' + esc(sec.id) + '" value="' + esc(sec.name || '') + '" placeholder="Nom du dossier" />' +
          '<label class="op4-ref-upload-label">+ Importer<input type="file" accept="image/*" multiple data-upload-sec="' + esc(sec.id) + '" style="display:none;" /></label>' +
          '<button type="button" class="op4-btn op4-btn-sm op4-btn-quiet" data-del-sec="' + esc(sec.id) + '">Suppr.</button>' +
          '</div>' +
          thumbs +
          '</div>';
      }).join('');

      // Bind rename
      secListEl.querySelectorAll('[data-rename-sec]').forEach(inp => {
        inp.addEventListener('change', () => {
          refDirty = true;
          const sid = inp.getAttribute('data-rename-sec');
          const sec = refCfg.sections.find(s => s.id === sid);
          if (sec) {
            sec.name = inp.value.trim() || 'Section';
            renderRefDefaultSelect();
          }
        });
      });

      // Bind upload multiple images to section
      secListEl.querySelectorAll('[data-upload-sec]').forEach(fileInp => {
        fileInp.addEventListener('change', async (ev) => {
          const sid = fileInp.getAttribute('data-upload-sec');
          const sec = refCfg.sections.find(s => s.id === sid);
          const files = Array.from(ev.target.files || []);
          if (!sec || !files.length) return;
          refDirty = true;
          for (const file of files) {
            await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  const id = 'refimg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
                  sec.images = Array.isArray(sec.images) ? sec.images : [];
                  sec.images.push({ id, dataUrl: reader.result, addedAt: formatFrDateTime(Date.now()) });
                  if (!sec.activeImageId) sec.activeImageId = id;
                }
                resolve(null);
              };
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(file);
            });
          }
          if (!refCfg.enabled) {
            refCfg.enabled = true;
            if (refOnEl) refOnEl.checked = true;
          }
          if (globalModeEl) {
            globalModeEl.value = 'multi_precise';
            state.settings.referenceMode = 'multi_precise';
          }
          renderRefSections();
          renderForms();
        });
      });

      // Bind select active image (tap thumbnail — keeps all other images!)
      secListEl.querySelectorAll('.op4-ref-thumb').forEach(tile => {
        tile.addEventListener('click', (ev) => {
          if (ev.target.closest('[data-del-img]')) return;
          refDirty = true;
          const sid = tile.getAttribute('data-sec-id');
          const iid = tile.getAttribute('data-img-id');
          const sec = refCfg.sections.find(s => s.id === sid);
          if (sec && iid) {
            sec.activeImageId = iid;
            renderRefSections();
            renderForms();
          }
        });
      });

      // Bind delete single image (2-tap safe)
      secListEl.querySelectorAll('[data-del-img]').forEach(btn => {
        let armed = false;
        let t = null;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (!armed) {
            armed = true;
            btn.classList.add('armed');
            btn.textContent = 'OK?';
            t = setTimeout(() => { armed = false; btn.classList.remove('armed'); btn.textContent = '×'; }, 3000);
            return;
          }
          clearTimeout(t);
          refDirty = true;
          const sid = btn.getAttribute('data-sec-id');
          const iid = btn.getAttribute('data-del-img');
          const sec = refCfg.sections.find(s => s.id === sid);
          if (!sec) return;
          sec.images = (sec.images || []).filter(im => im.id !== iid);
          if (sec.activeImageId === iid) sec.activeImageId = sec.images[0]?.id || '';
          renderRefSections();
          renderForms();
        });
      });

      // Bind delete section (2-tap safe)
      secListEl.querySelectorAll('[data-del-sec]').forEach(btn => {
        let armed = false;
        let t = null;
        btn.addEventListener('click', () => {
          if (!armed) {
            armed = true;
            btn.classList.add('op4-btn-del-confirm');
            btn.textContent = 'Confirmer ?';
            t = setTimeout(() => { armed = false; btn.classList.remove('op4-btn-del-confirm'); btn.textContent = 'Suppr.'; }, 3000);
            return;
          }
          clearTimeout(t);
          refDirty = true;
          const sid = btn.getAttribute('data-del-sec');
          refCfg.sections = (refCfg.sections || []).filter(s => s.id !== sid);
          if (refCfg.defaultSectionId === sid) refCfg.defaultSectionId = 'auto';
          renderRefSections();
          renderForms();
        });
      });
    };

    renderForms();
    syncRefControlsFromCfg();
    renderRefSections();

    // Load fresh from IndexedDB ONLY if user hasn't already edited forms/refs in this open modal
    loadCharRefConfig(ch).then((loaded) => {
      if (refDirty) return;
      refCfg = loaded;
      syncRefControlsFromCfg();
      renderRefSections();
      renderForms();
      updateRefToggleLabel();
    }).catch(() => {});

    refOnEl?.addEventListener('change', () => {
      refDirty = true;
      refCfg.enabled = refOnEl.checked;
      if (refOnEl.checked && globalModeEl) {
        globalModeEl.value = 'multi_precise';
        state.settings.referenceMode = 'multi_precise';
      }
      updateRefToggleLabel();
    });
    refTypeEl?.addEventListener('change', () => { refDirty = true; refCfg.refType = refTypeEl.value; });
    refDefaultEl?.addEventListener('change', () => { refDirty = true; refCfg.defaultSectionId = refDefaultEl.value; });
    refStrEl?.addEventListener('input', () => {
      refDirty = true;
      refCfg.strength = Number(refStrEl.value);
      if (refStrValEl) refStrValEl.textContent = refCfg.strength.toFixed(2);
    });
    refFidEl?.addEventListener('input', () => {
      refDirty = true;
      refCfg.fidelity = Number(refFidEl.value);
      if (refFidValEl) refFidValEl.textContent = refCfg.fidelity.toFixed(2);
    });

    modal.querySelector('#op4_ce_form_add')?.addEventListener('click', () => {
      const label = (newFormNameEl?.value || '').trim();
      const name = label || ('Transformation ' + (forms.length + 1));
      const newForm = {
        id: 'form_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        name,
        whenHint: '',
        replaceBase: true,
        positiveTags: '',
        hairstyle: '',
        outfitTags: '',
        negativeTags: '',
        useRefImage: false,
      };
      forms.push(newForm);
      if (newFormNameEl) newFormNameEl.value = '';
      renderForms();
    });

    modal.querySelector('#op4_ce_sec_add')?.addEventListener('click', () => {
      refDirty = true;
      const label = (newSecNameEl?.value || '').trim();
      const name = label || ('Dossier ' + ((refCfg.sections?.length || 0) + 1));
      refCfg.sections = Array.isArray(refCfg.sections) ? refCfg.sections : [];
      refCfg.sections.push({
        id: 'sec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        name,
        activeImageId: '',
        images: [],
      });
      if (newSecNameEl) newSecNameEl.value = '';
      renderRefSections();
    });

    modal.querySelector('#op4_ce_reload_src')?.addEventListener('click', () => {
      const fresh = getLiveSillyTavernSourceDesc(ch.role);
      const srcEl = modal.querySelector('#op4_ce_source_desc');
      if (!fresh) {
        setAiStatus('info', 'Aucune description trouvée actuellement dans SillyTavern pour ce personnage.');
        return;
      }
      if (srcEl) srcEl.value = fresh;
      setAiStatus('ok', 'Description rechargée depuis SillyTavern (' + fresh.length + ' caractères). Clique sur Enregistrer pour conserver.');
    });

    modal.querySelector('#op4_ce_reset_src')?.addEventListener('click', () => {
      const ctx = getCtx();
      const freshDesc = getLiveSillyTavernSourceDesc(ch.role);
      let liveName = ch.name;
      if (ch.role === 'user') {
        liveName = String(ctx?.name1 || ch.name || 'User').trim();
      } else if (ch.role === 'bot' && ctx) {
        const rawCid = ctx.characterId !== undefined ? ctx.characterId : globalThis.this_chid;
        const charsList = ctx.characters || globalThis.characters;
        const charIndex = Number(rawCid);
        const card = (rawCid !== undefined && rawCid !== null && rawCid !== '' && Number.isInteger(charIndex) && charIndex >= 0) ? charsList?.[charIndex] : null;
        liveName = String(card?.name || ctx.name2 || ch.name || 'Bot').trim();
      }
      modal.querySelector('#op4_ce_name').value = liveName;
      modal.querySelector('#op4_ce_aliases').value = liveName;
      modal.querySelector('#op4_ce_source_desc').value = freshDesc;
      modal.querySelector('#op4_ce_origin').value = 'oc';
      modal.querySelector('#op4_ce_series').value = '';
      modal.querySelector('#op4_ce_canon').value = '';
      modal.querySelector('#op4_ce_pos').value = extractShortVisualHint(freshDesc);
      modal.querySelector('#op4_ce_hair').value = '';
      modal.querySelector('#op4_ce_outfit').value = '';
      modal.querySelector('#op4_ce_neg').value = '';
      modal.querySelector('#op4_ce_hcolor').value = '';
      forms = [];
      renderForms();
      setAiStatus('ok', 'Fiche remise à neuf depuis « ' + liveName + ' ». Clique sur Enregistrer pour valider.');
    });

    const analyzeBtn = modal.querySelector('#op4_ce_analyze');
    analyzeBtn?.addEventListener('click', async () => {
      const ctx = getCtx();
      let cardTags = '';
      if (ch.role === 'bot' && ctx) {
        const rawCid = ctx.characterId !== undefined ? ctx.characterId : globalThis.this_chid;
        const charsList = ctx.characters || globalThis.characters;
        const charIndex = Number(rawCid);
        const card = (
          rawCid !== undefined &&
          rawCid !== null &&
          rawCid !== '' &&
          Number.isInteger(charIndex) &&
          charIndex >= 0 &&
          charsList?.[charIndex]
        ) ? charsList[charIndex] : null;
        const rawTags = card?.tags || card?.data?.tags;
        if (Array.isArray(rawTags)) cardTags = rawTags.join(', ');
      }
      const nameVal = modal.querySelector('#op4_ce_name').value.trim() || ch.name;
      const aliasesVal = modal.querySelector('#op4_ce_aliases').value.trim();
      const descVal = modal.querySelector('#op4_ce_source_desc').value.trim();
      const posVal = modal.querySelector('#op4_ce_pos').value.trim();

      if (!nameVal && !descVal && !posVal) {
        setAiStatus('err', 'Ajoute d’abord un nom ou une description dans la box ci-dessus.');
        return;
      }

      analyzeBtn.disabled = true;
      const oldLabel = analyzeBtn.textContent;
      analyzeBtn.textContent = 'Analyse en cours via le proxy séparé…';
      setAiStatus('info', 'Recherche de la série / du film / du jeu et remplissage automatique…');

      try {
        const parsed = await analyzeCharacterSheetDeep({
          name: nameVal,
          aliases: aliasesVal,
          roleLabel,
          cardTags,
          description: descVal,
          currentPos: posVal,
        });

        if (parsed.origin === 'known_anime_game' || parsed.origin === 'live_action' || parsed.origin === 'oc') {
          modal.querySelector('#op4_ce_origin').value = parsed.origin;
        }
        if (typeof parsed.series === 'string') {
          modal.querySelector('#op4_ce_series').value = parsed.series.trim();
        }
        if (typeof parsed.canonicalTag === 'string') {
          modal.querySelector('#op4_ce_canon').value = parsed.origin === 'known_anime_game' ? parsed.canonicalTag.trim() : '';
        }
        if (parsed.appearanceTags && String(parsed.appearanceTags).trim()) {
          modal.querySelector('#op4_ce_pos').value = String(parsed.appearanceTags).trim();
        }
        if (typeof parsed.defaultHairstyle === 'string') {
          modal.querySelector('#op4_ce_hair').value = parsed.defaultHairstyle.trim();
        }
        if (typeof parsed.outfitTags === 'string' && parsed.outfitTags.trim()) {
          modal.querySelector('#op4_ce_outfit').value = parsed.outfitTags.trim();
        }
        if (typeof parsed.extraNegatives === 'string') {
          modal.querySelector('#op4_ce_neg').value = parsed.extraNegatives.trim();
        }
        if (typeof parsed.hairColorGroup === 'string') {
          modal.querySelector('#op4_ce_hcolor').value = parsed.hairColorGroup.trim();
        }
        if (typeof parsed.genderTag === 'string' && parsed.genderTag.trim()) {
          detectedGenderTag = parsed.genderTag.trim();
        }

        const labelRes = parsed.series
          ? 'Œuvre détectée : ' + parsed.series + (parsed.canonicalTag ? ' (' + parsed.canonicalTag + ')' : '')
          : (parsed.confidence_note || 'Fiche analysée.');
        setAiStatus('ok', labelRes + ' — Vérifie les champs ci-dessous puis appuie sur Enregistrer.');
      } catch (e) {
        setAiStatus('err', e?.message || 'Erreur pendant l’analyse.');
      } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = oldLabel;
      }
    });

    modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
    modal.querySelector('#op4_ce_del')?.addEventListener('click', () => {
      state.characters = state.characters.filter(c => c.id !== ch.id);
      saveState();
      closeModal();
      renderPanel();
    });

    modal.querySelector('#op4_ce_save').onclick = async () => {
      const xRaw = modal.querySelector('#op4_ce_x').value;
      const name = modal.querySelector('#op4_ce_name').value.trim() || ch.name || 'Sans nom';
      const origin = modal.querySelector('#op4_ce_origin').value;
      const series = modal.querySelector('#op4_ce_series').value.trim();
      const sourceDesc = modal.querySelector('#op4_ce_source_desc').value.trim();
      let canonical = modal.querySelector('#op4_ce_canon').value.trim();
      if (origin === 'known_anime_game' && !canonical && name) {
        canonical = [name.toLowerCase(), series.toLowerCase()].filter(Boolean).join(', ');
      }
      const cleanedForms = forms.map((f, idx) => ({
        id: f.id || ('form_' + Date.now() + '_' + idx),
        name: String(f.name || '').trim() || ('Version ' + (idx + 1)),
        whenHint: String(f.whenHint || '').trim(),
        replaceBase: f.replaceBase !== false,
        positiveTags: String(f.positiveTags || '').trim(),
        hairstyle: String(f.hairstyle || '').trim(),
        outfitTags: String(f.outfitTags || '').trim(),
        negativeTags: String(f.negativeTags || '').trim(),
        useRefImage: Boolean(f.useRefImage),
      }));

      // Keep section names in sync with saved forms
      cleanedForms.forEach(f => {
        const sec = (refCfg.sections || []).find(s => s.id === f.id);
        if (sec) sec.name = f.name;
      });

      const globalMode = globalModeEl?.value;
      if (globalMode === 'tags_only' || globalMode === 'multi_precise') {
        state.settings.referenceMode = globalMode;
      }

      const anyFormUsesImage = cleanedForms.some(f => f.useRefImage);
      const updated = {
        ...ch,
        name,
        aliases: modal.querySelector('#op4_ce_aliases').value.trim() || name,
        sourceDesc,
        userEditedSourceDesc: true,
        origin,
        series,
        canonicalTag: origin === 'known_anime_game' ? canonical : '',
        genderTag: detectedGenderTag || ch.genderTag || '1girl',
        appearanceTags: modal.querySelector('#op4_ce_pos').value.trim(),
        defaultHairstyle: modal.querySelector('#op4_ce_hair').value.trim(),
        outfitTags: modal.querySelector('#op4_ce_outfit').value.trim(),
        extraNegatives: modal.querySelector('#op4_ce_neg').value.trim(),
        hairColorGroup: modal.querySelector('#op4_ce_hcolor').value.trim(),
        customX: xRaw === '' ? null : Number(xRaw),
        alwaysSend: modal.querySelector('#op4_ce_always').checked,
        forms: cleanedForms,
        preciseRefEnabled: Boolean(refCfg.enabled || anyFormUsesImage),
        preciseRefStrength: Number(refCfg.strength ?? 0.85),
        preciseRefFidelity: Number(refCfg.fidelity ?? 0.85),
        preciseRefType: refCfg.refType === 'character&style' ? 'character&style' : 'character',
        preciseRefDataUrl: '', // stored safely in IndexedDB char_refs store (keeps localStorage light!)
        userEdited: true,
      };
      if (isNew) state.characters.push(updated);
      else state.characters = state.characters.map(c => c.id === ch.id ? updated : c);

      if (updated.role === 'user' || updated.role === 'bot') {
        const curBot = getCurrentBotContext();
        const pk = updated.profileKey || (updated.role === 'bot' && curBot.isInChat ? curBot.botKey : (updated.role + '::' + slugKey(updated.name)));
        updated.profileKey = pk;
        saveProfileSnapshot(pk, updated);
      }

      // Re-key ref config cleanly if name changed for bot/persona
      refCfg.charKey = getCharRefKey(updated);
      refCfg.enabled = Boolean(refOnEl?.checked);
      refCfg.refType = refTypeEl?.value === 'character&style' ? 'character&style' : 'character';
      refCfg.defaultSectionId = refDefaultEl?.value || 'auto';
      refCfg.strength = Number(refStrEl?.value ?? 0.85);
      refCfg.fidelity = Number(refFidEl?.value ?? 0.85);
      await saveCharRefConfig(refCfg);

      saveState();
      closeModal();
      renderPanel();
      if (globalThis.toastr) globalThis.toastr.success('Fiche enregistrée : ' + name, 'Opus Pro');
    };

    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    isolateModalEvents(modal);
    document.body.appendChild(modal);
  }

  // -------------------------------------------------------------------------
  // 7. DÉTECTION AUTO DES NPC & TRAITEMENT DES MESSAGES
  // -------------------------------------------------------------------------
  function detectUnknownNpcs(text) {
    const known = new Set();
    getActiveCharactersForCurrentBot().forEach(c => {
      known.add(c.name.toLowerCase().trim());
      splitTags(c.aliases).forEach(a => known.add(a.toLowerCase().trim()));
    });
    const out = new Set();
    const re = /(?:nommé[e]?|appelé[e]?|named|called|rejoint)\\s+([A-ZÀ-Ÿ][a-zà-ÿ]{2,18})|(?:^|[\\n*])([A-ZÀ-Ÿ][a-zà-ÿ]{2,18})\\s*(?::|—|\\*\\*)/gm;
    let m;
    while ((m = re.exec(String(text || '')))) {
      const word = (m[1] || m[2] || '').trim();
      if (word && !STOP_WORDS.has(word) && !known.has(word.toLowerCase())) {
        out.add(word);
      }
    }
    return Array.from(out);
  }

  let lastAnalyzedBgKey = '';

  async function analyzeAndMaybeUpdateBackground(messageText, force = false) {
    if (!state.enabled) return { changed: false, reason: 'disabled' };
    if (!force && !state.settings.autoBackgroundEnabled) return { changed: false, reason: 'bg_auto_off' };
    const botCtx = getCurrentBotContext();
    if (!botCtx.isInChat || !botCtx.botKey) return { changed: false, reason: 'not_in_bot' };

    const text = String(messageText || '').trim();
    if (!text) return { changed: false, reason: 'empty' };

    const botBgs = await getBotSavedBackgrounds(botCtx.botKey);
    botSavedBgsCache = botBgs;

    const hasProxy = Boolean(state.proxyUrl && state.proxyKey && state.proxyModel);
    if (hasProxy) {
      const currentDesc = lastBgPreview?.name && lastBgPreview?.botKey === botCtx.botKey
        ? lastBgPreview.name + (lastBgPreview.summary ? ' (' + lastBgPreview.summary + ')' : '')
        : 'none yet';
      const savedLocsList = botBgs.slice(0, 20).map(b =>
        '- "' + String(b.meta?.name || 'Décor') + '"' + (b.meta?.cleanPrompt ? ' [' + String(b.meta.cleanPrompt).slice(0, 90) + ']' : '')
      ).join('\\n');
      const sysPrompt =
        'You analyze roleplay scenes ONLY to decide if the background location, time of day, or weather changed.\\n' +
        'Current background: ' + currentDesc + '\\n' +
        (savedLocsList ? ('SAVED LOCATIONS FOR THIS BOT (reuse if the characters returned to the SAME place, time, and weather):\\n' + savedLocsList + '\\n') : '') +
        'Reply ONLY with one valid JSON object (no markdown, no explanation):\\n' +
        '{"changed":true/false,"reuse_name":"exact name from SAVED LOCATIONS if returning there, else empty","name":"short French label","weather":"weather/time","prompt":"pure scenery Danbooru tags, no humans, no character names, indoors or outdoors, lighting, weather, environment details"}\\n' +
        'If it is the first background (none yet) or the scene moved to a different place / weather / time of day, set "changed": true. If it matches a saved location for this bot, put its exact name in "reuse_name". Otherwise set "changed": false.';
      const res = await callProxyLLM([
        { role: 'system', content: sysPrompt },
        { role: 'user', content: text.slice(0, 3000) },
      ]);
      const match = res.text.match(/\\{[\\s\\S]*\\}/);
      if (!match) return { changed: false, reason: 'no_json' };
      const parsed = JSON.parse(match[0]);
      if ((force || parsed.changed) && (parsed.prompt || parsed.reuse_name)) {
        const bgKey = String(parsed.reuse_name || parsed.name || parsed.prompt).toLowerCase().trim();
        if (!force && bgKey === lastAnalyzedBgKey && lastBgPreview?.botKey === botCtx.botKey) {
          return { changed: false, reason: 'same_bg' };
        }
        const applied = await applyOrGenerateBotBackground({
          name: parsed.name || parsed.reuse_name || 'Décor',
          prompt: parsed.prompt || '',
          reuseName: parsed.reuse_name || '',
          forceNew: false,
        });
        if (!applied.changed) return applied;
        lastAnalyzedBgKey = bgKey;
        if (lastBgPreview && parsed.weather) lastBgPreview.summary = parsed.weather;
        if (globalThis.toastr) {
          globalThis.toastr.info(
            (applied.reused ? 'Décor réutilisé : ' : 'Décor mis à jour : ') + (applied.name || 'Nouveau lieu'),
            'Opus Pro v4'
          );
        }
        return applied;
      }
      return { changed: false, reason: 'unchanged' };
    }

    // Fallback when no dedicated Proxy is filled yet: check saved bot backgrounds first, then presets
    const matchedSaved = findMatchingBotBackground(botBgs, '', text);
    if (matchedSaved && (force || lastBgPreview?.id !== matchedSaved.itemId)) {
      await applySavedBackgroundItem(matchedSaved);
      return { changed: true, reused: true, name: matchedSaved.meta?.name || 'Décor', item: matchedSaved };
    }
    const matchedBg = detectMatchingBackgroundPreset(text);
    if (matchedBg && (force || lastBgPreview?.name !== matchedBg.name)) {
      return await applyOrGenerateBotBackground({ name: matchedBg.name, prompt: matchedBg.prompt, forceNew: false });
    }
    return { changed: false, reason: 'no_proxy_no_match' };
  }

  function buildRecentSceneContext(latestText) {
    const ctx = getCtx();
    const chat = Array.isArray(ctx?.chat) ? ctx.chat.filter(m => !m.is_system && m.mes) : [];
    const recent = chat.slice(-13, -1);
    const history = recent.map((m, i) => {
      const limit = i >= recent.length - 4 ? 750 : 380;
      return (m.is_user ? 'User' : (m.name || 'Bot')) + ': ' + String(m.mes || '').replace(/<img[^>]*>/gi, '').slice(0, limit);
    }).join('\\n---\\n');
    const cleanLatest = String(latestText || '').replace(/<img[^>]*>/gi, '').slice(0, 3500);
    const parts = [];
    if (history) parts.push('[HISTORIQUE DU RP (12 DERNIERS MESSAGES) — SUIS LES VÊTEMENTS, DÉSHABILLAGES, COIFFURES ET LIEUX]\\n' + history);
    parts.push('[DERNIER MESSAGE À ILLUSTRER]\\n' + cleanLatest);
    return parts.join('\\n\\n');
  }

  async function illustrateTextMessage(messageText, messageEl, mesKey) {
    if (mesKey && inFlightMesIds.has(mesKey)) {
      addDiag('Scène', 'info', 'Doublon évité sur le message #' + mesKey + '.');
      return null;
    }
    if (mesKey) inFlightMesIds.add(mesKey);

    syncBotAndPersona();
    const targetHost = messageEl?.querySelector('.mes_text') || document.querySelector('#chat .mes:last-child .mes_text');
    const loader = createLoadingCard('Analyse de la scène…', 'Lecture des 12 derniers messages (tenues, coiffures, lieu)');
    if (targetHost) targetHost.appendChild(loader.el);

    try {
      const roster = getActiveCharactersForCurrentBot().map(c => {
        const refCfg = getCharRefConfigSync(c);
        const forms = Array.isArray(c.forms) ? c.forms : [];
        const formList = forms.map(f => {
          const sec = (refCfg.sections || []).find(s => s.id === f.id || (s.name && f.name && s.name.toLowerCase() === f.name.toLowerCase()));
          const hasImg = Boolean(state.settings.referenceMode === 'multi_precise' && f.useRefImage && sec?.images?.length);
          return {
            name: f.name,
            when: f.whenHint || '',
            mode: f.replaceBase !== false ? 'replace_base' : 'add_to_base',
            textPreview: String(f.positiveTags || '').slice(0, 140),
            hasRefImage: hasImg,
          };
        });
        const usableRefNames = (state.settings.referenceMode === 'multi_precise' && refCfg.enabled)
          ? (refCfg.sections || [])
              .filter(sec => sec && Array.isArray(sec.images) && sec.images.length > 0 && sec.name && !forms.some(f => f.id === sec.id))
              .map(sec => sec.name)
          : [];
        const formsInfo = formList.length
          ? ', versions/transformations: ' + JSON.stringify(formList)
          : '';
        const refInfo = usableRefNames.length
          ? ', refSections: ' + JSON.stringify(usableRefNames)
          : '';
        return '- ' + c.name + ' (' + c.role +
          ', type: ' + (c.origin === 'known_anime_game' ? 'known ' + (c.canonicalTag || c.series) : c.origin) +
          ', baseAppearance: "' + String(c.appearanceTags || '').slice(0, 110) + '"' +
          ', defaultOutfit: "' + (c.outfitTags || '') + '"' +
          ', defaultHair: "' + (c.defaultHairstyle || '') + '"' + formsInfo + refInfo + ')';
      }).join('\\n');

      const curBotCtx = getCurrentBotContext();
      const curBotBgs = curBotCtx.isInChat ? await getBotSavedBackgrounds(curBotCtx.botKey) : [];
      botSavedBgsCache = curBotBgs;
      const savedLocNames = curBotBgs.slice(0, 15).map(b => '"' + String(b.meta?.name || 'Décor') + '"').join(', ');

      const systemPrompt =
        (state.settings.customPromptRules || '') +
        '\\n\\nCRITICAL CONTINUITY & VERSION/TRANSFORMATION CHECK (READ ALL 12 RECENT MESSAGES CAREFULLY):\\n' +
        '- VERSIONS / TRANSFORMATIONS: If a character has "versions/transformations" listed (e.g. "Humain", "Chat", "Transformation"), check the 12 recent messages and latest message to determine WHICH physical form/species the character ACTUALLY has right now!\\n' +
        '  * If a listed version matches their current state (for example they transformed into a cat, a human, a fox, etc.), set "form" to that EXACT version name (otherwise leave "form": "" to use their base sheet).\\n' +
        '  * When the chosen version has mode "replace_base" (like "Chat" instead of "Humain"), write "pose", "expression", "outfit" and "tags" strictly matching THAT form (e.g. quadruped/cat pose and NO human clothes for a cat)!\\n' +
        '- NEVER blindly copy defaultOutfit or defaultHair! First determine from the ENTIRE recent RP history what each character is CURRENTLY wearing (or not wearing!) and how their hair ACTUALLY looks right now.\\n' +
        '- Remember state across messages: if a character undressed, changed into pajamas/hoodie/robe/towel/boxers, took off a jacket/hat/bow tie, or became shirtless 5 messages ago and never put their old clothes back on, they are STILL wearing that new outfit (or still shirtless/nude)!\\n' +
        '- ALWAYS fill "outfit" with the character’s EXACT current clothing in Danbooru tags, and set "outfit_changed": true whenever it differs from defaultOutfit (or leave "outfit" empty and set "undressed": true if completely nude or animal form). Put removed default garments in "undesired" so NovelAI does not draw them!\\n' +
        '- If a character tied their hair up, let it down, got it wet/messy, or changed hairstyle, SET "hair_changed": true and write the exact current hairstyle in "hair".\\n' +
        '- If a character has "refSections" listed, choose the best section name for "ref_section" (or "" if unsure / "none" if text-only is better).\\n' +
        '- Check if the location, time of day, or weather changed vs. current background ("' + (lastBgPreview?.botKey === curBotCtx.botKey ? (lastBgPreview?.name || 'none yet') : 'none yet') + '")' +
        (savedLocNames ? ' — SAVED LOCATIONS FOR THIS BOT: [' + savedLocNames + '] (if returning to one of them with same time/weather, put its exact name in "bg_reuse"; otherwise fill "bg_name" and "bg_prompt")' : '; if changed, fill "bg_name" and "bg_prompt"') + '.\\n' +
        '\\nACTIVE CHARACTERS:\\n' + roster +
        '\\n\\nReturn ONLY one valid JSON object (no markdown fences):\\n' +
        '{"prompt":"framing, camera angle, setting, lighting, weather, manhwa BL atmosphere & shared FX","aspect_ratio":"2:3","pov":false,"nsfw":false,"close_contact":false,"cast":[{"name":"ExactName","form":"","x":0.32,"y":0.5,"pose":"exact pose, hand/arm actions, gaze","expression":"exact expression + manpu symbols (anger vein, sweatdrop, blush, trembling...)","outfit":"exact current outfit worn right now","outfit_changed":true,"hair":"","hair_changed":false,"undressed":false,"ref_section":"","undesired":"character-specific negatives (removed old clothes if changed)"}],"bg_reuse":"","bg_name":"","bg_prompt":""}';

      setPanelBusyPhase('Analyse de la scène…');
      const llmRes = await callProxyLLM([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: buildRecentSceneContext(messageText) },
      ]);
      addDiag('Proxy', 'ok', 'Scène analysée via ' + llmRes.protocol + '.');

      const match = llmRes.text.match(/\\{[\\s\\S]*\\}/);
      if (!match) {
        addDiag('Proxy', 'err', 'Le proxy n’a pas retourné de JSON valide.');
        throw new Error('Le proxy n’a pas retourné de JSON valide.');
      }
      const parsed = JSON.parse(match[0]);

      loader.setPhase('Génération NovelAI…', 'Envoi de la composition et des fiches personnages');
      setPanelBusyPhase('Génération NovelAI…');
      const built = buildNovelPayload(parsed);
      const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
      savePromptRecord(built.meta.id, built.meta);

      // Save permanently in IndexedDB (appends as a new swipe/version without deleting older ones!)
      const chatId = getCurrentChatId();
      const targetMesKey = mesKey || String(document.querySelector('#chat .mes:last-child')?.getAttribute('mesid') || built.meta.id);
      const rec = await galleryAddImage(chatId, targetMesKey, dataUrl, built.meta);
      loader.stop();

      // If this message already had an image card, update it cleanly with the new version; else replace loader
      const existingCard = targetHost?.querySelector('.op4-inline-wrap[data-op4-key="' + rec.key + '"]');
      if (existingCard) {
        renderInlineImageCardFromRecord(rec, existingCard);
        loader.el.remove();
      } else {
        renderInlineImageCardFromRecord(rec, loader.el);
      }
      addDiag('Scène', 'ok', 'Illustration sauvegardée (version ' + rec.items.length + ').');

      // Sequential background update (reuses bot's saved location when returning to the same place!)
      if (state.settings.autoBackgroundEnabled && (parsed.bg_prompt || parsed.bg_reuse) && getCurrentBotContext().isInChat) {
        if (mesKey) processedBgMesIds.add(mesKey);
        setPanelBusyPhase('Décor du bot…');
        try {
          const bgRes = await applyOrGenerateBotBackground({
            name: parsed.bg_name || parsed.bg_reuse || 'Décor',
            prompt: parsed.bg_prompt || '',
            reuseName: parsed.bg_reuse || '',
            forceNew: false,
          });
          if (bgRes.changed && globalThis.toastr) {
            globalThis.toastr.info(
              (bgRes.reused ? 'Décor réutilisé : ' : 'Décor mis à jour : ') + (bgRes.name || 'Nouveau lieu'),
              'Opus Pro'
            );
          }
        } catch (bgErr) {
          addDiag('Décor', 'err', bgErr?.message || String(bgErr));
        }
      }
      return { meta: built.meta, bgHandled: Boolean(parsed.bg_prompt || parsed.bg_reuse) };
    } catch (err) {
      loader.stop();
      addDiag('Scène', 'err', err?.message || String(err));
      const errBox = document.createElement('div');
      errBox.className = 'op4-inline-error';
      errBox.textContent = 'Impossible de générer : ' + (err?.message || err) + ' (voir l’onglet Journal).';
      if (loader.el.parentNode) loader.el.replaceWith(errBox);
      throw err;
    } finally {
      if (mesKey) inFlightMesIds.delete(mesKey);
    }
  }

  async function processInlineTagsInMessage(mesId) {
    if (!state.enabled) return false;
    const msgEl = document.querySelector('#chat .mes[mesid="' + mesId + '"]');
    if (!msgEl) return false;
    const imgs = Array.from(msgEl.querySelectorAll('img[data-iig-instruction]'));
    if (imgs.length === 0) return false;

    const mesKey = String(mesId);
    if (inFlightMesIds.has(mesKey)) return true;

    // If we already have saved images for this message, restore them instead of regenerating!
    const chatId = getCurrentChatId();
    const savedRec = await galleryGetRecord(chatId, mesKey);
    if (savedRec && Array.isArray(savedRec.items) && savedRec.items.length > 0) {
      renderInlineImageCardFromRecord(savedRec, imgs[0]);
      for (let i = 1; i < imgs.length; i++) imgs[i].remove();
      return true;
    }

    // When dedicated Proxy is configured, DO NOT blindly trust raw inline JSON from the RP model!
    // Remove the raw [IMG:GEN] tag and run full 12-message deep analysis via the separate Proxy
    // so clothes, hair, undressing, manhwa BL FX, and background are ALWAYS accurate.
    const hasProxy = Boolean(state.proxyUrl && state.proxyKey && state.proxyModel);
    if (hasProxy) {
      const ctx = getCtx();
      const rawMesText = String(ctx?.chat?.[mesId]?.mes || msgEl.querySelector('.mes_text')?.textContent || '').trim();
      imgs.forEach(im => im.remove());
      if (rawMesText) {
        addDiag('Scène', 'info', 'Balise inline reroutée vers le proxy séparé (analyse 12 messages).');
        try {
          await illustrateTextMessage(rawMesText, msgEl, mesKey);
        } catch (e) {
          addDiag('Scène', 'err', e?.message || String(e));
        }
        return true;
      }
    }

    inFlightMesIds.add(mesKey);
    try {
      for (const img of imgs) {
        if (img.dataset.op4Done) continue;
        img.dataset.op4Done = '1';
        let instruction;
        try {
          instruction = JSON.parse(img.getAttribute('data-iig-instruction') || '{}');
        } catch (_) {
          continue;
        }
        const loader = createLoadingCard('Génération NovelAI…', 'Illustration demandée dans le message');
        img.replaceWith(loader.el);
        try {
          const built = buildNovelPayload(instruction);
          const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
          savePromptRecord(built.meta.id, built.meta);
          const rec = await galleryAddImage(chatId, mesKey, dataUrl, built.meta);
          loader.stop();
          renderInlineImageCardFromRecord(rec, loader.el);
          addDiag('Scène', 'ok', 'Illustration inline sauvegardée.');
          if (state.settings.autoBackgroundEnabled && (instruction.bg_prompt || instruction.bg_reuse) && getCurrentBotContext().isInChat) {
            processedBgMesIds.add(mesKey);
            await applyOrGenerateBotBackground({
              name: instruction.bg_name || instruction.bg_reuse || 'Décor',
              prompt: instruction.bg_prompt || '',
              reuseName: instruction.bg_reuse || '',
              forceNew: false,
            }).catch(e => {
              addDiag('Décor', 'err', e?.message || String(e));
            });
          }
        } catch (e) {
          loader.stop();
          addDiag('Scène', 'err', e?.message || String(e));
          const errBox = document.createElement('div');
          errBox.className = 'op4-inline-error';
          errBox.textContent = 'Erreur : ' + (e?.message || e);
          loader.el.replaceWith(errBox);
        }
      }
      return true;
    } finally {
      inFlightMesIds.delete(mesKey);
    }
  }

  // -------------------------------------------------------------------------
  // 8. INTERFACE PRINCIPALE EN FRANÇAIS (5 ONGLETS SIMPLES, MOBILE-FIRST)
  // -------------------------------------------------------------------------
  function mountUI() {
    const container = document.getElementById('extensions_settings');
    if (!container) return false;
    if (document.getElementById('op4_drawer_root')) {
      renderPanel();
      return true;
    }
    const wrapper = document.createElement('div');
    wrapper.id = 'op4_drawer_root';
    wrapper.className = 'inline-drawer op4-drawer';
    wrapper.innerHTML =
      '<div class="inline-drawer-toggle inline-drawer-header">' +
      '<b>Opus Pro</b>' +
      '<div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>' +
      '</div>' +
      '<div class="inline-drawer-content"><div id="op4_app" class="op4-app"></div></div>';
    container.prepend(wrapper);
    renderPanel();
    return true;
  }

  function renderPanel() {
    const root = document.getElementById('op4_app');
    if (!root) return;

    const s = state.settings;
    const activeChars = getActiveCharactersForCurrentBot();
    const userChar = activeChars.find(c => c.role === 'user');
    const botChar = activeChars.find(c => c.role === 'bot');
    const npcs = activeChars.filter(c => c.role === 'npc');
    const refLabel = s.referenceMode === 'multi_precise' ? 'Réf. images' : '0 Anlas';
    const errCount = diagLogs.filter(l => l.level === 'err').length;

    const renderCharCard = (ch) => {
      if (!ch) return '';
      const sub = ch.origin === 'known_anime_game'
        ? (ch.series || 'Œuvre connue') + ' · tag officiel'
        : ch.origin === 'live_action'
        ? 'Film / Série · visuel'
        : 'Personnage original';
      const initials = esc((ch.name || '?').slice(0, 2).toUpperCase());
      const safeAvatar = ch.role === 'user'
        ? (isBotCharAvatarUrl(ch.avatarUrl) ? '' : ch.avatarUrl)
        : ch.role === 'bot'
        ? (isUserAvatarUrl(ch.avatarUrl) ? '' : ch.avatarUrl)
        : ch.avatarUrl;
      const av = safeAvatar
        ? '<img src="' + esc(safeAvatar) + '" alt="" data-fallback="' + initials + '" />'
        : initials;
      const refCfg = getCharRefConfigSync(ch);
      const refCount = countCharRefImages(refCfg);
      const formsCount = Array.isArray(ch.forms) ? ch.forms.length : 0;
      const formBadge = formsCount > 0
        ? '<span class="op4-badge-form">' + formsCount + ' version' + (formsCount > 1 ? 's' : '') + '</span>'
        : '';
      const refBadge = (refCfg.enabled || ch.forms?.some(f => f.useRefImage)) && refCount > 0
        ? '<span class="op4-badge-ref">Réf. ' + refCount + '</span>'
        : '';
      return '<button type="button" class="op4-char-card" data-open-char="' + esc(ch.id) + '">' +
        '<div class="op4-char-left">' +
        '<div class="op4-avatar">' + av + '</div>' +
        '<div class="op4-char-meta"><div class="op4-char-name">' + esc(ch.name) + formBadge + refBadge + '</div><div class="op4-char-desc">' + esc(sub) + (ch.outfitTags ? ' · tenue' : '') + (ch.extraNegatives ? ' · négatif' : '') + '</div></div>' +
        '</div><span class="op4-chevron">›</span></button>';
    };

    const elapsedText = busyStartedAt ? ((Date.now() - busyStartedAt) / 1000).toFixed(1) + 's' : '0.0s';

    const curBotCtx = getCurrentBotContext();
    const displayBotChar = curBotCtx.isInChat ? botChar : null;
    const availablePersonas = getAvailablePersonas();
    const activePersonaIdx = Math.max(0, availablePersonas.findIndex(p =>
      (userChar?.profileKey && p.profileKey === userChar.profileKey) ||
      (userChar?.name && slugKey(p.name) === slugKey(userChar.name))
    ));
    const curChatKey = getCurrentChatId();
    const buildDiagReportText = () => {
      const lines = [
        '=== Rapport Opus Pro 4.8.7 ===',
        'État: ' + (state.enabled ? 'Actif' : 'Pause'),
        'Token NovelAI: ' + (state.novelToken ? 'Configuré' : 'MANQUANT'),
        'Proxy séparé: ' + (state.proxyUrl && state.proxyKey && state.proxyModel ? state.proxyModel + ' (' + state.proxyProtocol + ')' : 'INCOMPLET'),
        'Modèle NovelAI: ' + (s.model || '-'),
        'Mode réf.: ' + (s.referenceMode === 'multi_precise' ? 'Images (Precise Reference)' : 'Texte uniquement (0 Anlas)'),
        'Images sauvegardées: ' + galleryStats.images + ' (sur ' + galleryStats.messages + ' message(s))',
        'Auto-illustration: ' + (state.autoIllustrate ? 'Oui' : 'Non'),
        'Auto-décor: ' + (s.autoBackgroundEnabled ? 'Oui' : 'Non'),
        'Dans un bot: ' + (curBotCtx.isInChat ? curBotCtx.botName + ' (' + curBotCtx.botKey + ')' : 'Non (accueil / hors bot)'),
        'Chat ID: ' + curChatKey,
        'Décors de ce bot: ' + botSavedBgsCache.length + ' | Sans bot: ' + legacyOrphanBgsCache.length + ' | Total base: ' + totalBgInDbCount,
        'Persona: ' + (userChar?.name || 'absent') + ' (' + availablePersonas.length + ' dispo) | Versions: ' + (userChar?.forms?.length || 0) + ' | Avatar: ' + (userChar?.avatarUrl || 'MANQUANT'),
        'Bot: ' + (displayBotChar?.name || 'absent') + ' | Versions: ' + (displayBotChar?.forms?.length || 0) + ' | Avatar: ' + (displayBotChar?.avatarUrl || 'MANQUANT'),
        'Persos actifs ici: ' + activeChars.length + ' (profils mémorisés: ' + Object.keys(state.savedProfiles || {}).length + ')',
        'Dernier décor: ' + (lastBgPreview?.name || 'aucun'),
        '',
        '=== Journal récent (' + diagLogs.length + ') ===',
        ...diagLogs.map(l => '[' + l.time + '] [' + l.level.toUpperCase() + '] ' + l.scope + ': ' + l.message),
      ];
      return lines.join('\\n');
    };

    const filteredGallery = galleryItemsCache.filter(it => {
      if (galleryFilter === 'background') return it.meta?.kind === 'background';
      if (galleryFilter === 'scene') return it.meta?.kind !== 'background';
      return true;
    });

    root.innerHTML =
      '<div class="op4-head">' +
      '<div><div class="op4-brand-row"><span class="op4-brand">Opus Pro</span><span class="op4-ver">4.8.7</span></div><div class="op4-sub">' + esc(refLabel) + ' · ' + activeChars.length + ' fiche(s)</div></div>' +
      '<button type="button" id="op4_toggle_on" class="op4-toggle-btn ' + (state.enabled ? 'is-on' : '') + '">' + (state.enabled ? 'Actif' : 'Pause') + '</button>' +
      '</div>' +

      '<div class="op4-tabs">' +
      '<button type="button" class="op4-tab ' + (activeTab === 'gen' ? 'active' : '') + '" data-tab="gen">Scène</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'gallery' ? 'active' : '') + '" data-tab="gallery">Images</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'chars' ? 'active' : '') + '" data-tab="chars">Persos</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'bg' ? 'active' : '') + '" data-tab="bg">Décor</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'style' ? 'active' : '') + '" data-tab="style">Style</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'proxy' ? 'active' : '') + '" data-tab="proxy">Proxy</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'diag' ? 'active' : '') + '" data-tab="diag">Journal' + (errCount > 0 ? '<span class="op4-tab-dot"></span>' : '') + '</button>' +
      '</div>' +

      (isBusy ? (
        '<div class="op4-busy-strip">' +
        '<div class="op4-loader-label"><span class="op4-loader-dot"></span><span id="op4_busy_phase">' + esc(busyPhase || 'Génération en cours…') + '</span></div>' +
        '<span id="op4_busy_timer" class="op4-loader-timer">' + esc(elapsedText) + '</span>' +
        '</div>'
      ) : '') +

      (uiStatus ? '<div class="op4-status ' + esc(uiStatus.kind) + '">' + esc(uiStatus.text) + '</div>' : '') +

      (activeTab === 'gen' ? (
        '<div class="op4-section">' +
        '<button type="button" id="op4_btn_illustrate" class="op4-btn op4-btn-primary op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>' + (isBusy ? 'Création en cours…' : 'Illustrer le dernier message') + '</button>' +
        '<button type="button" id="op4_btn_quick_bg" class="op4-btn op4-btn-quiet op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>Changer ou créer le décor</button>' +
        '<div class="op4-hint">Touche une image dans le chat ou dans « Images » pour voir son prompt exact, la télécharger ou la supprimer.</div>' +
        '</div>' +
        '<div class="op4-section">' +
        '<div class="op4-section-title">Réglages essentiels</div>' +
        '<label class="op4-field"><span>Token NovelAI (API)</span><input id="op4_token" type="password" class="op4-input op4-mono" placeholder="pst-..." value="' + esc(state.novelToken) + '" /></label>' +
        '<label class="op4-field"><span>Mode de référence</span><select id="op4_ref_mode" class="op4-select">' +
        '<option value="tags_only" ' + (s.referenceMode !== 'multi_precise' ? 'selected' : '') + '>0 Anlas — Texte uniquement (sans images de réf.)</option>' +
        '<option value="multi_precise" ' + (s.referenceMode === 'multi_precise' ? 'selected' : '') + '>Images de référence (+5 Anlas / réf.)</option>' +
        '</select></label>' +
        '<label class="op4-check"><input type="checkbox" id="op4_auto_illus" ' + (state.autoIllustrate ? 'checked' : '') + ' /><span>Illustrer chaque nouvelle réponse</span></label>' +
        '<label class="op4-check"><input type="checkbox" id="op4_auto_npc" ' + (s.autoDetectNpc ? 'checked' : '') + ' /><span>Proposer de créer les nouveaux NPC</span></label>' +
        '<button type="button" id="op4_save_gen" class="op4-btn op4-btn-full">Enregistrer</button>' +
        '</div>'
      ) : '') +

      (activeTab === 'gallery' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-head"><span class="op4-section-title">Images générées (' + galleryItemsCache.length + ')</span><button type="button" id="op4_gal_refresh" class="op4-btn op4-btn-sm op4-btn-quiet">Actualiser</button></div>' +
        '<div class="op4-gal-filters">' +
        '<button type="button" class="op4-gal-filter ' + (galleryFilter === 'all' ? 'active' : '') + '" data-gal-filter="all">Toutes</button>' +
        '<button type="button" class="op4-gal-filter ' + (galleryFilter === 'scene' ? 'active' : '') + '" data-gal-filter="scene">Scènes</button>' +
        '<button type="button" class="op4-gal-filter ' + (galleryFilter === 'background' ? 'active' : '') + '" data-gal-filter="background">Décors</button>' +
        '</div>' +
        (filteredGallery.length
          ? '<div class="op4-gal-grid">' + filteredGallery.map((it, idx) =>
              '<button type="button" class="op4-gal-tile" data-gal-idx="' + idx + '">' +
              '<img src="' + esc(it.dataUrl) + '" loading="lazy" alt="" />' +
              (it.meta?.kind === 'background'
                ? '<span class="op4-gal-badge">Décor' + (it.meta?.botName ? ' · ' + esc(it.meta.botName) : '') + '</span>'
                : (it.versionTotal > 1 ? '<span class="op4-gal-badge">v' + (it.versionIndex + 1) + '/' + it.versionTotal + '</span>' : '')) +
              '</button>'
            ).join('') + '</div>'
          : '<div class="op4-gal-empty">' + (galleryLoaded ? 'Aucune image sauvegardée dans cette catégorie.' : 'Chargement de ta galerie…') + '</div>') +
        '<div class="op4-hint">Toutes les images sont gardées sur ton téléphone même après fermeture de SillyTavern. Touche une image pour voir ses prompts, copier, télécharger ou supprimer.</div>' +
        '</div>'
      ) : '') +

      (activeTab === 'chars' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-head"><span class="op4-section-title">Personnages</span><button type="button" id="op4_sync_st" class="op4-btn op4-btn-sm op4-btn-quiet">Synchroniser</button></div>' +
        '<div class="op4-hint">Change de Persona directement ici ou touche une fiche pour adapter son apparence, ses versions ou sa tenue.</div>' +
        '<div class="op4-section-label">Mon Persona' + (availablePersonas.length > 1 ? ' (' + availablePersonas.length + ' disponibles)' : '') + '</div>' +
        (availablePersonas.length > 0
          ? '<div class="op4-persona-nav">' +
            '<button type="button" class="op4-nav-btn" id="op4_persona_prev" title="Persona précédent" ' + (availablePersonas.length <= 1 ? 'disabled' : '') + '>‹</button>' +
            '<select id="op4_persona_select" class="op4-select op4-persona-select">' +
            availablePersonas.map((p, idx) => '<option value="' + esc(p.key) + '" ' + (idx === activePersonaIdx ? 'selected' : '') + '>' + esc(p.name) + '</option>').join('') +
            '</select>' +
            '<button type="button" class="op4-nav-btn" id="op4_persona_next" title="Persona suivant" ' + (availablePersonas.length <= 1 ? 'disabled' : '') + '>›</button>' +
            '</div>'
          : '') +
        '<div class="op4-char-list">' + renderCharCard(userChar) + '</div>' +
        '<div class="op4-section-label">Bot actif</div>' +
        '<div class="op4-char-list">' + (displayBotChar ? renderCharCard(displayBotChar) : '<div class="op4-hint">Ouvre un chat pour détecter le bot.</div>') + '</div>' +
        '<div class="op4-section-label">Autres personnages (' + npcs.length + ')</div>' +
        '<div class="op4-char-list">' + (npcs.length ? npcs.map(renderCharCard).join('') : '<div class="op4-hint">Aucun NPC enregistré pour le moment.</div>') + '</div>' +
        '<button type="button" id="op4_add_npc" class="op4-btn op4-btn-primary op4-btn-full">+ Ajouter un personnage</button>' +
        '</div>'
      ) : '') +

      (activeTab === 'bg' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-title">' + (curBotCtx.isInChat ? 'Décors uniques de ' + esc(curBotCtx.botName) : 'Décors isolés par bot') + '</div>' +
        (!curBotCtx.isInChat
          ? '<div class="op4-status info">Ouvre d’abord le chat d’un bot. Hors bot (accueil), aucun décor Opus Pro n’est appliqué pour ne pas écraser tes autres écrans.</div>'
          : (
            '<div class="op4-hint">Chaque décor généré ici appartient uniquement à <b>' + esc(curBotCtx.botName) + '</b> et est réutilisé automatiquement (0 Anlas) s’ils retournent au même endroit.</div>' +
            '<label class="op4-check"><input type="checkbox" id="op4_bg_auto" ' + (s.autoBackgroundEnabled ? 'checked' : '') + ' /><span>Mettre à jour auto sur changement de lieu ou météo</span></label>' +
            '<label class="op4-check"><input type="checkbox" id="op4_bg_same_artist" ' + (s.backgroundKeepMainArtist !== false ? 'checked' : '') + ' /><span>Garder le même artiste que les persos</span></label>' +
            (s.backgroundKeepMainArtist === false
              ? '<label class="op4-field"><span>Artiste dédié aux décors</span><textarea id="op4_bg_artist" class="op4-textarea op4-mono" placeholder="0.9::artist:autre_artiste::, masterpiece, no text">' + esc(s.backgroundArtistPrefix || '') + '</textarea></label>'
              : '') +
            '<button type="button" id="op4_bg_analyze_now" class="op4-btn op4-btn-primary op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>Analyser le dernier message & appliquer le décor</button>' +
            '<label class="op4-field"><span>Ou décrire un nouveau lieu manuellement</span><textarea id="op4_bg_prompt_now" class="op4-textarea op4-mono" placeholder="outdoors, rainy alleyway, wet asphalt, warm streetlights, night"></textarea></label>' +
            '<div class="op4-grid2">' +
            '<label class="op4-field"><span>Nom du lieu</span><input id="op4_bg_name_now" class="op4-input" placeholder="Ruelle pluie" /></label>' +
            '<label class="op4-field"><span>Format</span><select id="op4_bg_ratio" class="op4-select">' +
            ['16:9', '3:2', '4:3', '1:1'].map(r => '<option value="' + r + '" ' + (s.backgroundRatio === r ? 'selected' : '') + '>' + r + '</option>').join('') +
            '</select></label>' +
            '</div>' +
            '<label class="op4-field"><span>Suffixe décor</span><input id="op4_bg_suffix" class="op4-input op4-mono" value="' + esc(s.backgroundStyleSuffix || '') + '" /></label>' +
            '<label class="op4-field"><span>Négatif décor</span><input id="op4_bg_neg" class="op4-input op4-mono" value="' + esc(s.backgroundNegativeExtra || '') + '" /></label>' +
            '<div class="op4-grid2">' +
            '<button type="button" id="op4_bg_gen_now" class="op4-btn" ' + (isBusy ? 'disabled' : '') + '>Générer ce décor</button>' +
            '<button type="button" id="op4_bg_save_settings" class="op4-btn op4-btn-quiet">Sauvegarder</button>' +
            '</div>' +
            (lastBgPreview?.dataUrl && lastBgPreview?.botKey === curBotCtx.botKey
              ? '<div><div class="op4-section-label">Décor actif dans ce chat : ' + esc(lastBgPreview.name || 'Décor') + '</div><img src="' + lastBgPreview.dataUrl + '" class="op4-bg-thumb" id="op4_last_bg_img" style="cursor:zoom-in;margin-top:6px;" /><button type="button" id="op4_bg_clear_chat" class="op4-btn op4-btn-sm op4-btn-quiet op4-btn-full" style="margin-top:6px;">Retirer le décor de ce chat</button></div>'
              : '') +
            '</div>' +
            '<div class="op4-section">' +
            '<div class="op4-section-title">Décors enregistrés pour ' + esc(curBotCtx.botName) + ' (' + botSavedBgsCache.length + ')</div>' +
            (botSavedBgsCache.length
              ? '<div class="op4-char-list">' + botSavedBgsCache.map((bgItem, bgIdx) => {
                  const isAct = lastBgPreview?.id === bgItem.itemId;
                  return '<div class="op4-bg-row ' + (isAct ? 'is-active' : '') + '">' +
                    '<button type="button" class="op4-bg-row-main" data-reuse-bot-bg="' + bgIdx + '">' +
                    '<img src="' + esc(bgItem.dataUrl) + '" class="op4-bg-mini" alt="" />' +
                    '<div class="op4-char-meta"><div class="op4-char-name">' + esc(bgItem.meta?.name || 'Décor') + (isAct ? ' <span class="op4-badge-ref">Actif</span>' : '') + '</div><div class="op4-char-desc">' + esc(bgItem.meta?.cleanPrompt || bgItem.createdAt || '') + '</div></div>' +
                    '</button>' +
                    '<div class="op4-bg-row-actions">' +
                    '<button type="button" class="op4-mini-btn" title="Régénérer une nouvelle version" data-regen-bot-bg="' + bgIdx + '">↻</button>' +
                    '<button type="button" class="op4-mini-btn" title="Supprimer ce décor" data-del-bot-bg="' + bgIdx + '">×</button>' +
                    '</div></div>';
                }).join('') + '</div>'
              : '<div class="op4-hint">Aucun décor généré pour ce bot pour le moment.</div>') +
            '</div>' +
            (legacyOrphanBgsCache.length
              ? '<div class="op4-section">' +
                '<div class="op4-section-title">Anciens décors sans bot (' + legacyOrphanBgsCache.length + ')</div>' +
                '<div class="op4-hint">Créés avant la mise à jour par bot. Touche un décor pour l’associer uniquement à <b>' + esc(curBotCtx.botName) + '</b> et l’appliquer :</div>' +
                '<div class="op4-char-list">' + legacyOrphanBgsCache.map((orp, oIdx) =>
                  '<div class="op4-bg-row">' +
                  '<button type="button" class="op4-bg-row-main" data-claim-orphan-bg="' + oIdx + '">' +
                  '<img src="' + esc(orp.dataUrl) + '" class="op4-bg-mini" alt="" />' +
                  '<div class="op4-char-meta"><div class="op4-char-name">' + esc(orp.meta?.name || 'Ancien décor') + '</div><div class="op4-char-desc">Associer à ' + esc(curBotCtx.botName) + '</div></div>' +
                  '</button>' +
                  '</div>'
                ).join('') + '</div></div>'
              : '') +
            '<div class="op4-section">' +
            '<div class="op4-section-title">Idées rapides (nouveau décor)</div>' +
            '<div class="op4-char-list">' +
            state.backgrounds.map(bg =>
              '<button type="button" class="op4-char-card" data-use-bg="' + esc(bg.id) + '">' +
              '<div class="op4-char-meta"><div class="op4-char-name">' + esc(bg.name) + '</div><div class="op4-char-desc">' + esc(bg.keywords || bg.prompt) + '</div></div>' +
              '<span class="op4-chevron">+</span></button>'
            ).join('') +
            '</div>'
          )) +
        '</div>'
      ) : '') +

      (activeTab === 'style' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-title">Style & NovelAI Opus</div>' +
        '<label class="op4-field"><span>Modèle</span><select id="op4_model" class="op4-select">' +
        ['nai-diffusion-4-5-full', 'nai-diffusion-4-5-curated', 'nai-diffusion-5-full', 'nai-diffusion-5-curated']
          .map(m => '<option value="' + m + '" ' + (s.model === m ? 'selected' : '') + '>' + m + '</option>').join('') +
        '</select></label>' +
        '<label class="op4-field"><span>Préfixe positif (artiste verrouillé)</span><textarea id="op4_pos" class="op4-textarea op4-mono">' + esc(s.positivePrefix) + '</textarea></label>' +
        '<label class="op4-field"><span>Prompt négatif global</span><textarea id="op4_neg" class="op4-textarea op4-mono">' + esc(s.negativePrompt) + '</textarea></label>' +
        '<div class="op4-grid2">' +
        '<label class="op4-field"><span>Steps</span><input id="op4_steps" type="number" class="op4-input op4-mono" value="' + esc(s.steps) + '" /></label>' +
        '<label class="op4-field"><span>Guidance</span><input id="op4_cfg" type="number" step="0.5" class="op4-input op4-mono" value="' + esc(s.promptGuidance) + '" /></label>' +
        '<label class="op4-field"><span>Rescale</span><input id="op4_rescale" type="number" step="0.05" class="op4-input op4-mono" value="' + esc(s.guidanceRescale) + '" /></label>' +
        '<label class="op4-field"><span>UC preset</span><input id="op4_uc" type="number" min="0" max="3" class="op4-input op4-mono" value="' + esc(s.ucPreset) + '" /></label>' +
        '</div>' +
        '<label class="op4-field"><span>Format par défaut</span><select id="op4_ratio" class="op4-select">' +
        Object.keys(NOVEL_SIZES).map(r => '<option value="' + r + '" ' + (s.defaultRatio === r ? 'selected' : '') + '>' + r + '</option>').join('') +
        '</select></label>' +
        '<label class="op4-check"><input type="checkbox" id="op4_lock_style" ' + (s.lockStyleIgnoreLlm ? 'checked' : '') + ' /><span>Ignorer le style inventé par le modèle de prompt</span></label>' +
        '<button type="button" id="op4_save_style" class="op4-btn op4-btn-primary op4-btn-full">Sauvegarder le style</button>' +
        '</div>'
      ) : '') +

      (activeTab === 'proxy' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-title">Proxy séparé de ton RP</div>' +
        '<div class="op4-hint">Utilisé uniquement pour écrire les prompts images, analyser les tenues/coiffures et détecter les décors. Ton modèle de RP n’est jamais appelé.</div>' +
        '<label class="op4-field"><span>Protocole</span><select id="op4_proto" class="op4-select">' +
        '<option value="auto" ' + (state.proxyProtocol === 'auto' ? 'selected' : '') + '>Auto (OpenAI puis Gemini — conseillé)</option>' +
        '<option value="openai" ' + (state.proxyProtocol === 'openai' ? 'selected' : '') + '>OpenAI-compatible direct (DeepSeek, OpenRouter)</option>' +
        '<option value="gemini" ' + (state.proxyProtocol === 'gemini' ? 'selected' : '') + '>Gemini natif uniquement</option>' +
        '</select></label>' +
        '<label class="op4-field"><span>URL du proxy</span><input id="op4_proxy_url" class="op4-input op4-mono" placeholder="https://mon-proxy.com/v1" value="' + esc(state.proxyUrl) + '" /></label>' +
        '<label class="op4-field"><span>Clé API</span><input id="op4_proxy_key" type="password" class="op4-input op4-mono" placeholder="sk-..." value="' + esc(state.proxyKey) + '" /></label>' +
        '<label class="op4-field"><span>Modèle</span><input id="op4_proxy_model" class="op4-input op4-mono" placeholder="deepseek-chat / deepseek-v4.1-flash" value="' + esc(state.proxyModel) + '" /></label>' +
        '<button type="button" id="op4_test_proxy" class="op4-btn op4-btn-primary op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>Enregistrer & tester</button>' +
        '</div>'
      ) : '') +

      (activeTab === 'diag' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-title">Diagnostic</div>' +
        '<div class="op4-hint">Si quelque chose ne marche pas, copie ce rapport et colle-le tel quel pour que je puisse voir exactement ce qui bloque. (Aucune clé API n’est incluse.)</div>' +
        '<div class="op4-diag-grid">' +
        '<div class="op4-diag-item"><div class="op4-diag-k">NovelAI</div><div class="op4-diag-v ' + (state.novelToken ? 'ok' : 'err') + '">' + (state.novelToken ? 'Token prêt' : 'Manquant') + '</div></div>' +
        '<div class="op4-diag-item"><div class="op4-diag-k">Proxy séparé</div><div class="op4-diag-v ' + (state.proxyUrl && state.proxyKey && state.proxyModel ? 'ok' : 'err') + '">' + (state.proxyUrl && state.proxyKey && state.proxyModel ? esc(state.proxyModel) : 'Incomplet') + '</div></div>' +
        '<div class="op4-diag-item"><div class="op4-diag-k">Avatar Persona</div><div class="op4-diag-v ' + (userChar?.avatarUrl ? 'ok' : 'err') + '">' + (userChar?.avatarUrl ? 'Détecté' : 'Non trouvé') + '</div></div>' +
        '<div class="op4-diag-item"><div class="op4-diag-k">Avatar Bot</div><div class="op4-diag-v ' + (botChar?.avatarUrl ? 'ok' : 'err') + '">' + (botChar?.avatarUrl ? 'Détecté' : 'Non trouvé') + '</div></div>' +
        '<div class="op4-diag-item" style="grid-column:span 2;"><div class="op4-diag-k">Images sauvegardées (IndexedDB)</div><div class="op4-diag-v ok">' + galleryStats.images + ' image(s) sur ' + galleryStats.messages + ' message(s)</div></div>' +
        '</div>' +
        '<div class="op4-grid2">' +
        '<button type="button" id="op4_diag_restore" class="op4-btn">Recharger les images</button>' +
        '<button type="button" id="op4_diag_copy" class="op4-btn op4-btn-primary">Copier le rapport</button>' +
        '</div>' +
        '<div class="op4-grid2">' +
        '<button type="button" id="op4_diag_clear" class="op4-btn op4-btn-quiet">Vider le journal</button>' +
        '<button type="button" id="op4_gallery_clear" class="op4-btn op4-btn-quiet">Suppr. galerie</button>' +
        '</div>' +
        '<div class="op4-log-list">' +
        (diagLogs.length
          ? diagLogs.map(l =>
            '<div class="op4-log-row">' +
            '<div class="op4-log-meta"><span class="op4-log-tag ' + esc(l.level) + '">' + esc(l.scope) + '</span><span>' + esc(l.time) + '</span></div>' +
            '<div>' + esc(l.message) + '</div></div>'
          ).join('')
          : '<div class="op4-log-row" style="color:#756c62;">Aucune activité enregistrée pour le moment.</div>') +
        '</div>' +
        '</div>'
      ) : '');

    // Graceful fallback if an avatar image fails to load
    root.querySelectorAll('.op4-avatar img').forEach(img => {
      img.onerror = () => {
        const fb = img.getAttribute('data-fallback') || '?';
        const parent = img.parentNode;
        if (parent) parent.textContent = fb;
      };
    });

    // Store helper on root click
    root.querySelector('#op4_diag_copy')?.addEventListener('click', async () => {
      const text = buildDiagReportText();
      try {
        await navigator.clipboard.writeText(text);
        setStatus('ok', 'Rapport copié ! Tu peux me le coller directement.');
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (__) {}
        ta.remove();
        setStatus('ok', 'Rapport copié !');
      }
    });
    root.querySelector('#op4_diag_restore')?.addEventListener('click', async () => {
      const n = await restoreImagesForVisibleChat();
      const bgOk = await restoreChatBackground();
      await refreshGalleryStats();
      if (n > 0 && bgOk) setStatus('ok', n + ' image(s) et le décor du chat restaurés !');
      else if (n > 0) setStatus('ok', n + ' image(s) restaurée(s) dans ce chat.');
      else if (bgOk) setStatus('ok', 'Décor du chat restauré !');
      else setStatus('info', 'Aucune image ni décor manquant à restaurer ici.');
    });
    let wipeArmed = false;
    let wipeTimer = null;
    root.querySelector('#op4_gallery_clear')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      if (!wipeArmed) {
        wipeArmed = true;
        btn.classList.add('op4-btn-del-confirm');
        btn.textContent = 'Confirmer tout ?';
        wipeTimer = setTimeout(() => {
          wipeArmed = false;
          btn.classList.remove('op4-btn-del-confirm');
          btn.textContent = 'Suppr. galerie';
        }, 3500);
        return;
      }
      clearTimeout(wipeTimer);
      wipeArmed = false;
      await galleryClearAll();
      document.querySelectorAll('#chat .op4-inline-wrap').forEach(el => el.remove());
      setStatus('info', 'Galerie locale vidée.');
    });
    root.querySelector('#op4_diag_clear')?.addEventListener('click', () => {
      diagLogs = [];
      try { localStorage.removeItem(DIAG_KEY); } catch (_) {}
      renderPanel();
    });

    // Event bindings
    root.querySelector('#op4_toggle_on').onclick = () => {
      state.enabled = !state.enabled;
      saveState();
      renderPanel();
    };
    root.querySelectorAll('[data-tab]').forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.getAttribute('data-tab');
        uiStatus = null;
        if (activeTab === 'diag') refreshGalleryStats().then(() => renderPanel());
        if (activeTab === 'gallery') galleryGetAllImages().then(() => renderPanel());
        if (activeTab === 'chars') {
          syncBotAndPersona();
          loadAllCharRefsToCache().then(() => renderPanel());
        }
        if (activeTab === 'bg') restoreChatBackground().catch(() => {});
        renderPanel();
      };
    });

    // Images générées tab bindings
    root.querySelector('#op4_gal_refresh')?.addEventListener('click', async () => {
      await galleryGetAllImages();
      renderPanel();
    });
    root.querySelectorAll('[data-gal-filter]').forEach(btn => {
      btn.onclick = () => {
        galleryFilter = btn.getAttribute('data-gal-filter') || 'all';
        renderPanel();
      };
    });
    root.querySelectorAll('[data-gal-idx]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-gal-idx'));
        const entry = filteredGallery[idx];
        if (!entry) return;
        openGalleryImageDetail(entry, () => renderPanel());
      };
    });

    // Générer tab
    root.querySelector('#op4_save_gen')?.addEventListener('click', () => {
      state.novelToken = root.querySelector('#op4_token').value.trim();
      state.settings.referenceMode = root.querySelector('#op4_ref_mode').value;
      state.autoIllustrate = root.querySelector('#op4_auto_illus').checked;
      state.settings.autoDetectNpc = root.querySelector('#op4_auto_npc').checked;
      saveState();
      setStatus('ok', 'Réglages sauvegardés.');
    });

    root.querySelector('#op4_btn_illustrate')?.addEventListener('click', async () => {
      const tok = root.querySelector('#op4_token')?.value?.trim();
      if (tok) { state.novelToken = tok; saveState(); }
      const ctx = getCtx();
      const chatArr = Array.isArray(ctx?.chat) ? ctx.chat : [];
      let lastIdx = -1;
      for (let i = chatArr.length - 1; i >= 0; i--) {
        if (!chatArr[i]?.is_system && !chatArr[i]?.is_user && chatArr[i]?.mes) {
          lastIdx = i;
          break;
        }
      }
      if (lastIdx < 0) {
        setStatus('err', 'Aucun message du bot trouvé dans ce chat.');
        return;
      }
      const lastMsg = chatArr[lastIdx];
      const msgEl = document.querySelector('#chat .mes[mesid="' + lastIdx + '"]');
      startPanelBusy('Analyse de la scène…');
      uiStatus = null;
      try {
        await illustrateTextMessage(lastMsg.mes, msgEl, String(lastIdx));
        setStatus('ok', 'Illustration sauvegardée et ajoutée dans le chat !');
      } catch (e) {
        addDiag('Scène', 'err', e.message);
        setStatus('err', e.message);
      } finally {
        stopPanelBusy();
        renderPanel();
      }
    });

    root.querySelector('#op4_btn_quick_bg')?.addEventListener('click', () => {
      activeTab = 'bg';
      uiStatus = { kind: 'info', text: 'Choisis un lieu ou lance l’analyse du dernier message.' };
      renderPanel();
    });

    // Persos tab
    root.querySelector('#op4_persona_prev')?.addEventListener('click', () => {
      if (availablePersonas.length <= 1) return;
      const nextIdx = (activePersonaIdx - 1 + availablePersonas.length) % availablePersonas.length;
      switchActivePersona(availablePersonas[nextIdx]);
    });
    root.querySelector('#op4_persona_next')?.addEventListener('click', () => {
      if (availablePersonas.length <= 1) return;
      const nextIdx = (activePersonaIdx + 1) % availablePersonas.length;
      switchActivePersona(availablePersonas[nextIdx]);
    });
    root.querySelector('#op4_persona_select')?.addEventListener('change', (ev) => {
      const val = ev.target.value;
      if (val) switchActivePersona(val);
    });
    root.querySelector('#op4_sync_st')?.addEventListener('click', () => {
      const res = syncBotAndPersona(true);
      const u = state.characters.find(c => c.role === 'user');
      const b = state.characters.find(c => c.role === 'bot');
      addDiag('Avatar', u?.avatarUrl ? 'ok' : 'info', 'Persona ' + (u?.name || '?') + ' — avatar: ' + (u?.avatarUrl || 'non trouvé'));
      addDiag('Avatar', b?.avatarUrl ? 'ok' : 'info', 'Bot ' + (b?.name || '?') + ' — avatar: ' + (b?.avatarUrl || 'non trouvé'));
      setStatus('ok', 'Synchronisé : ' + (res.personaName || 'Persona') + ' & ' + (res.botName || 'aucun bot actif') + '.');
    });
    root.querySelector('#op4_add_npc')?.addEventListener('click', () => openCharacterEditor(null));
    root.querySelectorAll('[data-open-char]').forEach(btn => {
      btn.onclick = () => openCharacterEditor(btn.getAttribute('data-open-char'));
    });

    // Décor tab
    root.querySelector('#op4_bg_same_artist')?.addEventListener('change', (ev) => {
      state.settings.backgroundKeepMainArtist = ev.target.checked;
      saveState();
      renderPanel();
    });
    root.querySelector('#op4_bg_save_settings')?.addEventListener('click', () => {
      state.settings.autoBackgroundEnabled = root.querySelector('#op4_bg_auto').checked;
      state.settings.backgroundKeepMainArtist = root.querySelector('#op4_bg_same_artist').checked;
      const artistEl = root.querySelector('#op4_bg_artist');
      if (artistEl) state.settings.backgroundArtistPrefix = artistEl.value.trim();
      state.settings.backgroundRatio = root.querySelector('#op4_bg_ratio').value;
      state.settings.backgroundStyleSuffix = root.querySelector('#op4_bg_suffix').value.trim();
      state.settings.backgroundNegativeExtra = root.querySelector('#op4_bg_neg').value.trim();
      saveState();
      setStatus('ok', 'Réglages décor enregistrés.');
    });
    root.querySelector('#op4_bg_analyze_now')?.addEventListener('click', async () => {
      const ctx = getCtx();
      const lastMsg = Array.isArray(ctx?.chat) ? [...ctx.chat].reverse().find(m => !m.is_system && !m.is_user) : null;
      if (!lastMsg?.mes) {
        setStatus('err', 'Aucun message du bot trouvé dans ce chat.');
        return;
      }
      startPanelBusy('Analyse du décor…');
      uiStatus = null;
      try {
        const res = await analyzeAndMaybeUpdateBackground(lastMsg.mes, true);
        if (res.changed) {
          setStatus('ok', (res.reused ? 'Décor réutilisé (0 Anlas) : ' : 'Décor créé : ') + (res.name || 'Nouveau lieu'));
        } else {
          setStatus('info', 'Aucun changement de décor détecté (' + res.reason + ').');
        }
      } catch (e) {
        addDiag('Décor', 'err', e.message);
        setStatus('err', e.message);
      } finally {
        stopPanelBusy();
        renderPanel();
      }
    });
    root.querySelector('#op4_bg_gen_now')?.addEventListener('click', async () => {
      state.settings.backgroundKeepMainArtist = root.querySelector('#op4_bg_same_artist').checked;
      const artistEl = root.querySelector('#op4_bg_artist');
      if (artistEl) state.settings.backgroundArtistPrefix = artistEl.value.trim();
      state.settings.backgroundRatio = root.querySelector('#op4_bg_ratio').value;
      state.settings.backgroundStyleSuffix = root.querySelector('#op4_bg_suffix').value.trim();
      state.settings.backgroundNegativeExtra = root.querySelector('#op4_bg_neg').value.trim();
      saveState();

      const p = root.querySelector('#op4_bg_prompt_now').value.trim();
      const n = root.querySelector('#op4_bg_name_now').value.trim() || 'Décor personnalisé';
      startPanelBusy('Création du décor…');
      uiStatus = null;
      try {
        const res = await generateBackground({ name: n, prompt: p, saveToPresets: false });
        setStatus('ok', 'Décor unique créé pour ce bot !' + (res.uploaded ? ' (sauvegardé)' : ''));
      } catch (e) {
        addDiag('Décor', 'err', e.message);
        setStatus('err', e.message);
      } finally {
        stopPanelBusy();
        renderPanel();
      }
    });
    root.querySelector('#op4_last_bg_img')?.addEventListener('click', () => {
      if (lastBgPreview?.dataUrl && lastBgPreview?.meta) openLightbox(lastBgPreview.dataUrl, lastBgPreview.meta);
    });
    root.querySelector('#op4_bg_clear_chat')?.addEventListener('click', () => {
      const bCtx = getCurrentBotContext();
      saveChatBgPointer(getCurrentChatId(), bCtx.botKey, null, true);
      clearChatBackgroundCss();
      lastBgPreview = null;
      lastAnalyzedBgKey = '';
      setStatus('info', 'Décor retiré de ce chat (conservé dans les décors de ce bot).');
    });
    root.querySelectorAll('[data-claim-orphan-bg]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-claim-orphan-bg'));
        const item = legacyOrphanBgsCache[idx];
        if (!item) return;
        await assignOrphanBgToCurrentBot(item);
        setStatus('ok', 'Ancien décor associé à ce bot et appliqué !');
      };
    });
    root.querySelectorAll('[data-reuse-bot-bg]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-reuse-bot-bg'));
        const item = botSavedBgsCache[idx];
        if (!item) return;
        await applySavedBackgroundItem(item);
        setStatus('ok', 'Décor « ' + (item.meta?.name || 'Décor') + ' » réappliqué (0 Anlas) !');
      };
    });
    root.querySelectorAll('[data-regen-bot-bg]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-regen-bot-bg'));
        const item = botSavedBgsCache[idx];
        if (!item) return;
        const p = item.meta?.cleanPrompt || item.meta?.mainPrompt || '';
        const n = item.meta?.name || 'Décor';
        startPanelBusy('Nouvelle version de « ' + n + ' »…');
        uiStatus = null;
        try {
          await generateBackground({ name: n, prompt: p });
          setStatus('ok', 'Nouvelle version générée pour « ' + n + ' » !');
        } catch (e) {
          addDiag('Décor', 'err', e.message);
          setStatus('err', e.message);
        } finally {
          stopPanelBusy();
          renderPanel();
        }
      };
    });
    root.querySelectorAll('[data-del-bot-bg]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-del-bot-bg'));
        const item = botSavedBgsCache[idx];
        if (!item) return;
        await galleryDeleteByItem(item.chatId || BG_CHAT_ID, item.mesId, item.itemId);
        setStatus('info', 'Décor « ' + (item.meta?.name || 'Décor') + ' » supprimé.');
      };
    });
    root.querySelectorAll('[data-use-bg]').forEach(btn => {
      btn.onclick = async () => {
        const bg = state.backgrounds.find(b => b.id === btn.getAttribute('data-use-bg'));
        if (!bg) return;
        startPanelBusy('Application de « ' + bg.name + ' »…');
        uiStatus = null;
        try {
          const res = await applyOrGenerateBotBackground({ name: bg.name, prompt: bg.prompt, forceNew: false });
          setStatus('ok', (res.reused ? 'Décor existant réutilisé : ' : 'Décor créé : ') + bg.name + ' !');
        } catch (e) {
          addDiag('Décor', 'err', e.message);
          setStatus('err', e.message);
        } finally {
          stopPanelBusy();
          renderPanel();
        }
      };
    });

    // Style tab
    root.querySelector('#op4_save_style')?.addEventListener('click', () => {
      state.settings.model = root.querySelector('#op4_model').value;
      state.settings.positivePrefix = root.querySelector('#op4_pos').value.trim();
      state.settings.negativePrompt = root.querySelector('#op4_neg').value.trim();
      state.settings.steps = Number(root.querySelector('#op4_steps').value) || 28;
      state.settings.promptGuidance = Number(root.querySelector('#op4_cfg').value) || 5;
      state.settings.guidanceRescale = Number(root.querySelector('#op4_rescale').value) || 0;
      state.settings.ucPreset = Number(root.querySelector('#op4_uc').value) || 0;
      state.settings.defaultRatio = root.querySelector('#op4_ratio').value;
      state.settings.lockStyleIgnoreLlm = root.querySelector('#op4_lock_style').checked;
      saveState();
      setStatus('ok', 'Style & réglages enregistrés.');
    });

    // Proxy tab
    root.querySelector('#op4_test_proxy')?.addEventListener('click', async () => {
      state.proxyProtocol = root.querySelector('#op4_proto').value;
      state.proxyUrl = root.querySelector('#op4_proxy_url').value.trim();
      state.proxyKey = root.querySelector('#op4_proxy_key').value.trim();
      state.proxyModel = root.querySelector('#op4_proxy_model').value.trim();
      saveState();
      startPanelBusy('Test du proxy…');
      uiStatus = null;
      try {
        const res = await callProxyLLM([{ role: 'user', content: 'Reply OK' }], true);
        addDiag('Proxy', 'ok', 'Connexion réussie (' + res.protocol + ').');
        setStatus('ok', 'Connecté en ' + res.protocol + ' !');
      } catch (e) {
        addDiag('Proxy', 'err', e.message);
        setStatus('err', e.message);
      } finally {
        stopPanelBusy();
        renderPanel();
      }
    });
  }

  // -------------------------------------------------------------------------
  // 9. BOOTSTRAP & ÉVÉNEMENTS SILLYTAVERN
  // -------------------------------------------------------------------------
  function hookSillyTavern() {
    syncBotAndPersona();
    restoreChatBackground().catch(() => {});
    mountUI();

    if (hooksRegistered) return;
    const ctx = getCtx();
    if (!ctx?.eventSource || !ctx?.event_types) return;
    hooksRegistered = true;

    if (ctx.event_types.APP_READY) {
      ctx.eventSource.on(ctx.event_types.APP_READY, () => {
        syncBotAndPersona();
        restoreChatBackground().catch(() => {});
        mountUI();
        restoreImagesForVisibleChat().catch(() => {});
        setTimeout(() => {
          restoreImagesForVisibleChat().catch(() => {});
          restoreChatBackground().catch(() => {});
        }, 500);
        setTimeout(() => restoreChatBackground().catch(() => {}), 1500);
        setTimeout(() => restoreChatBackground().catch(() => {}), 2600);
      });
    }

    if (ctx.event_types.CHAT_CHANGED) {
      ctx.eventSource.on(ctx.event_types.CHAT_CHANGED, () => {
        lastBgPreview = null;
        lastAnalyzedBgKey = '';
        botSavedBgsCache = [];
        syncBotAndPersona();
        restoreChatBackground().catch(() => {});
        renderPanel();
        setTimeout(() => {
          if (syncBotAndPersona().changed) renderPanel();
          restoreImagesForVisibleChat().catch(() => {});
          restoreChatBackground().catch(() => {});
        }, 350);
        setTimeout(() => {
          if (syncBotAndPersona().changed) renderPanel();
          restoreImagesForVisibleChat().catch(() => {});
          restoreChatBackground().catch(() => {});
        }, 1200);
        setTimeout(() => restoreChatBackground().catch(() => {}), 2600);
      });
    }

    if (ctx.event_types.CHARACTER_SELECTED) {
      ctx.eventSource.on(ctx.event_types.CHARACTER_SELECTED, () => {
        syncBotAndPersona();
        renderPanel();
        setTimeout(() => {
          if (syncBotAndPersona().changed) renderPanel();
          restoreChatBackground().catch(() => {});
        }, 150);
        setTimeout(() => {
          if (syncBotAndPersona().changed) renderPanel();
          restoreChatBackground().catch(() => {});
        }, 700);
      });
    }

    if (ctx.event_types.MORE_MESSAGES_LOADED) {
      ctx.eventSource.on(ctx.event_types.MORE_MESSAGES_LOADED, () => {
        setTimeout(() => {
          restoreImagesForVisibleChat().catch(() => {});
          restoreChatBackground().catch(() => {});
        }, 150);
      });
    }

    if (ctx.event_types.CHARACTER_MESSAGE_RENDERED) {
      ctx.eventSource.on(ctx.event_types.CHARACTER_MESSAGE_RENDERED, async (mesId) => {
        if (!state.enabled) return;
        const mesKey = String(mesId);
        const msgEl = document.querySelector('#chat .mes[mesid="' + mesKey + '"]');
        const msg = ctx.chat?.[mesId]?.mes || '';

        // Restore saved gallery images for this message if present (prevents sun placeholder & double gen)
        const existingSaved = await galleryGetRecord(getCurrentChatId(), mesKey);
        if (existingSaved && Array.isArray(existingSaved.items) && existingSaved.items.length > 0) {
          const mesText = msgEl?.querySelector('.mes_text');
          if (mesText && !mesText.querySelector('.op4-inline-wrap[data-op4-key="' + existingSaved.key + '"]')) {
            const broken = mesText.querySelector('img[data-iig-instruction], img[src="[IMG:GEN]"]');
            if (broken) renderInlineImageCardFromRecord(existingSaved, broken);
            else {
              const holder = document.createElement('div');
              mesText.appendChild(holder);
              renderInlineImageCardFromRecord(existingSaved, holder);
            }
          }
          return;
        }

        // Skip automatic generation on greeting message (#0 or before user sends their 1st message)
        const mesIdx = Number(mesId);
        const chatList = Array.isArray(ctx?.chat) ? ctx.chat : [];
        const hasUserMessage = chatList.some(m => m && m.is_user && !m.is_system && String(m.mes || '').trim());
        if (mesIdx === 0 || !hasUserMessage) {
          const skipKey = getCurrentChatId() + '::' + mesKey;
          if (!processedGreetingSkips.has(skipKey)) {
            processedGreetingSkips.add(skipKey);
            addDiag('Scène', 'info', 'Message de salutation ignoré (en attente de ton 1er message).');
          }
          return;
        }

        if (state.settings.autoDetectNpc) {
          const unknowns = detectUnknownNpcs(msg);
          if (unknowns.length > 0 && !document.querySelector('.op4-modal')) {
            openCharacterEditor(null, unknowns[0]);
          }
        }

        // 1. Handle inline <img data-iig-instruction> tags first (wait before deciding autoIllustrate!)
        const handledInline = await processInlineTagsInMessage(mesId);
        let bgHandled = processedBgMesIds.has(mesKey);

        // 2. Only auto-illustrate if NO inline tag & NO existing image/loader exists on this message
        const alreadyHasVisual = Boolean(msgEl?.querySelector('.op4-inline-wrap, .op4-inline-loading, img[data-iig-instruction]'));
        if (!handledInline && state.autoIllustrate && !alreadyHasVisual && !inFlightMesIds.has(mesKey)) {
          try {
            const res = await illustrateTextMessage(msg, msgEl, mesKey);
            if (res?.bgHandled) bgHandled = true;
          } catch (err) {
            addDiag('Scène', 'err', err?.message || String(err));
          }
        }

        // 3. Analyze background sequentially AFTER any scene image (prevents concurrent NovelAI 429 & proxy clashes)
        if (!bgHandled && state.settings.autoBackgroundEnabled && !processedBgMesIds.has(mesKey)) {
          processedBgMesIds.add(mesKey);
          try {
            const bgRes = await analyzeAndMaybeUpdateBackground(msg, false);
            if (bgRes?.changed) addDiag('Décor', 'ok', 'Décor auto : ' + (bgRes.name || 'Nouveau lieu'));
          } catch (err) {
            addDiag('Décor', 'err', err?.message || String(err));
          }
        }
      });
    }

    // Immediate restore pass on boot (covers Android tab reloads!)
    loadAllCharRefsToCache().catch(() => {});
    refreshGalleryStats().catch(() => {});
    setTimeout(() => {
      restoreImagesForVisibleChat().catch(() => {});
      restoreChatBackground().catch(() => {});
    }, 400);
    setTimeout(() => {
      restoreImagesForVisibleChat().catch(() => {});
      restoreChatBackground().catch(() => {});
    }, 1500);
  }

  // Mount safely whether APP_READY already fired or not
  let tries = 0;
  const bootTimer = setInterval(() => {
    tries++;
    if (mountUI() || tries > 30) {
      clearInterval(bootTimer);
      hookSillyTavern();
    }
  }, 400);

  globalThis[MODULE_KEY] = {
    version: '4.8.7',
    getState: () => state,
    getDiagLogs: () => diagLogs,
    getCurrentBotContext,
    getAvailablePersonas,
    switchActivePersona,
    restoreImagesForVisibleChat,
    restoreChatBackground,
    clearChatBackgroundCss,
    getBotSavedBackgrounds,
    assignOrphanBgToCurrentBot,
    findMatchingBotBackground,
    applySavedBackgroundItem,
    applyOrGenerateBotBackground,
    refreshGalleryStats,
    galleryGetAllImages,
    syncBotAndPersona,
    resolvePersonaAvatarUrl,
    resolveBotAvatarUrl,
    getCharRefKey,
    loadCharRefConfig,
    saveCharRefConfig,
    findCharacterForm,
    resolveSelectedRefForCharacter,
    preparePreciseRefPngDataUrl,
    buildNovelPayload,
    generateBackground,
    analyzeAndMaybeUpdateBackground,
    analyzeCharacterSheetDeep,
    openCharacterEditor,
    openPromptInspector,
    openGalleryImageDetail,
  };
})();
`;

  const readmeFr = `# Opus Pro v4.8.7 — Extension SillyTavern

Extension autonome en français, conçue spécialement pour téléphone et **NovelAI Opus**.
Inspirée par **aceenvw/notsosillynotsoimages** & **0xl0cal/sillyimages** (licence **AGPL-3.0-only**).

## Nouveautés v4.8.7

- **Aucune génération auto sur le message de salutation** : quand tu ouvres un nouveau bot, Opus Pro attend que tu aies envoyé ton 1er message avant de déclencher l’illustration auto, le décor auto ou les tags \`[IMG:GEN]\` (tu peux toujours illustrer manuellement avec le bouton).
- **Changement direct de Persona dans Persos** : sélectionne ou fais défiler tes Personas (\`‹\` / menu / \`›\`) directement dans l’onglet **Persos** pour mettre à jour SillyTavern et ta fiche **Mon Persona** en 1 geste.
- **Synchro bot instantanée & bouton Réinitialiser** : corrige la fuite du bot précédent à l’ouverture d’un nouveau bot et ajoute un bouton **Réinitialiser** dans la fiche personnage.

## Nouveautés v4.8.6

- **Isolation totale des fiches par Bot, Persona & NPC** :
  - Chaque Bot et chaque Persona garde désormais sa propre fiche enregistrée (apparence, univers, versions/transformations, négatifs) sans jamais déborder sur un nouveau bot ou un nouveau RP.
  - Les NPC ajoutés dans un bot restent propres à ce bot et ne polluent pas les nouveaux RP avec d’autres bots.

## Nouveautés v4.8.5

- **Priorité CSS \`!important\` & récupération des anciens décors** :
  - Force l’affichage sur \`#bg1\` et \`#bg_custom\` avec priorité \`!important\` pour qu’aucun thème SillyTavern ne masque le décor actif.
  - Permet de récupérer en 1 clic les **Anciens décors sans bot** dans l’onglet **Décor** et détaille l’état du décor dans l’onglet **Journal**.

## Nouveautés v4.8.4

- **Affichage automatique garanti à l’entrée du chat** :
  - Récupère et migre automatiquement les anciens décors (créés avant la 4.8.3) vers leur bot correspondant.
  - Empêche SillyTavern d’écraser le décor après le chargement du chat grâce à une surveillance directe de \`#bg1\` et \`#bg_custom\` (active uniquement tant que tu es dans le bot).
  - Réutilise automatiquement un décor du bot si les messages récents du chat correspondent à un lieu déjà enregistré.

## Nouveautés v4.8.3

- **Décors 100 % isolés par bot (jamais globaux ni hors bot)** :
  - Chaque décor généré est lié uniquement au bot actif (\`botKey\`) — changer de bot ou revenir sur l’écran d’accueil de SillyTavern retire proprement le décor précédent (\`clearChatBackgroundCss()\`) et n’étend plus jamais le décor d’un bot aux autres écrans.
- **Réutilisation automatique par lieu (0 Anlas)** :
  - Tous les décors créés pour un bot sont conservés dans sa liste **Décors enregistrés pour <Bot>** (onglet **Décor**).
  - Quand le RP retourne dans un lieu déjà visité (même endroit et même moment/météo), Opus Pro réapplique l’image existante instantanément sans en régénérer une nouvelle.

## Nouveautés v4.8.2

- **Restauration permanente du décor (background)** : les décors sont désormais restaurés depuis **IndexedDB** (plus aucune limite \`localStorage\` de 5 Mo) au démarrage, après chargement de SillyTavern, au changement de chat et avec le bouton **Recharger les images** dans **Journal** (avec passes décalées à 400 ms / 1500 ms pour que SillyTavern n’écrase plus le fond).

## Nouveautés v4.8.1

- **Tenues du chat prioritaires à 100 % sur les vêtements par défaut** :
  - Suppression automatique des lignes \`Outfit: ...\` copiées depuis SillyTavern dans l’apparence quand le chat décrit une autre tenue ou un déshabillage.
  - Suppression automatique des vêtements par défaut (nœud papillon, bretelles, costume…) injectés en négatif individuel si la scène change de tenue — indispensable pour empêcher les tags canoniques (ex. *Husk*) de remettre le costume de série.
- **Prompt DeepSeek mis à jour (Règle 13 + Règles 6 & 9)** : demande explicitement à DeepSeek de lire les 12 derniers messages en priorité pour les vêtements/coiffures et de choisir la bonne \`version/transformation\` (\`Humain\`, \`Chat\`…).

## Nouveautés v4.8.0

- **Versions & Transformations nommées par personnage** : dans chaque fiche (Persona, Bot, NPC), créez autant de versions que vous voulez (*Humain*, *Chat*, *Transformation*, *Démon*…) avec un bouton **+ Ajouter** toujours accessible.
- **Version 100 % texte (0 Anlas) OU image de référence cachée (+5 Anlas)** : chaque version possède son propre prompt positif, sa coiffure, sa tenue, son prompt négatif et une consigne (« quand l’utiliser »), avec choix **Remplace la fiche de base** vs **S’ajoute à la fiche de base**. L’import d’images de référence reste caché derrière un bouton dédié jusqu’à ce que vous cliquiez dessus.
- **Choix automatique par le proxy séparé** : en lisant les 12 derniers messages du RP, le modèle détecte dans quelle forme chaque personnage se trouve et injecte la bonne version (texte et/ou image active) dans NovelAI.

## Nouveautés v4.7.0

- **Décors réparés sur NovelAI V5** : corrige l’erreur **HTTP 500 Internal Server Error** lors de la génération de background en envoyant \`v4_prompt\` et \`v4_negative_prompt\` (avec \`char_captions: []\`).
- **Analyse profonde des tenues & coiffures (12 messages)** : les balises inline \`<img data-iig-instruction>\` écrites par le modèle de RP ne sont plus utilisées aveuglément — dès que votre proxy séparé est configuré, tout passe par lui avec les 12 derniers messages du RP pour suivre fidèlement les vêtements, déshabillages et coiffures.
- **Bouton « Prompt » bien visible & toujours au-dessus de l’image** : corrige le \`z-index\` (\`100020\` > \`99999\`) et les variables CSS dans la visionneuse plein écran et les cartes du chat, avec bouton **Télécharger** intégré.
- **Images de référence masquées par défaut** : chaque fiche perso reste claire et légère — le bloc de références n’apparaît que lorsque vous appuyez sur **Utiliser des images de référence**.

## Nouveautés v4.6.0

- **Avatars Persona & Bot réparés** : la fiche Persona n’affiche plus l’image du bot (suppression du sélecteur \`#avatar_load_preview\` et séparation stricte \`/User Avatars/\` vs \`/characters/\`).
- **Onglet « Images » (Images générées)** : galerie permanente (scènes + décors) conservée même après fermeture de SillyTavern. Touchez une image pour voir le prompt positif, négatif, les prompts des personnages, le modèle, les réglages, le seed et la date, avec boutons **Copier le prompt**, **Télécharger** et **Supprimer**.
- **Images de référence par personnage en sections nommées** : importez plusieurs images dans des sections nommées (ex. *Humain*, *Transformation*), stockées séparément pour chaque Bot, Persona et NPC dans IndexedDB. Choisissez l’image active sans supprimer les autres, activez/désactivez facilement, basculez en mode texte seul (0 Anlas), et laissez le modèle choisir la bonne section automatiquement.
- **Precise Reference V4.5 & V5 vérifié** : recadrage/padding PNG automatique (\`1024×1536\`, \`1536×1024\` ou \`1472×1472\`), fidélité inversée correctement (\`1 - fidelity\`), envoi JSON (V4.5) et \`multipart/form-data\` + \`director_reference_images_cached\` (V5).

## Nouveautés v4.5.0

- **Sauvegarde permanente des images (IndexedDB)** : chaque illustration générée est conservée automatiquement même si Android recharge l’onglet SillyTavern. Fini les icônes d’image cassée !
- **Versions multiples (swipes \`‹ 1 / 3 ›\`)** : cliquer sur **Régénérer** garde toutes les images précédentes et vous permet de naviguer librement entre elles dans le chat ou en plein écran.
- **Suppression manuelle sécurisée** : bouton **Suppr.** (double confirmation) pour ne retirer que la version affichée quand vous le décidez.

## Nouveautés v4.4.0

- **Design chaleureux et humain** : refonte complète de l’interface (palette encre sombre / crème / terre cuite, onglets soulignés, typographie éditoriale, zéro look « tableau de bord IA »).
- **Fini les doubles images** : verrou par message + file d’attente séquentielle pour NovelAI. Le décor est généré proprement après la scène sans collision.
- **Analyse complète des tenues & coiffures** : lit les 4 derniers messages du chat et remplace automatiquement la tenue/coiffure par défaut dès que la scène les change (pyjama, torse nu, cheveux attachés/mouillés, etc.).
- **Avatar Persona réparé** : détecte la vraie image sélectionnée dans SillyTavern (avec secours propre sur initiales).
- **Chronomètre animé** : barre et carte de chargement animées avec compteur en temps réel (\`0.0s\`, \`1.2s\`…).
- **Onglet Journal (Diagnostic)** : liste l’état de chaque composant et les dernières erreurs (sans aucune clé API) avec bouton **Copier le rapport**.

## Nouveautés v4.3.0

- **Règles de prompt Manhwa BL & symboles d’émotion (manpu)** : ajoute automatiquement les effets visuels manga/manhwa (*anger vein*, *floating hearts*, *sweatdrop*, *trembling*, *motion lines*, *steam*, *gloom*, *exclamation/question mark*, *sparkles*, *rose petals*, *bokeh*) ainsi qu’une direction visuelle **BL manhwa** soignée sans toucher à votre artiste verrouillé.

## Nouveautés v4.2.0

- **Description SillyTavern modifiable & complète** : la box *Description détectée dans SillyTavern* n’est plus coupée et peut être modifiée librement (avec bouton **Recharger ST** pour Bot et Persona).
- **Fermeture sans quitter l’extension** : fermer une fiche personnage, l’inspecteur de prompt ou la visionneuse vous garde dans le panneau **Extensions** au lieu de vous renvoyer dans le chat.
- **Analyse approfondie manuelle (série / film / jeu)** : bouton dédié dans chaque fiche personnage qui passe **uniquement** par votre proxy séparé pour détecter l’œuvre d’origine, le tag canonique, l’apparence, la tenue et les négatifs.

## Fonctionnalités clés

- **Détection automatique** de **Mon Persona** et du **Bot** actifs dans SillyTavern (avec avatar + description).
- **Fiches cliquables** pour Persona, Bot et chaque NPC : prompt positif, prompt négatif individuel (Undesired bleed-safe), position X, coiffure, tenue, et image de référence optionnelle.
- **Prompts Character natifs NovelAI V4.5 / V5** : \`base_caption\` + \`v4_prompt.caption.char_captions\` + \`v4_negative_prompt.caption.char_captions\`.
- **Inspecteur de prompt au clic sur chaque image** : bouton **Voir le prompt** + **Régénérer** dans la visionneuse plein écran.
- **Générateur de Background dédié** : analyse auto à chaque nouveau message du bot via le proxy séparé, son propre artiste (optionnel), ratio 16:9 et application directe au fond du chat.
- **Proxy OpenAI/DeepSeek réparé** : utilise \`/v1/chat/completions\` en mode Auto pour éliminer définitivement l’erreur **405 Method not allowed**.
`;

  const patches: ExtensionPatchInfo[] = [
    {
      id: 'v4-rewrite',
      title: 'Refonte complète v4.0.0 (sans le vieux code confus)',
      target: 'index.js & style.css (écrits à zéro)',
      applied: true,
      summary: 'Remplace les 14 100 lignes héritées par une extension française tactile de ~800 lignes claire et rapide sur téléphone.',
      beforeSnippet: '14 108 lignes anglaises héritées, 200 menus empilés',
      afterSnippet: '5 onglets tactiles en français : Générer, Persos, Décor, Style, Proxy',
    },
    {
      id: 'v4-auto-sync',
      title: 'Détection automatique de Mon Persona & du Bot',
      target: 'syncBotAndPersona() + CHAT_CHANGED',
      applied: true,
      summary: 'Lit automatiquement nom, avatar et description du bot et du persona actifs dans SillyTavern.',
      beforeSnippet: 'Saisie manuelle sans avatar ni détection du chat actif',
      afterSnippet: 'Cartes cliquables Mon Persona / Bot / NPCs avec éditeur complet',
    },
    {
      id: 'v4-char-captions',
      title: 'Prompts Character natifs NovelAI (Positif + Négatif individuel)',
      target: 'buildNovelPayload() → v4_prompt & v4_negative_prompt',
      applied: true,
      summary: 'Chaque personnage a son bloc positif, son bloc négatif bleed-safe et sa coordonnée X/Y séparée du main prompt.',
      beforeSnippet: 'use_coords: false, char_captions négatif vide ""',
      afterSnippet: 'use_coords: true, char_captions positif + négatif par personnage',
    },
    {
      id: 'v4-prompt-inspector',
      title: 'Inspecteur de prompt au clic sur chaque image générée',
      target: 'openLightbox() + openPromptInspector()',
      applied: true,
      summary: 'Cliquer sur une image ouvre la visionneuse plein écran avec Voir le prompt, Copier tout et Régénérer.',
      beforeSnippet: 'Aucun moyen simple de voir le prompt exact envoyé',
      afterSnippet: 'Affiche main prompt, main négatif, chaque personnage et seed',
    },
    {
      id: 'v4-dedicated-bg',
      title: 'Background dédié avec son propre artiste et application directe',
      target: 'generateBackground() → #bg1 / #bg_custom + /api/backgrounds/upload',
      applied: true,
      summary: 'Permet de choisir un artiste différent pour les décors, de tester en 1 clic et d’appliquer instantanément le fond au chat.',
      beforeSnippet: 'Dépendait uniquement de bg_prompt et d’une commande /bg fragile',
      afterSnippet: 'Artiste décor optionnel + bouton Générer maintenant + cache persistant',
    },
    {
      id: 'v4-proxy-405',
      title: 'Proxy OpenAI/DeepSeek réparé (zéro erreur 405)',
      target: 'callProxyLLM()',
      applied: true,
      summary: 'Essaie automatiquement /v1/chat/completions en mode Auto (compatible DeepSeek, OpenRouter et Gemini).',
      beforeSnippet: 'Forçait /v1beta/models/...:generateContent → HTTP 405',
      afterSnippet: 'Mode Auto : OpenAI-compatible puis Gemini avec test intégré',
    },
  ];

  return {
    indexJs,
    styleCss,
    manifestJson,
    readmeFr,
    promptRulesMd: config.settings.customPromptRules,
    configJson: seedJson,
    patches,
  };
}

export function copyLicenseFilesToDir(destDir: string) {
  const baseDir = path.resolve(process.cwd(), 'extension-base');
  const licenseSrc = path.join(baseDir, 'LICENSE');
  if (fs.existsSync(licenseSrc)) {
    fs.copyFileSync(licenseSrc, path.join(destDir, 'LICENSE'));
  }
}
