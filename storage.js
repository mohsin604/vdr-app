/* ===================================
   storage.js — Data Layer
   All report & owner data saved here.
   =================================== */

const REPORTS_KEY = 'vdr_reports';
const OWNERS_KEY = 'vdr_owners';
const ITEMS_KEY = 'vdr_items';

/* ---------- helpers ---------- */
function _loadReports() {
  try {
    return JSON.parse(localStorage.getItem(REPORTS_KEY) || '[]');
  } catch {
    return [];
  }
}

function _persistReports(data) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(data));
}

function _loadOwners() {
  try {
    return JSON.parse(localStorage.getItem(OWNERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function _persistOwners(data) {
  localStorage.setItem(OWNERS_KEY, JSON.stringify(data));
}

function _loadItems() {
  try {
    return JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]');
  } catch {
    return [];
  }
}

function _persistItems(data) {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(data));
}

function _uuid() {
  return 'r_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

function _uuidItem() {
  return 'i_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

/* ========== OWNER MANAGEMENT ========== */

function registerOwner(name, email, password) {
  const owners = _loadOwners();
  if (owners.find(o => o.email === email)) {
    return false;
  }
  owners.push({
    id: _uuid(),
    name,
    email,
    password,
    createdAt: new Date().toISOString()
  });
  _persistOwners(owners);
  return true;
}

function loginOwner(email, password) {
  const owners = _loadOwners();
  return owners.some(o => o.email === email && o.password === password);
}

function requestPasswordReset(email) {
  const owners = _loadOwners();
  const owner = owners.find(o => o.email === email);
  if (!owner) return false;
  // In real app, send email with reset link
  // For now, just log it
  console.log('Password reset requested for:', email);
  return true;
}

function getCurrentOwner() {
  return localStorage.getItem('vdr_current_owner') || 'default';
}

/* ========== ITEM MANAGEMENT ========== */

function saveItem(item) {
  const items = _loadItems();
  const owner = getCurrentOwner();
  
  if (item.id) {
    const idx = items.findIndex(i => i.id === item.id);
    if (idx > -1) {
      items[idx] = { ...items[idx], ...item, updatedAt: new Date().toISOString() };
      _persistItems(items);
      return item.id;
    }
  }
  
  const id = _uuidItem();
  const newItem = {
    ...item,
    id,
    owner,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  items.push(newItem);
  _persistItems(items);
  return id;
}

function getItems() {
  const items = _loadItems();
  const owner = getCurrentOwner();
  return items.filter(i => i.owner === owner);
}

function deleteItem(id) {
  const items = _loadItems();
  const filtered = items.filter(i => i.id !== id);
  _persistItems(filtered);
}

function getItemById(id) {
  const items = _loadItems();
  return items.find(i => i.id === id);
}

/* ========== REPORT MANAGEMENT ========== */

/**
 * Save a new report (or update existing by id).
 * @param {Object} report
 * @returns {string} saved report id
 */
function saveReport(report) {
  const all = _loadReports();
  if (report.id) {
    const idx = all.findIndex(r => r.id === report.id);
    if (idx > -1) {
      all[idx] = { ...all[idx], ...report, updatedAt: new Date().toISOString() };
      _persistReports(all);
      return report.id;
    }
  }
  const id = _uuid();
  const newRecord = {
    ...report,
    id,
    owner: getCurrentOwner(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: report.status || 'saved',
  };
  all.unshift(newRecord);
  _persistReports(all);
  return id;
}

/**
 * Get all saved reports (newest first).
 */
function getReports() {
  const all = _loadReports();
  const owner = getCurrentOwner();
  return all.filter(r => r.owner === owner);
}

/**
 * Get single report by id.
 */
function getReport(id) {
  return _loadReports().find(r => r.id === id) || null;
}

/**
 * Delete a report.
 */
function deleteReport(id) {
  _persistReports(_loadReports().filter(r => r.id !== id));
}

/**
 * Mark report status (e.g. 'invoiced', 'completed').
 */
function setStatus(id, status) {
  const all = _loadReports();
  const rec = all.find(r => r.id === id);
  if (rec) {
    rec.status = status;
    rec.updatedAt = new Date().toISOString();
    _persistReports(all);
  }
}

/**
 * Dashboard summary stats.
 */
function getStats() {
  const all = _loadReports();
  const owner = getCurrentOwner();
  const ownerReports = all.filter(r => r.owner === owner);
  const total = ownerReports.length;
  const revenue = ownerReports.reduce((s, r) => s + (parseFloat(r.grandTotal) || 0), 0);
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = ownerReports.filter(r => r.date === today).length;
  return { total, revenue, todayCount };
}

/**
 * Calculate revenue based on items with sell prices
 */
function getTotalRevenue() {
  const items = getItems();
  return items.reduce((s, i) => s + ((parseFloat(i.sellPrice) || 0) * (parseFloat(i.quantity) || 1)), 0);
}

/* ========== DAMAGE TYPES MANAGEMENT ========== */

const DAMAGE_TYPES_KEY = 'vdr_damage_types';

function getDamageTypes() {
  const owner = getCurrentOwner();
  try {
    const types = JSON.parse(localStorage.getItem(DAMAGE_TYPES_KEY) || '[]');
    // Prefer owner-specific damage types
    const ownerTypes = types.filter(t => t.owner === owner);
    if (ownerTypes.length > 0) return ownerTypes.map(t => ({ label: t.label, price: t.price }));

    // Fallback to legacy/global types (no owner or 'default')
    const legacy = types.filter(t => !t.owner || t.owner === 'default');
    if (legacy.length > 0) return legacy.map(t => ({ label: t.label, price: t.price }));

    // Final fallback to built-in config
    return (typeof DAMAGE_TYPES !== 'undefined') ? DAMAGE_TYPES : [];
  } catch {
    return (typeof DAMAGE_TYPES !== 'undefined') ? DAMAGE_TYPES : [];
  }
}

function saveDamageTypes(types) {
  const owner = getCurrentOwner();
  const allTypes = JSON.parse(localStorage.getItem(DAMAGE_TYPES_KEY) || '[]');

  // Remove old types for this owner
  const filtered = allTypes.filter(t => t.owner !== owner);

  // Normalize incoming types and attach owner
  const newTypes = (types || []).map(t => ({ label: t.label, price: parseFloat(t.price) || 0, owner }));

  localStorage.setItem(DAMAGE_TYPES_KEY, JSON.stringify([...filtered, ...newTypes]));
}
