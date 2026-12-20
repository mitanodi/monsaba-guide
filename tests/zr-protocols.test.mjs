import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyTeam, sanitizeTeam, encodeTeam, decodeTeam, ZOMBIE_PROTOCOLS, teamText, saveDraft, loadDraft } from '../team-builder/team-core.js';

test('keeps the two S5 protocols independent across draft, sharing and text', () => {
  const team = emptyTeam();
  team.protocols = { 1: 'boss-focus', 2: 'pack-light' };
  assert.equal(Object.keys(ZOMBIE_PROTOCOLS).length, 12);
  assert.deepEqual(decodeTeam(encodeTeam(team, []), []).protocols, team.protocols);
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  saveDraft(storage, team, []);
  assert.deepEqual(loadDraft(storage, []).protocols, team.protocols);
  assert.match(teamText(team, [], 'en'), /P1[^\n]*Protocol: Boss Focus[^\n]*P2[^\n]*Protocol: Pack Light/);
});

test('keeps old links unchanged and rejects unrecognized or non-ZR selections', () => {
  const old = Buffer.from(JSON.stringify({ v: 6, m: 2, u: 0, s: [] })).toString('base64url');
  assert.deepEqual(decodeTeam(old, []).protocols, { 1: null, 2: null });
  assert.equal(encodeTeam(emptyTeam(), []), old);
  assert.deepEqual(sanitizeTeam({ mode: 'zombie', protocols: { 1: 'constructor', 2: 'standard' } }, []).protocols, { 1: null, 2: 'standard' });
  assert.deepEqual(sanitizeTeam({ mode: 'normal', protocols: { 1: 'boss-focus' } }, []).protocols, { 1: null, 2: null });
});
