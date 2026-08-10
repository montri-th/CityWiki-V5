#!/usr/bin/env node

process.env.CITYWIKI_AUDIT_WAVE = 'c11'
await import('./audit-c15-media.mjs')
