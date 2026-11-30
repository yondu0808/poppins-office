/* 포핀스 비서실 — dashboard renderer
   데이터는 data/dashboard.json 하나만 고치면 화면이 그대로 갱신됩니다. */

(function () {
  "use strict";

  var state = {
    parts: [],
    active: "all",
    query: ""
  };

  var el = {
    tabs: document.getElementById("tabs"),
    chips: document.getElementById("chips"),
    partButtons: document.getElementById("partButtons"),
    miniStats: document.getElementById("miniStats"),
    pins: document.getElementById("pins"),
    parts: document.getElementById("parts"),
    search: document.getElementById("search"),
    searchClear: document.getElementById("searchClear"),
    resultLine: document.getElementById("resultLine"),
    empty: document.getElementById("empty")
  };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toneClass(tone) {
    return "tone-" + (tone || "plain");
  }

  function matches(item, query) {
    if (!query) return true;
    var haystack = [item.when, item.time, item.title, item.note, item.badge]
      .join(" ")
      .toLowerCase();
    return haystack.indexOf(query) !== -1;
  }

  /* ---------- render: chrome ---------- */

  function renderTabs() {
    var all = '<button class="tab" role="tab" type="button" data-id="all" aria-selected="true">전체</button>';
    var rest = state.parts
      .map(function (part) {
        return (
          '<button class="tab" role="tab" type="button" data-id="' + esc(part.id) +
          '" aria-selected="false">' + esc(part.label) + "</button>"
        );
      })
      .join("");
    el.tabs.innerHTML = all + rest;
  }

  function renderChips(data) {
    el.chips.innerHTML = (data.highlights || [])
      .map(function (chip) {
        var cls = "chip";
        if (chip.tone === "today") cls += " is-today";
        if (chip.tone === "plain") cls += " is-plain";
        return (
          '<li><button class="' + cls + '" type="button" data-id="' + esc(chip.part) + '">' +
          '<span class="dot" aria-hidden="true"></span>' + esc(chip.text) + "</button></li>"
        );
      })
      .join("");
  }

  function renderPartButtons() {
    el.partButtons.innerHTML = state.parts
      .map(function (part) {
        return (
          '<button class="part-btn" type="button" data-id="' + esc(part.id) + '">' +
          '<span class="pb-top"><span class="pb-dot" aria-hidden="true"></span>' +
          '<span class="pb-label">' + esc(part.label) + "</span></span>" +
          '<span class="pb-meta">' + esc(part.summary || part.source || "") + "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  function renderMiniStats() {
    el.miniStats.innerHTML = state.parts
      .map(function (part) {
        return (
          '<div class="stat"><b>' + part.items.length + "</b><span>" + esc(part.label) + "</span></div>"
        );
      })
      .join("");
  }

  function renderPins() {
    el.pins.innerHTML = state.parts
      .map(function (part) {
        var pin = part.pin || {};
        return (
          '<button class="pin" type="button" data-id="' + esc(part.id) + '"' +
          ' style="left:' + Number(pin.x || 50) + "%;top:" + Number(pin.y || 50) + '%"' +
          ' aria-label="' + esc((pin.room || part.label) + " — " + part.label + " 열기") + '">' +
          '<span class="pin-dot" aria-hidden="true">' + esc(pin.icon || "•") + "</span>" +
          '<span class="pin-label">' + esc(part.label) + "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  /* ---------- render: parts ---------- */

  function renderItem(item) {
    var bar = "";
    if (item.progress && item.progress.total) {
      var pct = Math.max(0, Math.min(100, Math.round((item.progress.done / item.progress.total) * 100)));
      bar =
        '<div class="bar" role="img" aria-label="' + pct + '% 진행">' +
        '<span style="width:' + pct + '%"></span></div>';
    }
    return (
      '<li class="item">' +
      '<div class="when">' + esc(item.when) +
      (item.time ? '<span class="time">' + esc(item.time) + "</span>" : "") +
      "</div>" +
      '<div class="item-body">' +
      '<p class="item-title">' + esc(item.title) + "</p>" +
      (item.note ? '<p class="item-note">' + esc(item.note) + "</p>" : "") +
      bar +
      "</div>" +
      (item.badge ? '<span class="badge ' + toneClass(item.tone) + '">' + esc(item.badge) + "</span>" : "") +
      "</li>"
    );
  }

  function renderParts() {
    el.parts.innerHTML = state.parts
      .map(function (part) {
        var pin = part.pin || {};
        return (
          '<section class="card part" id="part-' + esc(part.id) + '" data-id="' + esc(part.id) + '" aria-labelledby="h-' + esc(part.id) + '">' +
          '<div class="part-head">' +
          '<div>' +
          '<p class="eyebrow">' + esc(part.en || "") + "</p>" +
          '<div class="part-title"><span class="part-icon" aria-hidden="true">' + esc(pin.icon || "•") + "</span>" +
          '<h3 id="h-' + esc(part.id) + '">' + esc(part.label) + "</h3></div>" +
          '<p class="part-source">' + esc(part.source || "") + "</p>" +
          "</div>" +
          '<span class="count" data-count="' + esc(part.id) + '"><b>' + part.items.length + "</b> / " + part.items.length + "</span>" +
          "</div>" +
          '<ul class="items" data-items="' + esc(part.id) + '">' +
          part.items.map(renderItem).join("") +
          "</ul>" +
          "</section>"
        );
      })
      .join("");
  }

  /* ---------- filtering ---------- */

  function applyFilter() {
    var query = state.query;
    var total = 0;

    state.parts.forEach(function (part) {
      var section = document.getElementById("part-" + part.id);
      if (!section) return;

      var byTab = state.active === "all" || state.active === part.id;
      section.hidden = !byTab;

      var items = section.querySelectorAll(".item");
      var shown = 0;
      items.forEach(function (li, index) {
        var visible = matches(part.items[index], query);
        li.hidden = !visible;
        if (visible) shown += 1;
      });

      var count = section.querySelector('[data-count="' + part.id + '"]');
      if (count) {
        count.innerHTML = query
          ? "<b>" + shown + "</b> / " + part.items.length
          : "<b>" + part.items.length + "</b>";
        count.setAttribute("aria-label", part.label + " " + shown + "건");
      }

      if (byTab && shown === 0 && query) section.hidden = true;
      if (!section.hidden) total += shown;
    });

    el.empty.hidden = total !== 0;

    if (query) {
      el.resultLine.hidden = false;
      el.resultLine.innerHTML = "검색 결과 <strong>" + total + "</strong>건 · “" + esc(query) + "”";
    } else {
      el.resultLine.hidden = true;
    }

    el.searchClear.hidden = !query;
  }

  function syncActiveButtons() {
    var id = state.active;
    document.querySelectorAll(".tab").forEach(function (tab) {
      tab.setAttribute("aria-selected", String(tab.dataset.id === id));
    });
    document.querySelectorAll(".pin").forEach(function (pin) {
      pin.classList.toggle("is-active", pin.dataset.id === id);
    });
    document.querySelectorAll(".part").forEach(function (section) {
      section.classList.toggle("is-active", section.dataset.id === id);
    });
  }

  function scrollToPart(id) {
    var target = id === "all" ? document.getElementById("parts") : document.getElementById("part-" + id);
    if (!target) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function selectPart(id, opts) {
    if (!id) return;
    state.active = id;
    if (opts && opts.clearQuery) {
      state.query = "";
      el.search.value = "";
    }
    syncActiveButtons();
    applyFilter();
    if (opts && opts.scroll) scrollToPart(id);
  }

  /* ---------- events ---------- */

  function bind() {
    el.tabs.addEventListener("click", function (event) {
      var tab = event.target.closest(".tab");
      if (!tab) return;
      selectPart(tab.dataset.id, { scroll: true });
    });

    el.chips.addEventListener("click", function (event) {
      var chip = event.target.closest(".chip");
      if (!chip) return;
      selectPart(chip.dataset.id, { scroll: true, clearQuery: true });
    });

    el.partButtons.addEventListener("click", function (event) {
      var btn = event.target.closest(".part-btn");
      if (!btn) return;
      selectPart(btn.dataset.id, { scroll: true, clearQuery: true });
    });

    el.pins.addEventListener("click", function (event) {
      var pin = event.target.closest(".pin");
      if (!pin) return;
      selectPart(pin.dataset.id, { scroll: true, clearQuery: true });
    });

    var onSearch = function () {
      state.query = el.search.value.trim().toLowerCase();
      applyFilter();
    };
    el.search.addEventListener("input", onSearch);
    el.search.addEventListener("search", onSearch);

    el.searchClear.addEventListener("click", function () {
      el.search.value = "";
      state.query = "";
      applyFilter();
      el.search.focus();
    });

    document.addEventListener("keydown", function (event) {
      var tag = (event.target.tagName || "").toLowerCase();
      var typing = tag === "input" || tag === "textarea" || event.target.isContentEditable;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        el.search.focus();
      }
      if (event.key === "Escape" && typing) {
        el.search.value = "";
        state.query = "";
        applyFilter();
        el.search.blur();
      }
    });
  }

  /* ---------- boot ---------- */

  function fail(message) {
    el.parts.innerHTML =
      '<p class="empty" style="grid-column:1/-1">' + esc(message) + "</p>";
  }

  fetch("data/dashboard.json", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      state.parts = data.parts || [];
      renderTabs();
      renderChips(data);
      renderPartButtons();
      renderMiniStats();
      renderPins();
      renderParts();
      bind();
      syncActiveButtons();
      applyFilter();

      var snap = data.snapshot;
      if (snap) document.querySelector(".snapshot").textContent = "SNAPSHOT · " + snap;
    })
    .catch(function (error) {
      fail("대시보드 데이터를 불러오지 못했어요. (data/dashboard.json · " + error.message + ")");
      console.error(error);
    });
})();
