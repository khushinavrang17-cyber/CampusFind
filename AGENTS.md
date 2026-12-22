# AGENTS.md - College Lost & Found

Read this whole file before doing any work. If something must change, ask first.

## Goal (Version 1)
1. Post a lost or found item
2. List all items, newest first
3. Search by title or location
No login and no photo upload yet.

## Stack
HTML, CSS, plain JavaScript (ES modules), Supabase. Mobile friendly.

## Files and ownership
- UI agent (Person 1): index.html, style.css, ui.js
- Data agent (Person 2): api.js, config.js, schema.sql

## Database table: items
- id: uuid, primary key, default gen_random_uuid()
- title: text, required
- description: text
- type: text, required, 'lost' or 'found'
- location: text, required
- date: date, required
- contact: text, required
- created_at: timestamptz, default now()

## Shared functions (api.js, all async)
- addItem({title, description, type, location, date, contact}) returns the saved item
- getItems() returns an array, newest first
- searchItems(text) returns an array matching title or location; empty text returns all
- On failure each function throws an Error; ui.js shows a readable message.

UI code calls api.js only, never Supabase directly.
Until api.js is ready, it returns dummy data with the same field names.

## Security
- Only the Supabase anon / publishable key may be in frontend code.
- Never put the service_role / secret key in code, prompts or GitHub.
- Enable Row Level Security; allow public select and insert only (no update or delete).
- Show user text with textContent, never innerHTML.
- Use fake contact details while testing.

## Git rules
- Branches: ui and data. Do not edit the other agent's files.
- Pull latest main before merging. Merge after each small feature.
- After merging, test post, list and search.

## Working style
Tell the plan first, build one feature at a time, explain changes in simple Hinglish.
