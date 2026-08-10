#!/usr/bin/env node

process.env.CITYWIKI_BUILD_WAVE = 'c11'
await import('./build-wave-c15-research.mjs')
await import('./build-c11-supplemental-sidecars.mjs')
