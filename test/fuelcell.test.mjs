import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import f from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('the hydrogen oxygen cell gives 1.229 volts', () => {
  assert.ok(near(f.emf('h2o2'), 1.2292, 1e-4));
});

test('the methanol and hydrazine cells give their own voltages', () => {
  assert.ok(near(f.emf('methanol'), 1.2142, 1e-4));
  assert.ok(near(f.emf('hydrazine'), 1.5585, 1e-4));
});

test('the emf comes from the free energy and the electron count', () => {
  assert.ok(near(f.emfFromGibbs(-100, 1), 100000 / 96485, 1e-12));
  assert.ok(near(f.emfFromGibbs(-237.2, 2), 1.2292, 1e-4));
});

test('a kilogram of hydrogen is worth 32.68 kWh', () => {
  const r = f.energyFromHydrogen(1);
  assert.ok(near(r.moles, 496.032, 1e-3));
  assert.ok(near(r.kj, 117658.7, 0.1));
  assert.ok(near(r.kwh, 32.683, 1e-3));
});

test('the energy and the hydrogen mass undo each other', () => {
  const r = f.energyFromHydrogen(2.5);
  const back = f.hydrogenForEnergy(r.kwh);
  assert.ok(near(back.massKg, 2.5, 1e-9));
});

test('the cell turns 83 percent of the enthalpy into electricity', () => {
  assert.ok(near(f.efficiency(-237.2, -285.8), 82.9951, 1e-4));
});

test('every cell in the table agrees with the emf function', () => {
  assert.equal(f.cells.length, 3);
  f.cells.forEach((cell) => {
    assert.ok(near(f.emf(cell.key), f.emfFromGibbs(cell.deltaGKj, cell.n), 1e-12), cell.key);
  });
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => f.emfFromGibbs(-237.2, 0), /عدد الإلكترونات لازم يكون أكبر من صفر/);
  assert.throws(() => f.energyFromHydrogen(0), /كتلة الهيدروجين لازم تكون أكبر من صفر/);
  assert.throws(() => f.hydrogenForEnergy(0), /الطاقة المطلوبة لازم تكون أكبر من صفر/);
  assert.throws(() => f.byKey('nope'), /الخلية غير معروفة/);
  assert.throws(() => f.efficiency(-237.2, 0), /الإنثالبي مش ممكن يكون صفر/);
  assert.throws(() => f.efficiency(-400, -285.8), /النسبة أكبر من واحد/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.FuelCell);
  assert.ok(near(sandbox.FuelCell.emf('h2o2'), 1.2292, 1e-4));
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('FuelCell.emf'));
  assert.ok(pageSource.includes('FuelCell.energyFromHydrogen'));
  assert.ok(pageSource.includes('FuelCell.hydrogenForEnergy'));
  assert.ok(pageSource.includes('FuelCell.efficiency'));
  assert.ok(pageSource.includes('FuelCell.cells'));
  assert.ok(!pageSource.includes('FuelCell.emfFromGibbs'), 'the page uses the cell keys, not its own free-energy arithmetic');
  assert.ok(!/const FARADAY|var FARADAY/.test(pageSource), 'the page must not carry its own copy of the Faraday constant');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
