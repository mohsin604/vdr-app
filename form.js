/* ===================================
   form.js — Vehicle Damage Form Logic
   =================================== */

let cardCounter = 0;

/* ---- Check login ---- */
function checkLogin() {
  if (!localStorage.getItem('vdr_logged_in')) {
    location.href = 'login.html';
  }
}

/* ---- Build damage item card ---- */
function addDamageCard() {
  cardCounter++;
  const id = 'card_' + cardCounter;

  const card = document.createElement('div');
  card.className = 'photo-card';
  card.id = id;

  const damageTypes = getDamageTypes();

  card.innerHTML = `
    <div>
      <div class="photo-zone" id="zone_${id}">
        <input type="file" accept="image/*" capture="environment"
               onchange="loadPhoto(event,'${id}')">
        <div class="upload-hint">
          <i class="ti ti-camera"></i>
          <p>Tap to add photo</p>
        </div>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:10px;">

      <div class="field">
        <label>Damage Type</label>
        <select id="select_${id}" onchange="onDamageChange('${id}')">
          ${damageTypes.map(d =>
            `<option value="${d.price}">${d.label}</option>`
          ).join('')}
        </select>
      </div>

      <div id="priceBadge_${id}" class="price-tag" style="display:none;">
        <i class="ti ti-currency-pound"></i>
        <span id="priceVal_${id}">0.00</span>
      </div>

      <div class="field">
        <label>Notes</label>
        <textarea id="notes_${id}" rows="2"
          placeholder="Additional description…"
          style="resize:vertical;"></textarea>
      </div>

      <div>
        <button class="btn btn-danger btn-sm"
                onclick="removeDamageCard('${id}')">
          <i class="ti ti-trash"></i> Remove
        </button>
      </div>

    </div>
  `;

  document.getElementById('damageCards').appendChild(card);
}

/* ---- Photo load ---- */
function loadPhoto(event, id) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const zone = document.getElementById('zone_' + id);
    zone.innerHTML = `
      <img src="${e.target.result}" alt="Damage photo">
      <input type="file" accept="image/*" capture="environment"
             onchange="loadPhoto(event,'${id}')">
    `;
    /* store on card element for later retrieval */
    document.getElementById(id).dataset.photo = e.target.result;
  };
  reader.readAsDataURL(file);
}

/* ---- Damage type change ---- */
function onDamageChange(id) {
  const price = parseFloat(
    document.getElementById('select_' + id).value
  ) || 0;

  const badge = document.getElementById('priceBadge_' + id);
  const val   = document.getElementById('priceVal_'   + id);

  if (price > 0) {
    badge.style.display = 'inline-flex';
    val.textContent = price.toFixed(2);
  } else {
    badge.style.display = 'none';
  }
  recalcTotals();
}

/* ---- Remove card ---- */
function removeDamageCard(id) {
  document.getElementById(id)?.remove();
  recalcTotals();
}

/* ---- Recalculate totals ---- */
function recalcTotals() {
  let subtotal = 0;
  document.querySelectorAll('#damageCards select').forEach(sel => {
    subtotal += parseFloat(sel.value) || 0;
  });
  const vat   = subtotal * VAT_RATE;
  const grand = subtotal + vat;

  document.getElementById('subtotal').textContent = '£' + subtotal.toFixed(2);
  document.getElementById('vat').textContent      = '£' + vat.toFixed(2);
  document.getElementById('grand').textContent    = '£' + grand.toFixed(2);

  return { subtotal, vat, grand };
}

/* ---- Collect all damage items ---- */
function collectDamageItems() {
  const items = [];
  document.querySelectorAll('#damageCards .photo-card').forEach(card => {
    const id    = card.id;
    const sel   = document.getElementById('select_' + id);
    const notes = document.getElementById('notes_'  + id);
    const label = sel.options[sel.selectedIndex].text;
    items.push({
      damageType:  label,
      price:       parseFloat(sel.value) || 0,
      notes:       notes?.value || '',
      photo:       card.dataset.photo || null,
    });
  });
  return items;
}

/* ---- Save form ---- */
function saveForm() {
  const reg  = document.getElementById('vehicleReg').value.trim();
  const date = document.getElementById('date').value;

  if (!reg) {
    showToast('Please enter vehicle registration', 'danger');
    document.getElementById('vehicleReg').focus();
    return;
  }

  const { subtotal, vat, grand } = recalcTotals();
  const items = collectDamageItems();

  if (items.length === 0) {
    showToast('Add at least one damage item', 'danger');
    return;
  }

  const report = {
    vehicleReg:    reg.toUpperCase(),
    date,
    customerName:  document.getElementById('customerName').value.trim(),
    operativeName: document.getElementById('operativeName').value.trim(),
    items,
    subtotal:      subtotal.toFixed(2),
    vat:           vat.toFixed(2),
    grandTotal:    grand.toFixed(2),
    sigCustomer:   getSignatureDataURL('sigCustomer'),
    sigOperative:  getSignatureDataURL('sigOperative'),
    status:        'saved',
  };

  /* preserve id when editing */
  const editId = document.getElementById('formWrap').dataset.editId;
  if (editId) report.id = editId;

  const savedId = saveReport(report);

  showToast('Report saved successfully!', 'success');

  /* redirect to dashboard after short delay */
  setTimeout(() => {
    window.location.href = 'dashboard.html';
  }, 1200);
}

/* ---- Toast ---- */
function showToast(msg, type = 'default') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.className = 'toast ' + type;
  toast.innerHTML = (type === 'success'
    ? '<i class="ti ti-check"></i>'
    : '<i class="ti ti-alert-circle"></i>'
  ) + ' ' + msg;

  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('date').valueAsDate = new Date();
  addDamageCard();   /* start with one card */

  document.getElementById('addCardBtn')
    .addEventListener('click', addDamageCard);

  document.getElementById('saveBtn')
    .addEventListener('click', saveForm);

  document.getElementById('printBtn')
    .addEventListener('click', () => window.print());

  initSignaturePad('sigCustomer');
  initSignaturePad('sigOperative');

  /* Load for editing if ?id= present */
  const params = new URLSearchParams(location.search);
  const editId = params.get('id');
  if (editId) {
    const rec = getReport(editId);
    if (rec) loadReportIntoForm(rec);
  }
});

/* ---- Load existing report for edit ---- */
function loadReportIntoForm(rec) {
  document.getElementById('formWrap').dataset.editId = rec.id;
  document.getElementById('vehicleReg').value    = rec.vehicleReg    || '';
  document.getElementById('date').value          = rec.date          || '';
  document.getElementById('customerName').value  = rec.customerName  || '';
  document.getElementById('operativeName').value = rec.operativeName || '';

  /* clear default card and re-render items */
  document.getElementById('damageCards').innerHTML = '';
  cardCounter = 0;

  (rec.items || []).forEach(item => {
    addDamageCard();
    const id  = 'card_' + cardCounter;
    const sel = document.getElementById('select_' + id);
    /* match by label */
    for (const opt of sel.options) {
      if (opt.text === item.damageType) { opt.selected = true; break; }
    }
    document.getElementById('notes_' + id).value = item.notes || '';
    if (item.photo) {
      const zone = document.getElementById('zone_' + id);
      zone.innerHTML = `
        <img src="${item.photo}" alt="Damage photo">
        <input type="file" accept="image/*" capture="environment"
               onchange="loadPhoto(event,'${id}')">
      `;
      document.getElementById(id).dataset.photo = item.photo;
    }
    onDamageChange(id);
  });
}
