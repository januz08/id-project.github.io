(function () {
  "use strict";

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var initials = function (name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
  };
  var avatar = function (m) {
    return '<span class="avatar">' +
      (m.foto ? '<img src="' + esc(m.foto) + '" alt="Foto de ' + esc(m.nombre) + '" loading="lazy">' : esc(initials(m.nombre))) +
      "</span>";
  };
  var list = function (items) {
    return "<ul>" + (items || []).map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
  };
  var norm = function (s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  };

  // Datos de contacto (config.js)
  var site = window.SITE || {};
  document.querySelectorAll("[data-site]").forEach(function (el) {
    var key = el.dataset.site, val = site[key];
    if (!val) { if (el.tagName === "A") el.hidden = true; return; }
    if (key === "email") { el.href = "mailto:" + val; el.textContent = val; }
    else if (key === "telefono") { el.href = "tel:" + val.replace(/[^\d+]/g, ""); el.textContent = val; }
    else if (key === "whatsapp") { el.href = "https://wa.me/" + val.replace(/\D/g, ""); el.hidden = false; }
    else if (key === "linkedin") { el.href = val; }
    else { el.textContent = val; }
  });

  // Tema claro / oscuro
  var root = document.documentElement;
  document.querySelector(".theme-toggle").addEventListener("click", function () {
    var current = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("ac-theme", next); } catch (e) {}
  });

  // Menú móvil
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("menu");
  var closeMenu = function () { menu.classList.remove("is-open"); toggle.setAttribute("aria-expanded", false); };
  toggle.addEventListener("click", function () {
    var open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });
  menu.addEventListener("click", function (e) { if (e.target.tagName === "A") closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  // Barra: sombra al hacer scroll y sección activa
  var nav = document.querySelector(".nav");
  var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  var links = {};
  menu.querySelectorAll('a[href^="#"]:not(.btn)').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });

  // Rejilla de puntos del gráfico del hero
  var grid = document.querySelector(".hero__chart .grid");
  if (grid) {
    var ns = "http://www.w3.org/2000/svg";
    for (var r = 0; r < 5; r++) for (var c = 0; c < 14; c++) {
      var d = document.createElementNS(ns, "circle");
      d.setAttribute("cx", 8 + c * 23); d.setAttribute("cy", 8 + r * 24); d.setAttribute("r", 1.5);
      grid.appendChild(d);
    }
  }

  // Equipo
  var team = window.TEAM || [];
  var teamEl = document.getElementById("team");
  teamEl.innerHTML = team.map(function (m, i) {
    return '<button class="member reveal" type="button" data-i="' + i + '" data-area="' + esc(m.area) + '" aria-haspopup="dialog">' +
      avatar(m) +
      '<span class="member__area">' + esc(m.area) + "</span>" +
      "<h3>" + esc(m.nombre) + "</h3>" +
      '<span class="member__role">' + esc(m.cargo) + "</span>" +
      '<span class="tags">' + (m.especialidades || []).slice(0, 3).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</span>" +
      '<span class="member__more">Ver perfil →</span>' +
      "</button>";
  }).join("");

  // Filtros por área + búsqueda
  var areas = ["Todos"].concat(team.map(function (m) { return m.area; }).filter(function (a, i, arr) { return a && arr.indexOf(a) === i; }));
  var filters = document.querySelector(".filters");
  var search = document.getElementById("team-search");
  var empty = document.getElementById("team-empty");
  var activeArea = "Todos";
  filters.innerHTML = areas.map(function (a, i) {
    return '<button class="chip" type="button" aria-pressed="' + (i === 0) + '" data-area="' + esc(a) + '">' + esc(a) + "</button>";
  }).join("");
  var applyFilters = function () {
    var q = norm(search.value.trim());
    var shown = 0;
    teamEl.querySelectorAll(".member").forEach(function (el) {
      var m = team[+el.dataset.i];
      var hay = norm([m.nombre, m.cargo, m.area, m.resumen].concat(m.especialidades || []).join(" "));
      var ok = (activeArea === "Todos" || m.area === activeArea) && (!q || hay.indexOf(q) !== -1);
      el.hidden = !ok;
      if (ok) { shown++; el.classList.add("is-in"); }
    });
    empty.hidden = shown > 0;
  };
  filters.addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    filters.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    activeArea = b.dataset.area;
    applyFilters();
  });
  search.addEventListener("input", applyFilters);

  // Perfil (modal)
  var dlg = document.getElementById("profile");
  var body = dlg.querySelector(".modal__body");
  teamEl.addEventListener("click", function (e) {
    var card = e.target.closest(".member"); if (!card) return;
    var m = team[+card.dataset.i];
    var links = "";
    if (m.linkedin) links += '<a class="btn btn--ghost btn--sm" href="' + esc(m.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>';
    if (m.correo) links += '<a class="btn btn--sm" href="mailto:' + esc(m.correo) + '">Escribir</a>';
    body.innerHTML =
      '<div class="modal__top">' + avatar(m) + "<div>" +
        '<span class="member__area">' + esc(m.area) + "</span>" +
        '<h2 id="profile-name">' + esc(m.nombre) + "</h2>" +
        '<p class="member__role">' + esc(m.cargo) + "</p></div></div>" +
      '<p class="modal__summary">' + esc(m.resumen) + "</p>" +
      '<div class="cv"><div><h4>Formación</h4>' + list(m.formacion) + "</div>" +
      "<div><h4>Experiencia</h4>" + list(m.experiencia) + "</div></div>" +
      '<div class="tags">' + (m.especialidades || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      (links ? '<div class="modal__links">' + links + "</div>" : "");
    dlg.showModal();
  });
  dlg.querySelector(".modal__close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  // Formulario de contacto
  var form = document.getElementById("contact-form");
  var status = form.querySelector(".form__status");
  var setStatus = function (msg, kind) { status.textContent = msg; status.className = "form__status" + (kind ? " is-" + kind : ""); };
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var invalid = [];
    form.querySelectorAll("[required]").forEach(function (f) {
      var bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle("is-invalid", bad);
      if (bad) invalid.push(f);
    });
    if (invalid.length) { setStatus("Complete los campos obligatorios: nombre, correo y mensaje.", "error"); invalid[0].focus(); return; }
    if (form._gotcha.value) return;
    var data = new FormData(form);
    if (site.formspree) {
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true; setStatus("Enviando…");
      fetch("https://formspree.io/f/" + encodeURIComponent(site.formspree), { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(); form.reset(); setStatus("Gracias. Recibimos su mensaje y le responderemos pronto.", "ok"); })
        .catch(function () { setStatus("No se pudo enviar. Escríbanos directamente a " + (site.email || "nuestro correo") + ".", "error"); })
        .then(function () { btn.disabled = false; });
    } else {
      var subject = "Consulta web" + (data.get("servicio") ? " — " + data.get("servicio") : "");
      var text = "Nombre: " + data.get("nombre") + "\nEmpresa: " + (data.get("empresa") || "-") + "\nCorreo: " + data.get("correo") + "\n\n" + data.get("mensaje");
      window.location.href = "mailto:" + (site.email || "") + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
      setStatus("Se abrió su programa de correo para enviar el mensaje.", "ok");
    }
  });
  form.addEventListener("input", function (e) { if (e.target.classList.contains("is-invalid") && e.target.value.trim()) e.target.classList.remove("is-invalid"); });

  // Contadores, revelado al hacer scroll y sección activa
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var count = function (el) {
    var target = +el.dataset.count;
    if (reduce) { el.textContent = target; return; }
    var t0 = null;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  document.querySelectorAll(".card, .steps li, .stat, .why__item, .sectors li").forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        var n = en.target.querySelector("[data-count]");
        if (n) count(n);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.id];
        if (!a || !en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.remove("is-active"); });
        a.classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
