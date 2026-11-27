---
title: "Rust Redis"
ctx: "Personal · 2026 · Side project"
tags: ["Rust", "Tokio", "TCP", "RESP"]
github: ""
link: ""
image: ""
order: 10
lang: "en"
alternateSlug: "rust-redis"
personal: true
---

A Redis clone written from scratch to learn Rust. It speaks the RESP protocol over TCP and handles GET, SET, DEL, INCR and key expiry (TTL, EXPIRE, PERSIST): an expired key is dropped when read, or by a background sweep. Concurrency started with threads sharing a lock, then moved to the Tokio async runtime. Integration tests start the server on a free port and talk raw RESP to it.
