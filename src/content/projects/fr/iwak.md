---
title: "Iwak — Jeu de cartes 3D et IA"
ctx: "Perso · 2026 · Projet perso"
tags: ["TypeScript", "Three.js", "Web Worker", "Monte-Carlo", "Vite", "Playwright"]
github: "https://github.com/PierreLEDEZ/iwak"
link: "/iwak/"
image: "/images/projects/iwak.jpg"
order: 0
lang: "fr"
alternateSlug: "iwak"
personal: true
published: false
---

Jeu de cartes en 3D, jouable dans le navigateur à 2, 3 ou 4 joueurs contre des adversaires automatiques — sans serveur ni installation. Les règles tournent dans un Web Worker et font autorité : la page n'affiche qu'une vue filtrée, et l'IA ne reçoit que cette même vue. Elle ne peut pas tricher, par construction.

À 3 et 4 joueurs, l'IA cherche par simulation Monte-Carlo dans des mondes compatibles avec ce qu'elle voit, et bat l'heuristique dans plus de 80 % des parties — mesuré sur des centaines de parties, pas supposé. Portage TypeScript d'une première version Python, vérifié contre elle sur 90 parties enregistrées. Une partie complète contre trois IA est jouée dans un vrai navigateur avant chaque déploiement.

Interface en français, à jouer sur ordinateur.
