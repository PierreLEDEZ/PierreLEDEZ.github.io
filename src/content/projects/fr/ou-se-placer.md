---
title: "Où se placer — Spectateur de course"
ctx: "Perso · 2026 · Projet perso"
tags: ["Python", "FastAPI", "OSMnx", "React", "TypeScript", "MapLibre"]
github: ""
link: ""
image: "/images/projects/ou-se-placer.jpg"
order: 1
shape: "wide"
lang: "fr"
alternateSlug: "where-to-stand"
personal: true
published: true
---

On dépose le GPX d'une course, on donne l'allure du coureur : l'application propose les points où le voir passer, et l'itinéraire pour aller de l'un à l'autre à temps — à pied ou en voiture, sans emprunter les rues fermées par la course.

Les rues fermées sont déduites du tracé et du réseau OpenStreetMap. Les points sont choisis par programmation dynamique, avec une marge garantie à chaque passage. En voiture, le modèle compte le temps pour se garer et la fin du trajet à pied.

Le plan est vérifié par rejeu : sur un semi-marathon réel, les horodatages du GPX confirment que le spectateur arrive avant le coureur à chaque point. Les algorithmes sont documentés, formules et preuves comprises.
