/* Shared layout behaviour — nav, scroll-to-top, fade-up observer */

/* Cache-busting token. Bump it (here AND in the ?v= of every <link>/<script>
   tag in the HTML pages) on each deploy, so browsers never mix a fresh page
   with stale CSS/JS/pricing data. */
const ASSET_VERSION = '2026122510';
const _hamburger  = document.getElementById('nav-hamburger');
const _mobileMenu = document.getElementById('mobile-menu');
const _mainNav    = document.getElementById('main-nav');
const _scrollBtn  = document.getElementById('scroll-top-btn');

/* ── MOBILE MENU ──────────────────────────────── */
function toggleMenu() {
  if (!_hamburger || !_mobileMenu) return;
  const isOpen = _mobileMenu.classList.toggle('open');
  _hamburger.classList.toggle('open', isOpen);
  _hamburger.setAttribute('aria-expanded', isOpen);
  document.body.classList.toggle('menu-open', isOpen);
}
function closeMenu() {
  if (!_hamburger || !_mobileMenu) return;
  _mobileMenu.classList.remove('open');
  _hamburger.classList.remove('open');
  _hamburger.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

if (_mobileMenu) {
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  _mobileMenu.addEventListener('click', e => { if (e.target === _mobileMenu) closeMenu(); });
}

/* ── NAV SCROLL STATE + SCROLL-TO-TOP ────────── */
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (_mainNav)   _mainNav.classList.toggle('scrolled', y > 20);
  if (_scrollBtn) _scrollBtn.classList.toggle('visible', y > 400);
}, { passive: true });

if (_scrollBtn) {
  _scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── SCROLL OBSERVER ──────────────────────────── */
const _io = new IntersectionObserver(
  entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
  { threshold: 0.1 }
);
function observeFadeUps() {
  document.querySelectorAll('.fade-up:not(.visible)').forEach(el => _io.observe(el));
}

observeFadeUps();

/* Footer year — always current */
document.querySelectorAll('.footer-year').forEach(el => el.textContent = new Date().getFullYear());

/* ── PRICING TABLE ────────────────────────────────
   All plans side by side so they can be compared at a glance
   (stacked on mobile). Shared by index.html and product pages. */
const ZALO_URL = 'https://zalo.me/0896636878';

/* Plans with "modules": true (EasyBooks): limits as tags, first 5 modules shown, rest expandable */
function moduleListHTML(plan) {
  const list = items => `<ul class="plan-col-features">${items.map(f => `<li>${f}</li>`).join('')}</ul>`;
  const rest = plan.features.slice(5);
  return `<div class="plan-tags">${plan.tags.map(t => `<span>${t}</span>`).join('')}</div>
        <div class="plan-modules">
          <p class="plan-modules-title">Bao gồm ${plan.features.length} phân hệ:</p>
          ${list(plan.features.slice(0, 5))}
          <details><summary><span class="more">Xem thêm ${rest.length} phân hệ</span><span class="less">Thu gọn</span></summary>${list(rest)}</details>
        </div>`;
}

function planTableHTML(plans, isCA) {
  const cols = plans.map(plan => {
    const price = isCA ? plan.prices[0] : plan.price;
    const unit  = isCA ? '/ 1 năm' : (plan.unit || '');
    const priceAttr = isCA ? ` data-prices='${JSON.stringify(plan.prices)}'` : '';
    const askOnly = price === 'Liên hệ';
    const cta = askOnly ? 'Hỏi giá qua Zalo' : 'Đăng ký qua Zalo';
    return `
      <div class="plan-col" role="listitem">
        <div class="plan-col-name">${plan.label}</div>
        ${plan.planName.includes(plan.label) || !plan.features ? '' : `<div class="plan-col-tier">${plan.planName}</div>`}
        <div class="plan-col-price">
          <span class="pricing-price-amount"${priceAttr}>${price}</span>
          ${unit ? `<span class="pricing-price-unit${isCA ? ' ca-unit' : ''}">${unit}</span>` : ''}
        </div>
        <p class="plan-col-note">${plan.note}</p>
        ${plan.modules ? moduleListHTML(plan) : !plan.features ? '' : `<ul class="plan-col-features">${plan.features.map(f => `<li>${f}</li>`).join('')}</ul>`}
        <a href="${ZALO_URL}" target="_blank" rel="noopener" class="plan-col-cta">${cta}</a>
      </div>`;
  }).join('');
  return `<div class="plan-table plan-table--${plans.length}${plans.length > 3 ? ' plan-table--many' : ''}" role="list">${cols}</div>`;
}

const vnd = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

/* EasyCA business price lists: new / renewal / switch (pricing.json → easyca.business) */
function businessTablesHTML(b, withNotes) {
  const block = (t, i) => {
    const cells = (items, cls) => items.map(x => `<td${cls ? ` class="${cls}"` : ''}>${x}</td>`).join('');
    const row = (name, items, cls) => `<tr><th scope="row">${name}</th>${cells(items, cls)}</tr>`;
    return `
    <div class="biz-block">
      <h4 id="biz-${i}">${t.title}</h4>
      <p class="biz-desc">${t.desc}</p>
      <table class="tier-table biz-table" aria-labelledby="biz-${i}">
        <thead><tr><th scope="col">${t.head}</th>${t.price.map((_, y) => `<th scope="col">Gói ${y + 1} năm</th>`).join('')}</tr></thead>
        <tbody>
          ${row('Token', t.price.map(() => t.token))}
          ${row('Thời hạn', t.price.map((_, y) => `${(y + 1) * 12} tháng`))}
          ${row('Giá niêm yết', t.listPrice.map(p => `<s>${vnd(p)}</s>`), 'biz-list')}
          ${row('Giá thanh toán', t.price.map(vnd), 'tier-total')}
        </tbody>
      </table>
      ${withNotes ? `<ul class="biz-notes">${t.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}
      <a href="${ZALO_URL}" target="_blank" rel="noopener" class="plan-col-cta biz-cta">Đăng ký qua Zalo</a>
    </div>`;
  };
  return `<h3 class="tier-subtitle biz-title">${b.title}</h3>
    <p class="biz-desc">Đơn vị: đồng, đã gồm VAT</p>${b.tables.map(block).join('')}`;
}

/* EasyInvoice price list by invoice quantity (pricing.json → easyinvoice.tierTable).
   Totals are computed here so they can never disagree with the two fees. */
function tierTableHTML(t) {
  const ask = `<a href="${ZALO_URL}" target="_blank" rel="noopener">Liên hệ</a>`;
  const row = (i, name, qty, fee, setup, total) => `
        <tr>
          <td class="tier-extra">${i}</td>
          <th scope="row">${name}</th>
          <td class="tier-extra">${qty}</td>
          <td>${fee}</td>
          <td>${setup}</td>
          <td class="tier-total">${total}</td>
        </tr>`;
  const rows = t.tiers.map((r, i) => row(i + 1, `${t.namePrefix} ${vnd(r.qty)}`, vnd(r.qty),
    vnd(r.invoiceFee), r.setupFee ? vnd(r.setupFee) : 'Miễn phí', vnd(r.invoiceFee + r.setupFee)));
  const above = '&gt;&nbsp;' + vnd(t.contactAbove);
  rows.push(row(rows.length + 1, `${t.namePrefix} ${above}`, above, ask, ask, ask));
  const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const m = t.maintenance;
  const maintenance = !m ? '' : `
    <h3 class="tier-subtitle" id="maintenance-title">${m.title}</h3>
    <table class="tier-table tier-table--items" aria-labelledby="maintenance-title">
      <thead>
        <tr>
          <th scope="col" class="tier-extra">STT</th>
          <th scope="col">Hạng mục</th>
          <th scope="col">Đơn giá (VNĐ)</th>
        </tr>
      </thead>
      <tbody>${m.items.map((x, i) => `
        <tr>
          <td class="tier-extra">${i + 1}</td>
          <th scope="row">${x.name}</th>
          <td class="tier-total">${vnd(x.price)}</td>
        </tr>`).join('')}</tbody>
    </table>
    <p class="tier-note"><strong>Ghi chú:</strong> ${m.note}</p>`;
  return `
    <table class="tier-table">
      <caption>${t.caption}</caption>
      <thead>
        <tr>
          <th scope="col" class="tier-extra">STT</th>
          <th scope="col">Tên gói</th>
          <th scope="col" class="tier-extra">Số lượng hóa đơn</th>
          <th scope="col">Phí hóa đơn</th>
          <th scope="col">Phí khởi tạo</th>
          <th scope="col">Tổng cộng</th>
        </tr>
      </thead>
      <tbody>${rows.join('')}</tbody>
    </table>${maintenance}
    <div class="tier-notes">
      <div><h3>${t.notesTitle}</h3>${list(t.notes)}</div>
      <div><h3>${t.extrasTitle}</h3>${list(t.extras)}</div>
    </div>
    <h3 class="tier-compare">${t.compareTitle}</h3>`;
}

/* EasyBooks: one price table per customer type, switched by tabs */
function tabbedPlansHTML(pd) {
  const groups = [{ ...pd.firstTab, plans: pd.plans }, ...pd.moreTabs];
  return `<div class="seg-tabs" role="tablist" aria-label="Chọn đối tượng sử dụng">${groups.map((g, i) => `
      <button type="button" class="seg-tab" role="tab" id="seg-tab-${i}" aria-controls="seg-panel-${i}"
              aria-selected="${i === 0}" onclick="showPlanTab(${i})">${g.tab}</button>`).join('')}
    </div>${groups.map((g, i) => `
    <div role="tabpanel" id="seg-panel-${i}" aria-labelledby="seg-tab-${i}"${i ? ' hidden' : ''}>
      <h3 class="tier-subtitle seg-title">${g.title}</h3>
      ${planTableHTML(g.plans, false)}
      ${g.notes ? `<ul class="biz-notes">${g.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}
    </div>`).join('')}`;
}
function showPlanTab(n) {
  document.querySelectorAll('.seg-tab').forEach((t, i) => t.setAttribute('aria-selected', i === n));
  document.querySelectorAll('[id^="seg-panel-"]').forEach((p, i) => { p.hidden = i !== n; });
}

/* EasyCA term switcher: swaps every [data-prices] value to the chosen year */
function setYear(yr, tabEl) {
  document.querySelectorAll('.year-tab').forEach(t => {
    t.classList.toggle('active', t === tabEl);
    t.setAttribute('aria-selected', t === tabEl ? 'true' : 'false');
  });
  document.querySelectorAll('[data-prices]').forEach(el => {
    el.textContent = JSON.parse(el.dataset.prices)[yr - 1];
  });
  document.querySelectorAll('.ca-unit').forEach(el => { el.textContent = `/ ${yr} năm`; });
}

/* ── STICKY ZALO / CALL BAR (mobile) ──────────────
   Shown while neither the hero nor a contact/CTA block is on screen. */
(function () {
  const bar = document.getElementById('sticky-cta');
  if (!bar) return;
  const watch = [document.querySelector('.hero'), document.getElementById('contact'),
                 document.querySelector('.pricing-cta-section')].filter(Boolean);
  const onScreen = new Set();
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target));
    bar.classList.toggle('visible', onScreen.size === 0);
  }, { threshold: .1 });
  watch.forEach(el => io.observe(el));
})();
