/* ===================================
   report.js — Single Report View
   =================================== */

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');

  if (!id) {
    document.getElementById('reportContent').innerHTML =
      `<div class="empty-state"><i class="ti ti-file-off"></i><p>No report ID provided.</p></div>`;
    return;
  }

  const rec = getReport(id);

  if (!rec) {
    document.getElementById('reportContent').innerHTML =
      `<div class="empty-state"><i class="ti ti-file-off"></i><p>Report not found.</p></div>`;
    return;
  }

  /* ---- Header info ---- */
  document.getElementById('rVehicleReg').textContent    = rec.vehicleReg    || '—';
  document.getElementById('rDate').textContent          = rec.date
    ? new Date(rec.date).toLocaleDateString('en-GB', { day:'2-digit', month:'long', year:'numeric' })
    : '—';
  document.getElementById('rCustomerName').textContent  = rec.customerName  || '—';
  document.getElementById('rOperativeName').textContent = rec.operativeName || '—';
  document.getElementById('rCreatedAt').textContent     = new Date(rec.createdAt)
    .toLocaleString('en-GB');

  /* ---- Damage items ---- */
  const container = document.getElementById('rItems');
  if (!rec.items || rec.items.length === 0) {
    container.innerHTML = '<p style="color:var(--gray-400);font-size:13px;">No damage items recorded.</p>';
  } else {
    container.innerHTML = rec.items.map((item, i) => `
      <div class="photo-card" style="margin-bottom:12px;">
        <div>
          ${item.photo
            ? `<div style="width:100%;height:160px;border-radius:12px;overflow:hidden;">
                 <img src="${item.photo}" style="width:100%;height:100%;object-fit:cover;">
               </div>`
            : `<div style="width:100%;height:160px;border-radius:12px;background:var(--gray-100);
                           display:flex;align-items:center;justify-content:center;color:var(--gray-300);">
                 <i class="ti ti-photo-off" style="font-size:36px;"></i>
               </div>`
          }
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--gray-400);">
              Item ${i + 1}
            </div>
            <div style="font-size:15px;font-weight:600;margin-top:2px;">
              ${item.damageType || '—'}
            </div>
          </div>
          <div class="price-tag">
            <i class="ti ti-currency-pound"></i>
            ${parseFloat(item.price || 0).toFixed(2)}
          </div>
          ${item.notes ? `<p style="font-size:13px;color:var(--gray-500);">${item.notes}</p>` : ''}
        </div>
      </div>
    `).join('');
  }

  /* ---- Totals ---- */
  document.getElementById('rSubtotal').textContent = '£' + (parseFloat(rec.subtotal) || 0).toFixed(2);
  document.getElementById('rVat').textContent      = '£' + (parseFloat(rec.vat)      || 0).toFixed(2);
  document.getElementById('rGrand').textContent    = '£' + (parseFloat(rec.grandTotal) || 0).toFixed(2);

  /* ---- Signatures ---- */
  function drawSig(canvasId, dataUrl) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !dataUrl) return;
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.scale(dpr, dpr);
      ctx.drawImage(img, 0, 0, canvas.offsetWidth, canvas.offsetHeight);
    };
    img.src = dataUrl;
  }

  drawSig('viewSigCustomer',  rec.sigCustomer);
  drawSig('viewSigOperative', rec.sigOperative);

  /* ---- Button bindings ---- */
  document.getElementById('btnPrint').addEventListener('click', () => window.print());
  document.getElementById('btnEdit').href = 'index.html?id=' + rec.id;
  document.getElementById('btnDelete').addEventListener('click', () => {
    if (!confirm('Delete this report?')) return;
    deleteReport(rec.id);
    window.location.href = 'dashboard.html';
  });
  document.getElementById('btnInvoiced').addEventListener('click', () => {
    setStatus(rec.id, 'invoiced');
    document.getElementById('btnInvoiced').textContent = '✔ Marked as Invoiced';
    document.getElementById('btnInvoiced').disabled = true;
  });
});
