---
title: "Rust Redis"
ctx: "Perso · 2026 · Projet perso"
tags: ["Rust", "Tokio", "TCP", "RESP"]
github: ""
link: ""
image: ""
order: 10
lang: "fr"
alternateSlug: "rust-redis"
personal: true
---

Un clone de Redis écrit de zéro pour apprendre Rust. Il parle le protocole RESP sur TCP et gère GET, SET, DEL, INCR et l'expiration des clés (TTL, EXPIRE, PERSIST) : une clé expirée disparaît à la lecture, ou lors d'un balayage en tâche de fond. La concurrence est d'abord passée par des threads partageant un verrou, puis par le runtime asynchrone Tokio. Les tests d'intégration lancent le serveur sur un port libre et lui parlent en RESP brut.
