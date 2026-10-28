---
title: "Iwak — 3D Card Game & AI"
ctx: "Personal · 2026 · Side project"
tags: ["TypeScript", "Three.js", "Web Worker", "Monte Carlo", "Vite", "Playwright"]
github: "https://github.com/PierreLEDEZ/iwak"
link: "/iwak/"
image: "/images/projects/iwak.jpg"
order: 0
lang: "en"
alternateSlug: "iwak"
personal: true
published: false
---

3D card game playable in the browser, 2 to 4 players against computer opponents — no server, nothing to install. The rules run in a Web Worker and are the single authority: the page only renders a filtered view, and the AI receives that same view. It cannot cheat, by construction.

With 3 and 4 players, the AI runs a Monte Carlo search over worlds consistent with what it sees, and beats the heuristic in over 80% of games — measured over hundreds of games, not assumed. TypeScript port of an earlier Python version, checked against it on 90 recorded games. A full game against three AIs is played in a real browser before every deployment.

The interface is in French; best played on desktop.
