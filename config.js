/* ===================================
   config.js — Damage Types & Pricing
   =================================== */

const DAMAGE_TYPES = [
  { label: "Select Damage Type", price: 0 },
  { label: "Scratch (Minor)",       price: 80  },
  { label: "Scratch (Deep)",        price: 150 },
  { label: "Dent (Small)",          price: 120 },
  { label: "Dent (Large)",          price: 250 },
  { label: "Bumper Crack",          price: 300 },
  { label: "Paint Chip",            price: 60  },
  { label: "Panel Replacement",     price: 500 },
  { label: "Windscreen Chip",       price: 75  },
  { label: "Windscreen Replacement",price: 350 },
  { label: "Mirror Damage",         price: 180 },
  { label: "Wheel Scuff",           price: 90  },
  { label: "Tyre Damage",           price: 140 },
  { label: "Door Ding",             price: 95  },
  { label: "Roof Damage",           price: 320 },
];

const VAT_RATE = 0.20;
