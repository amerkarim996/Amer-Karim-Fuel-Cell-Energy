# Amer Karim · The Fuel Cell

A hydrogen fuel cell as numbers: the emf from the free energy change, what a kilogram of hydrogen is worth in kilowatt hours, the hydrogen a given amount of energy needs, and the efficiency against simply burning it. In Arabic.

**Live:** https://amerkarim996.github.io/Amer-Karim-Fuel-Cell-Energy/

## What it does

1. **The cell's emf.** `E = −ΔG/(nF)` with `F = 96485` C/mol, for a hydrogen–oxygen cell, a methanol cell and a hydrazine cell, each with its reaction, its free energy change and its electron count.
2. **The energy in the hydrogen.** A mass of hydrogen to moles, to kilojoules and to kilowatt hours, and the way back: the hydrogen a given amount of electrical energy needs. One kilogram comes out at 496 mol and 32.68 kWh.
3. **The efficiency.** The free energy against the enthalpy, which for hydrogen is 83 percent: the rest leaves as heat, and that is why a fuel cell is compared with an engine rather than with a battery.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
FuelCell.emf('h2o2')                 // 1.2292 V
FuelCell.emf('methanol')             // 1.2142 V
FuelCell.energyFromHydrogen(1)       // 496.03 mol, 117658.7 kJ, 32.683 kWh
FuelCell.hydrogenForEnergy(32.683)   // back to 1 kg
FuelCell.efficiency(-237.2, -285.8)  // 83 percent
```

Every refusal throws with an Arabic message the page shows as it is: a zero electron count, a zero mass, a zero energy, a zero enthalpy, a free energy larger than the enthalpy, and an unknown cell.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: the hydrogen cell at 1.229 V, the methanol and hydrazine cells, the emf from the free energy and electron count, a kilogram of hydrogen at 32.68 kWh, the energy and the mass undoing each other, the 83 percent efficiency, the table agreeing with the emf function, six refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without a second copy of the Faraday constant.

CI runs the suite on Node 18, 20 and 22 on every push.

## Notes

The free energy changes are the standard values at 298 K and 1 bar, which is what the syllabus quotes. The emf is the thermodynamic value: a real cell delivers less because of internal resistance and electrode overpotential, which the page does not pretend to model.

MIT © Amer Karim
