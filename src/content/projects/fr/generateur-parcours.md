---
title: "Générateur de parcours de course à pied"
ctx: "Perso · 2026 · Projet perso"
tags: ["Python", "FastAPI", "Valhalla", "MapLibre", "Shapely", "Docker"]
github: ""
link: ""
image: "/images/projects/generateur-parcours.jpg"
order: 2
lang: "fr"
alternateSlug: "route-generator"
personal: true
published: true
---

On choisit un départ et une distance : l'application génère une boucle de course à pied en Bretagne, selon ses préférences — dénivelé, sentiers ou route, axes passants à éviter, pas d'escaliers, rues éclairées la nuit, zones interdites dessinées sur la carte.

Plusieurs candidats sont routés par un serveur Valhalla local. La distance est une contrainte dure, à 10 % près ; les autres critères ne servent qu'à départager les candidats qui la respectent. Le trafic s'appuie sur les comptages routiers du département.

La progression arrive en direct dans la page. Le parcours s'affiche coloré par type de voie, avec son profil d'altitude, et s'exporte en GPX. Chaque réglage du moteur vient d'une comparaison mesurée sur des générations reproductibles.
