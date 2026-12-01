import { el, initReveal } from "./site.js";

const err = (msg) => {
  const e = document.getElementById("certs-error");
  if (e) { e.hidden = false; e.textContent = msg; }
};

function certCard(c, state) {
  const pill = state === "ok"
    ? el("span", { class: "pill pill-ok", text: "Obtenu" })
    : el("span", { class: "pill pill-warn", text: "En préparation" });
  return el("article", { class: "item cert", "data-reveal": "" }, [
    el("div", { class: "cert-mark", text: c.mark || "" }),
    el("h3", { text: c.name }),
    c.issuer ? el("p", { style: "color:var(--muted);font-size:var(--step-small);", text: c.issuer }) : null,
    pill,
    c.description ? el("p", { text: c.description }) : null,
    c.url ? el("div", { class: "foot" }, [
      el("a", { class: "repo-link", href: c.url, target: "_blank", rel: "noopener", text: "Voir le certificat ↗", "aria-label": `Voir le certificat ${c.name} (nouvel onglet)` }),
    ]) : null,
  ]);
}

function platformCard(p) {
  return el("a", { class: "link-card", href: p.url, target: "_blank", rel: "noopener", "data-reveal": "" }, [
    el("div", { class: "lc-name", text: p.platform }),
    el("div", { class: "lc-detail", text: p.detail }),
  ]);
}

function block(title, body) {
  return el("section", { class: "block" }, [
    el("div", { class: "wrap" }, [
      el("div", { class: "section-head" }, [el("h2", { text: title, "data-reveal": "" })]),
      body,
    ]),
  ]);
}

function chip(label, value, count, active) {
  return el("button", {
    type: "button",
    class: "chip" + (active ? " active" : ""),
    "data-filter": value,
    "aria-pressed": active ? "true" : "false",
  }, [`${label} `, el("span", { class: "count", text: `(${count})` })]);
}

function renderFilters(mount, counts) {
  const row = el("div", { class: "filters", "aria-label": "Filtrer les certifications" }, [
    chip("Toutes", "all", counts.ok + counts.warn, true),
    chip("Obtenues", "ok", counts.ok, false),
    chip("En préparation", "warn", counts.warn, false),
  ]);
  row.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    row.querySelectorAll(".chip").forEach((c) => { c.classList.remove("active"); c.setAttribute("aria-pressed", "false"); });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    const f = btn.dataset.filter;
    mount.querySelectorAll("section[data-state]").forEach((sec) => {
      sec.hidden = !(f === "all" || sec.dataset.state === f);
    });
  });
  return el("section", { class: "block" }, [el("div", { class: "wrap" }, [row])]);
}

fetch("data/certs.json")
  .then((r) => { if (!r.ok) throw new Error(`certs.json (${r.status})`); return r.json(); })
  .then((data) => {
    const mount = document.getElementById("certs-content");
    mount.innerHTML = "";

    const ok = Array.isArray(data.obtained) ? data.obtained : [];
    const warn = Array.isArray(data.in_progress) ? data.in_progress : [];
    const platforms = Array.isArray(data.platforms) ? data.platforms : [];

    if (ok.length && warn.length) {
      mount.append(renderFilters(mount, { ok: ok.length, warn: warn.length }));
    }
    if (ok.length) {
      const s = block("Obtenues", el("div", { class: "item-grid" }, ok.map((c) => certCard(c, "ok"))));
      s.dataset.state = "ok";
      mount.append(s);
    }
    if (warn.length) {
      const s = block("En préparation", el("div", { class: "item-grid" }, warn.map((c) => certCard(c, "warn"))));
      s.dataset.state = "warn";
      mount.append(s);
    }
    if (platforms.length) {
      mount.append(block("Plateformes CTF & entraînement",
        el("div", { class: "link-grid" }, platforms.map(platformCard))));
    }
    initReveal();
  })
  .catch((e) => err(`Impossible de charger les certifications : ${e.message}`));
