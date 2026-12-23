// Rusça Ekran – zor kelimeler kutusu ve "Kelimelerim" listesi.
// Words.box(ru, note) → cevaptan sonra gösterilecek HTML; ☆ ile kelime kaydedilir.
(function () {
  const K = "ruscaEkranWords_v1";
  const norm = (s) => String(s || "").toLowerCase().replace(/ё/g, "е");
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const G = {};
  Object.entries(window.RE_GLOSSARY || {}).forEach(([k, v]) => (G[norm(k)] = v));
  const load = () => { try { return JSON.parse(localStorage.getItem(K) || "[]"); } catch (e) { return []; } };
  const save = (a) => { try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) {} };

  // sahne notundan "kelime → anlam" çiftleri
  function fromNote(note) {
    const out = [];
    String(note || "").split(/;\s*/).forEach((p) => {
      const m = p.match(/^(.+?)\s*→\s*(.+)$/);
      if (m && /[а-яё]/i.test(m[1])) out.push([m[1].replace(/\(.*?\)/g, "").trim(), m[2].trim()]);
    });
    return out;
  }
  function list(ru, note) {
    const seen = new Set(), out = [];
    fromNote(note).forEach(([w, t]) => { const k = norm(w); if (!seen.has(k)) { seen.add(k); out.push([w, t]); } });
    const toks = ru.match(/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)?/g) || [];
    toks.map((w) => [w, G[norm(w)]]).filter(([, t]) => t)
      .sort((a, b) => b[0].length - a[0].length)
      .forEach(([w, t]) => {
        const k = norm(w);
        if (seen.has(k) || [...seen].some((s) => s.includes(k))) return;
        seen.add(k); out.push([w.toLowerCase(), t]);
      });
    return out.slice(0, 4);
  }
  const css = `.wb{margin-top:10px;background:#0f1219;border:1px solid #262b38;border-radius:12px;padding:8px 10px;text-align:left}
  .wb h5{margin:0 0 4px;font:700 11px Inter,system-ui;letter-spacing:.06em;color:#8b93a3;text-transform:uppercase}
  .wb .w{display:flex;align-items:baseline;gap:8px;padding:3px 0;font-size:14px}
  .wb .w b{color:#f2f4f8;font-weight:700}.wb .w span{color:#c9cfdb;flex:1}
  .wb .w button{background:none;border:0;color:#8b93a3;font-size:16px;cursor:pointer;padding:0 2px}.wb .w button.on{color:#fbbf24}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function box(ru, note) {
    const items = list(ru, note); if (!items.length) return "";
    const saved = new Set(load().map((x) => norm(x.w)));
    return `<div class="wb"><h5>📖 Zor kelimeler</h5>${items.map(([w, t]) =>
      `<div class="w"><b>${esc(w)}</b><span>${esc(t)}</span><button type="button" data-w="${esc(w)}" data-t="${esc(t)}" data-ru="${esc(ru)}" class="${saved.has(norm(w)) ? "on" : ""}" aria-label="Kaydet">${saved.has(norm(w)) ? "★" : "☆"}</button></div>`).join("")}</div>`;
  }
  // ☆ tıklaması (dinamik içerik için tek dinleyici)
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".wb button[data-w]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const a = load(), k = norm(b.dataset.w), i = a.findIndex((x) => norm(x.w) === k);
    if (i >= 0) { a.splice(i, 1); b.classList.remove("on"); b.textContent = "☆"; }
    else { a.unshift({ w: b.dataset.w, t: b.dataset.t, ru: b.dataset.ru, d: Date.now(), n: 0, due: Date.now() }); b.classList.add("on"); b.textContent = "★"; }
    save(a.slice(0, 500)); refresh();
  }, true);
  // Kelimelerim listesi (alttan açılan pencere)
  function openList() {
    const a = load(); let ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:#000a;z-index:1100;display:flex;align-items:flex-end;justify-content:center";
    ov.innerHTML = `<div style="background:#13161e;border:1px solid #262b38;border-radius:20px 20px 0 0;width:100%;max-width:560px;max-height:80vh;overflow:auto;padding:18px 18px 28px;color:#f2f4f8;font:15px/1.45 Inter,system-ui,sans-serif">
      <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">📚 Kelimelerim (${a.length})</b>${due().length ? `<button data-rev style="margin-left:auto;margin-right:8px;background:#ff4d3d;color:#fff;border:0;border-radius:10px;padding:8px 12px;font:700 13px Inter,system-ui;cursor:pointer">🔁 Tekrar et (${due().length})</button>` : ""}<button data-x style="background:none;border:0;color:#8b93a3;font-size:26px;cursor:pointer">×</button></div>
      ${a.length ? a.map((x) => `<div style="border-top:1px solid #262b38;padding:10px 0"><div style="display:flex;justify-content:space-between;gap:8px"><span><b>${esc(x.w)}</b> — ${esc(x.t)}</span><button data-del="${esc(x.w)}" style="background:none;border:0;color:#8b93a3;cursor:pointer">Sil</button></div><div style="color:#8b93a3;font-size:13px;margin-top:2px">${esc(x.ru)}</div></div>`).join("")
        : `<p style="color:#8b93a3">Henüz kelime kaydetmedin. Cevaptan sonra çıkan “Zor kelimeler” kutusunda ☆'a dokunarak kelime ekleyebilirsin.</p>`}</div>`;
    document.body.appendChild(ov);
    ov.onclick = (e) => {
      if (e.target === ov || e.target.dataset.x !== undefined) { ov.remove(); return; }
      if (e.target.dataset.rev !== undefined) { ov.remove(); review(); return; }
      if (e.target.dataset.del) { window.Words.remove(e.target.dataset.del); ov.remove(); openList(); }
    };
  }
  // Aralıklı tekrar (Leitner: 5 kutu, 0/1/3/7/21 gün)
  const GAP = [0, 1, 3, 7, 21], DAY = 864e5;
  const due = () => load().filter((x) => (x.n || 0) < 5 && (x.due || 0) <= Date.now());
  function review() {
    const q = due().slice(0, 20);
    let i = 0, right = 0;
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:#000c;z-index:1100;display:flex;align-items:center;justify-content:center;padding:16px";
    document.body.appendChild(ov);
    const card = () => {
      if (i >= q.length) {
        ov.innerHTML = `<div style="${box}"><div style="font-size:40px">🎉</div><b style="font-size:18px">Tekrar bitti</b><p style="color:#8b93a3">${q.length ? right + " / " + q.length + " kelimeyi bildin." : "Şu an tekrar edilecek kelime yok."} Sıradaki tekrarlar zamanı gelince burada olacak.</p><button data-x style="${btn}#ff4d3d;color:#fff">Tamam</button></div>`;
        return;
      }
      const x = q[i];
      ov.innerHTML = `<div style="${box}"><div style="color:#8b93a3;font-size:12px">${i + 1} / ${q.length}</div><div style="font-size:26px;font-weight:800;margin:14px 0 6px">${esc(x.w)}</div>
        <div id="wbAns" style="display:none"><div style="font-size:17px;color:#fbbf24">${esc(x.t)}</div><div style="color:#8b93a3;font-size:13px;margin-top:8px">${esc(x.ru)}</div>
        <div style="display:flex;gap:8px;margin-top:16px"><button data-r="0" style="${btn}#2a1210;color:#fff;flex:1">Bilmiyordum</button><button data-r="1" style="${btn}#10261a;color:#fff;flex:1">Biliyordum</button></div></div>
        <button id="wbShow" style="${btn}#1d2130;color:#fff;margin-top:12px">Anlamını göster</button><button data-x style="background:none;border:0;color:#8b93a3;margin-top:10px;cursor:pointer">Kapat</button></div>`;
    };
    const box = "background:#13161e;border:1px solid #262b38;border-radius:20px;padding:22px;max-width:420px;width:100%;text-align:center;color:#f2f4f8;font:15px/1.45 Inter,system-ui,sans-serif";
    const btn = "width:100%;padding:13px;border:0;border-radius:12px;font:700 15px Inter,system-ui;cursor:pointer;background:";
    ov.onclick = (e) => {
      const t = e.target;
      if (t.dataset.x !== undefined || t === ov) { ov.remove(); refresh(); return; }
      if (t.id === "wbShow") { ov.querySelector("#wbAns").style.display = "block"; t.remove(); return; }
      if (t.dataset.r !== undefined) {
        const a = load(), k = norm(q[i].w), it = a.find((y) => norm(y.w) === k);
        if (it) { if (t.dataset.r === "1") { it.n = Math.min(5, (it.n || 0) + 1); right++; } else it.n = 0; it.due = Date.now() + (GAP[it.n] || 30) * DAY; save(a); }
        i++; card();
      }
    };
    card();
  }
  // "Kelimelerim" bağlantılarına tekrar sayısı ekle
  function refresh() { const n = due().length; document.querySelectorAll("[data-words-due]").forEach((el) => (el.textContent = n ? " (" + n + ")" : "")); }
  document.addEventListener("DOMContentLoaded", refresh);
  window.Words = { openList, review, due, refresh, box, list, saved: load, remove: (w) => save(load().filter((x) => norm(x.w) !== norm(w))) };
})();
