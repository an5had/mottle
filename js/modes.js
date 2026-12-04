// All blend modes, grouped the way photographers know them.
export const MODE_GROUPS = [
  { name: 'Normal', modes: [
    { id: 0,  key: 'normal',       label: 'Normal' },
    { id: 1,  key: 'dissolve',     label: 'Dissolve' },
  ]},
  { name: 'Darken', modes: [
    { id: 2,  key: 'darken',       label: 'Darken' },
    { id: 3,  key: 'multiply',     label: 'Multiply' },
    { id: 4,  key: 'color-burn',   label: 'Color Burn' },
    { id: 5,  key: 'linear-burn',  label: 'Linear Burn' },
    { id: 6,  key: 'darker-color', label: 'Darker Color' },
  ]},
  { name: 'Lighten', modes: [
    { id: 7,  key: 'lighten',      label: 'Lighten' },
    { id: 8,  key: 'screen',       label: 'Screen' },
    { id: 9,  key: 'color-dodge',  label: 'Color Dodge' },
    { id: 10, key: 'linear-dodge', label: 'Linear Dodge (Add)' },
    { id: 11, key: 'lighter-color',label: 'Lighter Color' },
  ]},
  { name: 'Contrast', modes: [
    { id: 12, key: 'overlay',      label: 'Overlay' },
    { id: 13, key: 'soft-light',   label: 'Soft Light' },
    { id: 14, key: 'hard-light',   label: 'Hard Light' },
    { id: 15, key: 'vivid-light',  label: 'Vivid Light' },
    { id: 16, key: 'linear-light', label: 'Linear Light' },
    { id: 17, key: 'pin-light',    label: 'Pin Light' },
    { id: 18, key: 'hard-mix',     label: 'Hard Mix' },
  ]},
  { name: 'Inversion', modes: [
    { id: 19, key: 'difference',   label: 'Difference' },
    { id: 20, key: 'exclusion',    label: 'Exclusion' },
    { id: 21, key: 'subtract',     label: 'Subtract' },
    { id: 22, key: 'divide',       label: 'Divide' },
  ]},
  { name: 'Component', modes: [
    { id: 23, key: 'hue',          label: 'Hue' },
    { id: 24, key: 'saturation',   label: 'Saturation' },
    { id: 25, key: 'color',        label: 'Color' },
    { id: 26, key: 'luminosity',   label: 'Luminosity' },
  ]},
];

export const MODES = MODE_GROUPS.flatMap(g => g.modes.map(m => ({ ...m, group: g.name })));
export const modeByKey = k => MODES.find(m => m.key === k);
export const modeById = id => MODES.find(m => m.id === id);
