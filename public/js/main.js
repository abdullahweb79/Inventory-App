// ─── Color Row Management ─────────────────────────────────────────────────────
let colorRowCount = 0;

function addColorRow(container, color = '', qty = '') {
  colorRowCount++;
  const row = document.createElement('div');
  row.className = 'color-row';
  row.innerHTML = `
    <input type="text" name="colors[]" class="form-control" placeholder="Color (e.g. red, black)" value="${color}" required>
    <input type="number" name="quantities[]" class="form-control qty-input" placeholder="Qty" min="0" value="${qty}">
    <button type="button" class="remove-color-btn" onclick="this.parentElement.remove()" title="Remove">×</button>
  `;
  container.appendChild(row);
}

document.addEventListener('DOMContentLoaded', () => {
  // ── Add Color Rows
  const addColorBtn = document.getElementById('addColorBtn');
  const colorContainer = document.getElementById('colorContainer');
  if (addColorBtn && colorContainer) {
    addColorBtn.addEventListener('click', () => addColorRow(colorContainer));
    // Add one row by default if empty
    if (colorContainer.children.length === 0) addColorRow(colorContainer);
  }

  // ── Sale Form: Load colors when product selected
  const productSelect = document.getElementById('productSelect');
  const colorSelect = document.getElementById('colorSelect');
  const priceInfo = document.getElementById('priceInfo');

  if (productSelect) {
    productSelect.addEventListener('change', async () => {
      const productId = productSelect.value;
      if (!productId) {
        colorSelect.innerHTML = '<option value="">— Select color —</option>';
        colorSelect.disabled = true;
        if (priceInfo) priceInfo.classList.add('hidden');
        return;
      }
      try {
        const res = await fetch(`/api/product/${productId}/colors`);
        const data = await res.json();
        colorSelect.innerHTML = '<option value="">— Select color —</option>';
        data.colors.forEach(cs => {
          colorSelect.innerHTML += `<option value="${cs.color}">${capitalize(cs.color)} (${cs.quantity} in stock)</option>`;
        });
        colorSelect.disabled = false;
        if (priceInfo) {
          priceInfo.innerHTML = `
            <div class="price-grid">
              <span>Cost: <strong>Rs. ${data.costPrice}</strong></span>
              <span>Price: <strong>Rs. ${data.sellingPrice}</strong></span>
              <span class="profit-positive">Profit/item: <strong>Rs. ${data.profitPerItem}</strong></span>
            </div>
          `;
          priceInfo.classList.remove('hidden');
          updateProfitPreview(data.profitPerItem);
        }
      } catch (e) {
        console.error('Failed to load colors:', e);
      }
    });
  }

  // ── Live profit preview
  const qtyInput = document.getElementById('quantityInput');
  let profitPerItem = 0;

  function updateProfitPreview(ppi) {
    profitPerItem = ppi || profitPerItem;
    const qty = parseInt(qtyInput?.value) || 0;
    const preview = document.getElementById('profitPreview');
    if (preview) {
      const total = profitPerItem * qty;
      preview.textContent = `Estimated Profit: Rs. ${total.toLocaleString()}`;
      preview.className = total > 0 ? 'form-hint profit-positive' : 'form-hint';
    }
  }

  if (qtyInput) qtyInput.addEventListener('input', () => updateProfitPreview());

  // ── Confirm delete
  document.querySelectorAll('.confirm-delete').forEach(btn => {
    btn.addEventListener('click', e => {
      if (!confirm('Are you sure? This cannot be undone.')) e.preventDefault();
    });
  });

  // ── Auto-dismiss alerts after 5s
  document.querySelectorAll('.alert').forEach(alert => {
    setTimeout(() => { alert.style.opacity = '0'; alert.style.transition = 'opacity 0.4s'; setTimeout(() => alert.remove(), 400); }, 5000);
  });

  // ── Chart bars animation
  animateBars();

  // ── Category bar widths
  animateCategoryBars();
});

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function animateBars() {
  const bars = document.querySelectorAll('.profit-bar');
  if (!bars.length) return;

  const values = Array.from(bars).map(b => parseFloat(b.dataset.value || 0));
  const max = Math.max(...values, 1);

  bars.forEach((bar, i) => {
    const pct = (values[i] / max) * 100;
    bar.style.height = '0%';
    setTimeout(() => {
      bar.style.transition = `height 0.5s ease ${i * 0.07}s`;
      bar.style.height = Math.max(pct, 3) + '%';
    }, 100);
  });
}

function animateCategoryBars() {
  const fills = document.querySelectorAll('.category-bar-fill');
  fills.forEach(f => {
    const target = f.dataset.width || '0%';
    f.style.width = '0%';
    setTimeout(() => { f.style.width = target; }, 200);
  });
}

// ── Color preview dot
function getColorHex(colorName) {
  const colors = {
    red: '#e74c3c', black: '#1a1a1a', white: '#f8f9fa', blue: '#3498db',
    green: '#2ecc71', yellow: '#f1c40f', orange: '#e67e22', purple: '#9b59b6',
    pink: '#e91e8c', brown: '#795548', grey: '#9e9e9e', gray: '#9e9e9e',
    navy: '#001f5b', beige: '#f5e6c8', cream: '#fffdd0', maroon: '#800000',
    teal: '#009688', gold: '#ffd700', silver: '#c0c0c0', olive: '#808000'
  };
  return colors[colorName.toLowerCase()] || '#ccc';
}
