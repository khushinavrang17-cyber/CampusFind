// Data agent: in-memory dummy API until Supabase is wired up.
// ui.js calls only this module, never Supabase directly.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

// Supabase credentials (anon key only). Kept here so api.js can switch to real client later.
export { SUPABASE_URL, SUPABASE_ANON_KEY };

const REQUIRED = ['title', 'type', 'location', 'date', 'contact'];

const now = () => new Date().toISOString();

const seed = [
  {
    id: '11111111-1111-1111-1111-111111111101',
    title: 'Physics textbook',
    description: 'Halliday Resnick, volume 1',
    type: 'lost',
    location: 'Science block, 2nd floor',
    date: '2026-12-15',
    contact: '99999 11111',
    created_at: '2026-12-15T09:30:00Z',
  },
  {
    id: '22222222-2222-2222-2222-222222222202',
    title: 'Blue water bottle',
    description: 'Sticker on lid',
    type: 'found',
    location: 'Canteen counter',
    date: '2026-12-16',
    contact: '88888 22222',
    created_at: '2026-12-16T13:15:00Z',
  },
  {
    id: '33333333-3333-3333-3333-333333333303',
    title: 'College ID card',
    description: 'CS dept, 3rd year',
    type: 'lost',
    location: 'Library reading hall',
    date: '2026-12-17',
    contact: '77777 33333',
    created_at: '2026-12-17T11:00:00Z',
  },
];

let items = [...seed];

const validate = (item) => {
  for (const field of REQUIRED) {
    if (item[field] === undefined || item[field] === null || String(item[field]).trim() === '') {
      throw new Error(`Missing required field: ${field}`);
    }
  }
  if (!['lost', 'found'].includes(item.type)) {
    throw new Error("type must be 'lost' or 'found'");
  }
};

export const addItem = async ({ title, description, type, location, date, contact }) => {
  const item = { title, description, type, location, date, contact };
  validate(item);
  const saved = {
    ...item,
    id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    created_at: now(),
  };
  items.push(saved);
  return saved;
};

export const getItems = async () =>
  [...items].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

export const searchItems = async (text) => {
  const q = (text ?? '').trim().toLowerCase();
  if (q === '') return await getItems();
  return (await getItems()).filter(
    (item) =>
      String(item.title ?? '').toLowerCase().includes(q) ||
      String(item.location ?? '').toLowerCase().includes(q)
  );
};
