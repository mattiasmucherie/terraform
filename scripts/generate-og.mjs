/**
 * Generates static/og-image.png (1200x630) using Playwright + Chromium.
 * Run once: node scripts/generate-og.mjs
 */
import { chromium } from "@playwright/test";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, "../static/og-image.png");

// Inline the mars-landscape SVG so it works without a server
const marsLandscapePath = path.resolve(
  __dirname,
  "../static/illustrations/mars-landscape.svg"
);
const marsLandscapeSvg = fs.existsSync(marsLandscapePath)
  ? fs.readFileSync(marsLandscapePath, "utf8")
  : "";
const marsLandscapeDataUri = marsLandscapeSvg
  ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(marsLandscapeSvg)}`
  : "";

const hexPattern = encodeURIComponent(
  `<svg width="86" height="100" xmlns="http://www.w3.org/2000/svg"><g stroke="#ff9062" stroke-width="0.5" stroke-opacity="0.05" fill="none"><polygon points="43,0 86,25 86,75 43,100 0,75 0,25"/></g></svg>`
);

const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<link
  href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap"
  rel="stylesheet"
/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background-color: #140d09;
    background-image: url("data:image/svg+xml,${hexPattern}");
    background-size: 86px 100px;
    font-family: "Space Grotesk", sans-serif;
    position: relative;
  }

  /* Radial orange glow */
  .glow {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      ellipse 70% 55% at 48% 52%,
      rgba(255, 144, 98, 0.13) 0%,
      transparent 70%
    );
  }

  /* Mars landscape on the right */
  .mars-img {
    position: absolute;
    right: -60px;
    bottom: 0;
    width: 560px;
    opacity: 0.18;
  }

  /* Content */
  .content {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 88px;
    gap: 0;
  }

  /* Generation label */
  .gen {
    color: #f5282b;
    font-size: 13px;
    letter-spacing: 0.28em;
    font-weight: 700;
    text-transform: uppercase;
    margin-bottom: 20px;
    opacity: 0.9;
  }

  /* Title */
  .title {
    color: #ff9062;
    font-size: 86px;
    font-weight: 700;
    letter-spacing: 0.04em;
    line-height: 1;
    text-transform: uppercase;
    text-shadow:
      0 0 40px rgba(255, 144, 98, 0.5),
      0 0 80px rgba(255, 144, 98, 0.2);
    margin-bottom: 22px;
  }

  /* Tagline */
  .tagline {
    color: #feede7;
    font-size: 26px;
    font-weight: 400;
    letter-spacing: 0.02em;
    opacity: 0.75;
    max-width: 580px;
    line-height: 1.45;
  }

  /* Bottom-right domain */
  .domain {
    position: absolute;
    bottom: 32px;
    right: 48px;
    color: #ff9062;
    font-size: 14px;
    letter-spacing: 0.16em;
    font-weight: 600;
    text-transform: uppercase;
    opacity: 0.5;
  }

  /* Top-left sector label */
  .sector {
    position: absolute;
    top: 32px;
    left: 88px;
    color: #feede7;
    font-size: 11px;
    letter-spacing: 0.22em;
    opacity: 0.2;
    text-transform: uppercase;
  }

  /* Vertical accent bar */
  .accent {
    position: absolute;
    left: 64px;
    top: 50%;
    transform: translateY(-50%);
    width: 4px;
    height: 200px;
    background: linear-gradient(180deg, #ff9062, #ff793e);
    opacity: 0.7;
  }
</style>
</head>
<body>
  <div class="glow"></div>
  ${marsLandscapeDataUri ? `<img class="mars-img" src="${marsLandscapeDataUri}" alt="" />` : ""}
  <div class="accent"></div>
  <div class="content">
    <span class="gen">Generation 1</span>
    <h1 class="title">Terraranking</h1>
    <p class="tagline">Track your conquest of Mars — log games, rank players, watch the red planet turn green.</p>
  </div>
  <span class="sector">Sec: Olympus-7 · Grid A-14</span>
  <span class="domain">terraranking.mucherie.com</span>
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.screenshot({ path: outPath, type: "png" });
await browser.close();

console.log(`OG image written to ${outPath}`);
