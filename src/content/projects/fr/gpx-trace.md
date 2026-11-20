---
title: "GPX Trace — Visualiseur 2D/3D"
ctx: "Perso · 2026 · Projet perso"
tags: ["Svelte", "Vite", "Tailwind CSS", "MapLibre", "Horizon"]
github: ""
link: ""
image: "/images/projects/gpx-trace.jpg"
order: 3
shape: "tall"
lang: "fr"
alternateSlug: "gpx-trace"
personal: true
published: true
---

Visualiseur de fichiers GPX dans le navigateur : on dépose une trace, elle s'affiche en 2D ou en 3D sur le relief réel, avec ses statistiques et son profil d'altitude.

La vue 3D est rendue par Horizon, le moteur 3D open source de Siradel : photo satellite posée sur le relief. La trace se rejoue point par point, à vitesse réglable, la caméra suivant le parcours. Une affiche du parcours — tracé, profil, distance, dénivelé, durée, allure — s'exporte en PNG ou s'imprime, en trois formats.

Tout se passe dans le navigateur : pas de serveur, pas de compte, et le relief vient de tuiles publiques sans clé d'accès.
