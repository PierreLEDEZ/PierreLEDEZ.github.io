---
title: "Where to Stand — Race Spectator Planner"
ctx: "Personal · 2026 · Side project"
tags: ["Python", "FastAPI", "OSMnx", "React", "TypeScript", "MapLibre"]
github: ""
link: ""
image: "/images/projects/ou-se-placer.jpg"
order: 1
shape: "wide"
lang: "en"
alternateSlug: "ou-se-placer"
personal: true
published: true
---

Drop the GPX of a race and give the runner's pace: the app suggests where to watch them go by, and the route to get from one spot to the next in time — on foot or by car, without using the streets closed for the race.

Closed streets are derived from the course and the OpenStreetMap network. The spots are chosen by dynamic programming, with a guaranteed margin at each one. By car, the model counts the time to park and the last stretch on foot.

The plan is checked by replay: on a real half marathon, the GPX timestamps confirm that the spectator arrives before the runner at every spot. The algorithms are documented, formulas and proofs included.

The interface is in French.
