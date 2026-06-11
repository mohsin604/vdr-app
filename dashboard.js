/* ===================================
   dashboard.js — Dashboard Management
   =================================== */

let allReports = [];
let searchQuery = '';
let sortKey = 'createdAt';
let sortDir = 'desc';

/* ---- Tab Switching ---- */
function switchDashboardTab(tabName) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.dashboard-tabs button').forEach(b => b.classList.remove('active'));
  
  document.getElementById(tabName + '-pane').classList.add('active');
  event.target.classList.add('active');
  
  if (tabName === 'items') {
    renderDamageTypes();
  }
}

/* ---- Render stat cards ---- */
function renderStats() {
  const { total, revenue, todayCount } = getStats();

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statRevenue').textContent = '£' + parseFloat(revenue).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  document.getElementById('statToday').textContent = todayCount;
}

/* ---- Render Reports Table ---- */
function renderTable() {
  allReports = getReports();

  /* filter */
  let filtered = allReports;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = allReports.filter(r =>
      (r.vehicleReg || '').toLowerCase().includes(q) ||
      (r.customerName || '').toLowerCase().includes(q) ||
      (r.operativeName || '').toLowerCase().includes(q) ||
      (r.date || '').includes(q)
    );
  }

  /* sort */
  filtered.sort((a, b) => {
    let va = a[sortKey] || '';
    let vb = b[sortKey] || '';
    if (sortKey === 'grandTotal') { va = parseFloat(va); vb = parseFloat(vb); }
    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const tbody = document.getElementById('reportBody');

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="padding:0;">
          <div class="empty-state">
            <i class="ti ti-clipboard-off"></i>
            <p>${searchQuery ? 'No reports match your search.' : 'No reports saved yet. <a href="index.html">Create your first report →</a>'}</p>
          </div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(r => {
    const statusBadge = r.status === 'invoiced'
      ? `<span class="badge badge-success">Invoiced</span>`
      : `<span class="badge badge-primary">Saved</span>`;

    const date = r.date
      ? new Date(r.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : '—';

    const items = (r.items || []).length;
    const grand = r.grandTotal ? '£' + parseFloat(r.grandTotal).toFixed(2) : '£0.00';

    return `
      <tr>
        <td>
          <strong style="font-size:13px;letter-spacing:.5px;">
            ${r.vehicleReg || '—'}
          </strong>
        </td>
        <td>${date}</td>
        <td>${r.customerName || '—'}</td>
        <td>${r.operativeName || '—'}</td>
        <td>${items} item${items !== 1 ? 's' : ''}</td>
        <td><strong>${grand}</strong></td>
        <td>${statusBadge}</td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <a href="index.html?id=${r.id}" class="btn btn-outline btn-sm">
              <i class="ti ti-edit"></i> Edit
            </a>
            <a href="report.html?id=${r.id}" class="btn btn-primary btn-sm">
              <i class="ti ti-eye"></i> View
            </a>
            <button class="btn btn-danger btn-sm" onclick="confirmDelete('${r.id}')">
              <i class="ti ti-trash"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

/* Inventory items UI removed — item CRUD kept in storage for future use */

/* ---- Delete Report ---- */
function confirmDelete(id) {
  if (!confirm('Delete this report? This cannot be undone.')) return;
  deleteReport(id);
  renderStats();
  renderTable();
  showDashToast('Report deleted', 'danger');
}

/* ---- Search ---- */
function onSearch(e) {
  searchQuery = e.target.value.trim();
  renderTable();
}

/* ---- Toast ---- */
function showDashToast(msg, type = 'default') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.className = 'toast ' + type;
  toast.innerHTML = (type === 'danger'
    ? '<i class="ti ti-trash"></i>'
    : type === 'success'
      ? '<i class="ti ti-check"></i>'
      : '<i class="ti ti-info-circle"></i>'
  ) + ' ' + msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ========== DAMAGE TYPES MANAGEMENT ========== */

function renderDamageTypes() {
  const types = getDamageTypes();
  const tbody = document.getElementById('damageTypesBody');
  const emptyState = document.getElementById('emptyDamageTypesState');

  if (!types || types.length === 0) {
    tbody.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  tbody.innerHTML = types.map((t, idx) => {
    return `
      <tr>
        <td>
          <strong>${t.label}</strong>
        </td>
        <td>
          <input type="number" step="0.01" value="${t.price}" 
                 onchange="updateDamageTypePrice(${idx}, this.value)"
                 style="width: 100%; max-width: 120px; padding: 6px 8px; border: 1px solid var(--gray-300); border-radius: 4px;">
        </td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-outline btn-sm" onclick="editDamageTypeLabel(${idx})">
              <i class="ti ti-edit"></i> Edit
            </button>
            <button class="btn btn-danger btn-sm" onclick="deleteDamageTypeConfirm(${idx})">
              <i class="ti ti-trash"></i> Delete
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function addDamageType() {
  const label = document.getElementById('newDamageLabel').value.trim();
  const price = parseFloat(document.getElementById('newDamagePrice').value) || 0;

  if (!label) {
    showDashToast('Please enter damage type name', 'danger');
    return;
  }

  const types = getDamageTypes();
  types.push({ label, price });
  saveDamageTypes(types);

  document.getElementById('newDamageLabel').value = '';
  document.getElementById('newDamagePrice').value = '';

  renderDamageTypes();
  showDashToast('Damage type added successfully', 'success');
}

function editDamageTypeLabel(idx) {
  const types = getDamageTypes();
  if (!types[idx]) return;

  const newLabel = prompt('Edit damage type name:', types[idx].label);
  if (newLabel && newLabel.trim()) {
    types[idx].label = newLabel.trim();
    saveDamageTypes(types);
    renderDamageTypes();
    showDashToast('Damage type updated', 'success');
  }
}

function updateDamageTypePrice(idx, newPrice) {
  const types = getDamageTypes();
  if (!types[idx]) return;

  types[idx].price = parseFloat(newPrice) || 0;
  saveDamageTypes(types);
  showDashToast('Price updated', 'success');
}

function deleteDamageTypeConfirm(idx) {
  if (!confirm('Delete this damage type?')) return;

  const types = getDamageTypes();
  types.splice(idx, 1);
  saveDamageTypes(types);
  renderDamageTypes();
  showDashToast('Damage type deleted', 'danger');
}

/* ---- Logout ---- */
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('vdr_logged_in');
    localStorage.removeItem('vdr_current_owner');
    location.href = 'login.html';
  }
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  // Show current owner email
  const ownerEmail = localStorage.getItem('vdr_current_owner');
  if (ownerEmail) {
    document.getElementById('ownerEmail').textContent = ownerEmail;
  }

  // Check if logged in
  if (!localStorage.getItem('vdr_logged_in')) {
    location.href = 'login.html';
    return;
  }

  renderStats();
  renderTable();

  document.getElementById('searchInput').addEventListener('input', onSearch);
});
