---
title: "Running Route Generator"
ctx: "Personal · 2026 · Side project"
tags: ["Python", "FastAPI", "Valhalla", "MapLibre", "Shapely", "Docker"]
github: ""
link: ""
image: "/images/projects/generateur-parcours.jpg"
order: 2
lang: "en"
alternateSlug: "generateur-parcours"
personal: true
published: true
---

Pick a start and a distance: the app generates a running loop in Brittany that follows your preferences — hills, trails or road, busy roads to avoid, no stairs, lit streets at night, no-go areas drawn on the map.

Several candidates are routed by a local Valhalla server. Distance is a hard constraint, within 10%; the other criteria only break ties between the candidates that meet it. Traffic relies on the local road-count data.

Progress is streamed to the page. The route is drawn coloured by road type, with its elevation profile, and exports to GPX. Every engine setting comes from a comparison measured on reproducible runs.

The interface is in French.
