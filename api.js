// Data agent: Supabase-backed API (ES module, no bundler).
// ui.js calls only this module, never Supabase directly.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const REST = `${SUPABASE_URL}/rest/v1/items`;

const headers = () => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
  Accept: 'application/json',
  Prefer: 'return=representation',
});

const required = ['title', 'type', 'location', 'date', 'contact'];

const validate = (item) => {
  for (const field of required) {
    if (item[field] === undefined || item[field] === null || String(item[field]).trim() === '') {
      throw new Error(`Missing required field: ${field}`);
    }
  }
  if (!['lost', 'found'].includes(item.type)) {
    throw new Error("type must be 'lost' or 'found'");
  }
};

const fail = async (res, context) => {
  let detail = '';
  try {
    detail = await res.text();
  } catch (_) {
    detail = String(res.status);
  }
  throw new Error(`${context} failed (${res.status}): ${detail}`);
};

const json = async (res) => {
  if (!res.ok) await fail(res, 'Supabase request');
  const text = await res.text();
  return text ? JSON.parse(text) : [];
};

export const addItem = async ({ title, description, type, location, date, contact }) => {
  const item = { title, description, type, location, date, contact };
  validate(item);
  const res = await fetch(REST, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(item),
  });
  const data = await json(res);
  return Array.isArray(data) ? data[0] : data;
};

export const getItems = async () => {
  const res = await fetch(`${REST}?order=created_at.desc`, {
    headers: headers(),
  });
  return json(res);
};

export const searchItems = async (text) => {
  const q = (text ?? '').trim();
  if (q === '') return getItems();
  const pattern = `%${q}%`;
  const params = new URLSearchParams();
  params.set('or', `(title.ilike.${encodeURIComponent(pattern)},location.ilike.${encodeURIComponent(pattern)})`);
  params.set('order', 'created_at.desc');
  const res = await fetch(`${REST}?${params}`, {
    headers: headers(),
  });
  return json(res);
};
