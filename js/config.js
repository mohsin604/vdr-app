const DEFAULT_DAMAGE_TYPES = [
  { label: "Select Damage Type", price: 0 },
  { label: "Scratch (Minor)", price: 80 },
  { label: "Scratch (Deep)", price: 150 },
  { label: "Dent (Small)", price: 120 }
];

const VAT_RATE = 0.20;
const DAMAGE_KEY = 'vdr_damage_types';

function getDamageTypes() {
  const saved = localStorage.getItem(DAMAGE_KEY);
  if (!saved) {
    localStorage.setItem(DAMAGE_KEY, JSON.stringify(DEFAULT_DAMAGE_TYPES));
    return DEFAULT_DAMAGE_TYPES;
  }
  return JSON.parse(saved);
}

function saveDamageTypes(types) {
  localStorage.setItem(DAMAGE_KEY, JSON.stringify(types));
}
