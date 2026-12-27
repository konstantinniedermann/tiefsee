import { test } from 'node:test';
import assert from 'node:assert/strict';
import { returnClock } from '../public/clock.mjs';

test('Rückkehr zählt ab dem Entsperren, nicht ab dem Ausfall', () => {
  const c = returnClock();
  c.attempt(1000); c.attempt(6000);
  c.resumed(20000);
  c.attempt(20700);
  assert.equal(c.back(21300), 1300);
});
test('ohne Entsperren zählt der letzte Verbindungsversuch', () => {
  const c = returnClock();
  c.attempt(1000); c.attempt(6000);
  assert.equal(c.back(6400), 400);
});
test('kommt das Netz erst nach dem Entsperren wieder, zählt das Netz', () => {
  const c = returnClock();
  c.resumed(1000); c.resumed(9000);
  assert.equal(c.back(9500), 500);
});
test('ohne Unterbruch gibt es keinen Wert', () => {
  const c = returnClock();
  assert.equal(c.back(5), null);
  c.attempt(10); c.back(20);
  assert.equal(c.back(30), null);
});
