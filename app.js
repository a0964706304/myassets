(() => {
  "use strict";
  const KEY = "myassets-pwa-v1";
  const DEFAULT_RATE = 170;
  const categories = {
    bank: { label: "Ngân hàng", icon: "🏦" },
    investment: { label: "Đầu tư", icon: "📈" },
    retirement: { label: "Hưu trí", icon: "🌅" }
  };
  let data = load();
  let toastTimer;
  const $ = id => document.getElementById(id);

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Array.isArray(saved.assets)) return {
        assets: saved.assets,
        rate: Number(saved.rate) > 0 ? Number(saved.rate) : DEFAULT_RATE,
        rateUpdatedAt: saved.rateUpdatedAt || null,
        rateHistory: Array.isArray(saved.rateHistory) ? saved.rateHistory : []
      };
    } catch (e) { console.warn("Không đọc được dữ liệu MyAssets", e); }
    return { assets: [], rate: DEFAULT_RATE, rateUpdatedAt: null, rateHistory: [] };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { showToast("Không thể lưu dữ liệu. Hãy kiểm tra dung lượng trình duyệt."); }
  }
  function fmt(amount, currency) {
    return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(amount) + (currency === "JPY" ? " ¥" : " ₫");
  }
  function fmtDate(value) {
    if (!value) return "Chưa cập nhật";
    return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
  }
  function inVnd(asset) { return asset.currency === "JPY" ? asset.amount * data.rate : asset.amount; }
  function totalVnd() { return data.assets.reduce((sum, a) => sum + inVnd(a), 0); }
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  }
  function showToast(message) {
    const el = $("toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }
  function render() {
    $("totalVnd").textContent = fmt(totalVnd(), "VND");
    $("rateSummary").textContent = `1 JPY = ${new Intl.NumberFormat("vi-VN",{maximumFractionDigits:4}).format(data.rate)} VND`;
    $("totalJpy").textContent = fmt(data.assets.filter(a => a.currency === "JPY").reduce((s,a)=>s+a.amount,0), "JPY");
    $("assetCount").textContent = data.assets.length;
    $("listCount").textContent = `${data.assets.length} khoản`;
    $("currentRate").textContent = `${new Intl.NumberFormat("vi-VN",{maximumFractionDigits:4}).format(data.rate)} VND`;
    $("rateDate").textContent = data.rateUpdatedAt ? `Cập nhật: ${fmtDate(data.rateUpdatedAt)}` : "Tỷ giá mặc định, chưa cập nhật";
    renderCategories(); renderAssets(); renderHistory();
  }
  function renderCategories() {
    const html = Object.entries(categories).map(([key, c]) => {
      const items = data.assets.filter(a => a.category === key);
      const sum = items.reduce((s,a)=>s+inVnd(a),0);
      return `<div class="category-row"><div class="cat-icon">${c.icon}</div><div class="cat-main"><strong>${c.label}</strong><small>${items.length} khoản</small></div><div class="cat-value">${fmt(sum,"VND")}</div></div>`;
    }).join("");
    $("categorySummary").innerHTML = html || `<div class="empty">Chưa có tài sản. Hãy thêm khoản đầu tiên.</div>`;
  }
  function renderAssets() {
    const list = $("assetList");
    if (!data.assets.length) { list.innerHTML = `<div class="empty">Chưa có tài sản.<br>Nhấn “＋ Thêm” để bắt đầu quản lý.</div>`; return; }
    list.innerHTML = data.assets.map(a => {
      const c = categories[a.category] || categories.bank;
      return `<button class="asset-row" type="button" data-edit="${esc(a.id)}"><div class="cat-icon">${c.icon}</div><div class="asset-main"><strong>${esc(a.name)}</strong><small>${c.label}${a.institution ? " · "+esc(a.institution) : ""}</small></div><div class="asset-value">${fmt(a.amount,a.currency)}<small class="muted" style="display:block;font-size:10px;margin-top:4px">${fmt(inVnd(a),"VND")}</small></div><span class="asset-actions">›</span></button>`;
    }).join("");
    list.querySelectorAll("[data-edit]").forEach(el => el.addEventListener("click", () => openEditor(el.dataset.edit)));
  }
  function renderHistory() {
    const list = $("rateHistory");
    const rows = [...data.rateHistory].reverse().slice(0,8);
    list.innerHTML = rows.length ? rows.map(h => `<div class="history-row"><span>${fmtDate(h.date)}</span><strong>${new Intl.NumberFormat("vi-VN",{maximumFractionDigits:4}).format(h.rate)} VND/JPY</strong></div>`).join("") : `<div class="empty">Lịch sử tỷ giá sẽ xuất hiện sau lần cập nhật đầu tiên.</div>`;
  }
  function openEditor(id) {
    const a = id ? data.assets.find(x => x.id === id) : null;
    $("assetForm").reset();
    $("assetId").value = a?.id || "";
    $("dialogTitle").textContent = a ? "Sửa tài sản" : "Thêm tài sản";
    $("assetName").value = a?.name || "";
    $("institution").value = a?.institution || "";
    $("category").value = a?.category || "bank";
    $("currency").value = a?.currency || "VND";
    $("amount").value = a?.amount ?? "";
    $("note").value = a?.note || "";
    $("deleteAsset").classList.toggle("hidden", !a);
    $("assetDialog").showModal();
  }
  function closeEditor() { $("assetDialog").close(); }
  $("addTop").addEventListener("click", () => openEditor());
  $("addInline").addEventListener("click", () => openEditor());
  $("closeDialog").addEventListener("click", closeEditor);
  $("cancelDialog").addEventListener("click", closeEditor);

  $("assetForm").addEventListener("submit", event => {
    event.preventDefault();
    const amount = Number($("amount").value);
    const name = $("assetName").value.trim();
    if (!name || !Number.isFinite(amount) || amount < 0) { showToast("Vui lòng kiểm tra tên và số tiền."); return; }
    const id = $("assetId").value || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    const item = { id, name, institution: $("institution").value.trim(), category: $("category").value, currency: $("currency").value, amount, note: $("note").value.trim(), updatedAt: new Date().toISOString() };
    const index = data.assets.findIndex(a => a.id === id);
    if (index >= 0) data.assets[index] = item; else data.assets.push(item);
    save(); render(); closeEditor(); showToast(index >= 0 ? "Đã cập nhật tài sản." : "Đã thêm tài sản.");
  });
  $("deleteAsset").addEventListener("click", () => {
    const id = $("assetId").value;
    if (!id || !confirm("Xóa khoản tài sản này?")) return;
    data.assets = data.assets.filter(a => a.id !== id);
    save(); render(); closeEditor(); showToast("Đã xóa tài sản.");
  });
  $("rateForm").addEventListener("submit", event => {
    event.preventDefault();
    const rate = Number($("newRate").value);
    if (!Number.isFinite(rate) || rate <= 0) { showToast("Tỷ giá phải là số lớn hơn 0."); return; }
    const oldRate = data.rate;
    const now = new Date().toISOString();
    data.rateHistory.push({ rate, date: now, previousRate: oldRate, totalVnd: totalVnd() });
    if (data.rateHistory.length > 100) data.rateHistory = data.rateHistory.slice(-100);
    data.rate = rate; data.rateUpdatedAt = now;
    save(); render(); $("newRate").value = "";
    showToast(`Đã cập nhật tỷ giá. Tổng tài sản: ${fmt(totalVnd(),"VND")}`);
  });

  // Basic JSON export/import to make local-only data portable.
  const exportButton = document.createElement("button");
  exportButton.className = "secondary"; exportButton.textContent = "Xuất bản sao lưu JSON";
  exportButton.style.cssText = "margin:18px;padding:12px;width:calc(100% - 36px)";
  exportButton.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(data,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "myassets-backup.json"; a.click(); URL.revokeObjectURL(url);
    showToast("Đã tạo file sao lưu JSON.");
  });
  document.querySelector("main").appendChild(exportButton);

  render();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(err => console.warn("SW:",err)));
  }
})();
