/*
 * The hydrogen fuel cell: the emf from the free energy change, and what a kilogram of hydrogen is worth.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FuelCell = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var FARADAY = 96485;        // coulombs per mole of electrons
  var H2_MOLAR_MASS = 2.016;  // g/mol
  var KJ_PER_KWH = 3600;

  var CELLS = [
    { key: 'h2o2', label: 'خلية هيدروجين وأكسجين', reaction: 'H₂ + ½O₂ → H₂O', deltaGKj: -237.2, n: 2 },
    { key: 'methanol', label: 'خلية ميثانول', reaction: 'CH₃OH + 1½O₂ → CO₂ + 2H₂O', deltaGKj: -702.9, n: 6 },
    { key: 'hydrazine', label: 'خلية هيدرازين', reaction: 'N₂H₄ + O₂ → N₂ + 2H₂O', deltaGKj: -601.5, n: 4 }
  ];

  function fail(message) {
    throw new Error(message);
  }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function byKey(key) {
    for (var i = 0; i < CELLS.length; i += 1) {
      if (CELLS[i].key === key) return CELLS[i];
    }
    fail('الخلية غير معروفة: ' + key);
  }

  // E = -dG / (n F), with the free energy in kJ per mole and the answer in volts.
  function emfFromGibbs(deltaGKj, n) {
    var g = Number(deltaGKj);
    if (!isFinite(g)) fail('التغير في الطاقة الحرة لازم يكون رقم');
    var electrons = positive(n, 'عدد الإلكترونات لازم يكون أكبر من صفر');
    return -(g * 1000) / (electrons * FARADAY);
  }

  function emf(key) {
    var item = byKey(key);
    return emfFromGibbs(item.deltaGKj, item.n);
  }

  // Electrical work available from a mass of hydrogen, in kWh, at the cell's free energy change.
  function energyFromHydrogen(massKg) {
    var m = positive(massKg, 'كتلة الهيدروجين لازم تكون أكبر من صفر');
    var item = byKey('h2o2');
    var moles = (m * 1000) / H2_MOLAR_MASS;
    var kj = moles * Math.abs(item.deltaGKj);
    return { moles: moles, kj: kj, kwh: kj / KJ_PER_KWH };
  }

  // The hydrogen a given amount of electrical energy needs.
  function hydrogenForEnergy(kwh) {
    var e = positive(kwh, 'الطاقة المطلوبة لازم تكون أكبر من صفر');
    var item = byKey('h2o2');
    var kj = e * KJ_PER_KWH;
    var moles = kj / Math.abs(item.deltaGKj);
    return { moles: moles, massKg: moles * H2_MOLAR_MASS / 1000 };
  }

  // How the fuel cell compares with burning the same hydrogen.
  function efficiency(deltaGKj, deltaHKj) {
    var g = Number(deltaGKj);
    var h = Number(deltaHKj);
    if (!isFinite(g) || !isFinite(h)) fail('القيمتان لازم تكونا أرقام');
    if (h === 0) fail('الإنثالبي مش ممكن يكون صفر');
    var ratio = Math.abs(g) / Math.abs(h);
    if (ratio > 1) fail('النسبة أكبر من واحد، راجع القيمتين');
    return ratio * 100;
  }

  return {
    FARADAY: FARADAY,
    H2_MOLAR_MASS: H2_MOLAR_MASS,
    cells: CELLS,
    byKey: byKey,
    emfFromGibbs: emfFromGibbs,
    emf: emf,
    energyFromHydrogen: energyFromHydrogen,
    hydrogenForEnergy: hydrogenForEnergy,
    efficiency: efficiency
  };
});
