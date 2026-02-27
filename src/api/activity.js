import { v4 as uuid } from 'uuid';
import { readJSON, writeJSON } from '../lib/storage';

const KEY = 'activityLog';

export function listActivity() {
  return readJSON(KEY, []);
}

export function addActivity(entry) {
  const all = listActivity();
  const e = { id: uuid(), ...entry };
  all.unshift(e);
  writeJSON(KEY, all);
  return e;
}
