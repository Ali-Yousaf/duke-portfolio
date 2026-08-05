title: Devlog #1: Building the Core Loop
game: Tiny Wander
date: August 4, 2026
read_time: 4 min read
tags: Devlog, Tiny Wander
---
## What I worked on
Today I sketched and implemented the core game loop for Tiny Wander: player movement, basic input mapping, and a tiny world that the player can traverse. I focused on making movement feel snappy and consistent across frame rates.

## What changed
- Implemented WASD + gamepad input mapping
- Added basic player acceleration and friction
- Created a small prototype level with colliders

## Problems I hit
Collision response felt sticky when the player approached corners. I iterated on the collider sizes and added a tiny movement buffer to smooth the response.

## What I learned
Small physics tweaks (like movement buffers) can vastly improve perceived responsiveness without rewriting the whole system.

## Next devlog
Add a simple enemy that patrols and causes the player to respawn, then add a scoring counter.
