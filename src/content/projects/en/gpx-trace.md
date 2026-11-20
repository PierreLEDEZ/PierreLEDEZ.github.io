---
title: "GPX Trace — 2D/3D Viewer"
ctx: "Personal · 2026 · Side project"
tags: ["Svelte", "Vite", "Tailwind CSS", "MapLibre", "Horizon"]
github: ""
link: ""
image: "/images/projects/gpx-trace.jpg"
order: 3
shape: "tall"
lang: "en"
alternateSlug: "gpx-trace"
personal: true
published: true
---

A GPX file viewer that runs in the browser: drop a track and it is drawn in 2D or in 3D on real terrain, with its statistics and elevation profile.

The 3D view is rendered by Horizon, Siradel's open-source 3D engine: satellite imagery draped over the terrain. The track replays point by point, at an adjustable speed, with the camera following the route. A poster of the route — track, profile, distance, elevation gain, duration, pace — exports to PNG or prints, in three formats.

Everything happens in the browser: no server, no account, and the terrain comes from public tiles that need no access key.
