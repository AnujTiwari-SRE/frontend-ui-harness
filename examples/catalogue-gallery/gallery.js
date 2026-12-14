/* Catalogue gallery — reads ../../core/components-library/catalogue.json.
   Picker stacks map to catalogue frameworks keys:
   HTML/CSS/JS=vanilla, React+Tailwind=react, Next.js=next, Vue=vue, Astro=astro, Svelte=svelte.
   (Picker default when unspecified is React.) */
(function () {
  "use strict";
  var STACKS = [
    ["vanilla", "HTML/CSS/JS"],
    ["react", "React+Tailwind"],
    ["next", "Next.js"],
    ["vue", "Vue"],
    ["astro", "Astro"],
    ["svelte", "Svelte"]
  ];
  var PAGE = 60;
  var state = { all: [], filtered: [], shown: PAGE };
  var els = {};
  ["counts", "filters", "search", "family", "source", "stack", "route", "clear", "fallback", "fallback-detail", "results", "empty", "more"].forEach(function (id) {
    els[id] = document.getElementById(id);
  });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function stacksOf(c) {
    var f = c.frameworks || {};
    return STACKS.filter(function (s) { return f[s[0]]; });
  }
  function fillSelect(select, values) {
    values.slice().sort().forEach(function (v) {
      var o = document.createElement("option");
      o.value = v; o.textContent = v;
      select.appendChild(o);
    });
  }
  function unique(key) {
    var seen = {};
    state.all.forEach(function (c) { if (c[key]) seen[c[key]] = true; });
    return Object.keys(seen);
  }

  function card(c) {
    var stacks = stacksOf(c);
    var badges = stacks.map(function (s) { return '<li class="is-stack">' + esc(s[1]) + "</li>"; }).join("")
      + "<li>" + esc(c.family) + "</li><li>" + esc(c.source) + "</li><li>" + esc(c.route) + "</li>";
    var preview;
    if (/\.html$/.test(c.path || "")) {
      preview = '<iframe class="gallery-preview" loading="lazy" sandbox="allow-scripts" title="Live preview of ' + esc(c.id) + '" src="../../' + esc(c.path) + '"></iframe>'
        + '<p class="gallery-note">Live preview of the vanilla HTML/CSS/JS twin.</p>';
    } else {
      preview = '<p class="gallery-note">Metadata card — preview this entry in the starter gallery route of a scaffolded project (it needs its framework toolchain to render).'
        + (c.frameworks && c.frameworks.vanilla ? " A vanilla HTML/CSS/JS twin exists for this family — filter stack = HTML/CSS/JS to preview it live." : "")
        + "</p>";
    }
    return '<li class="gallery-card">'
      + "<h2>" + esc(c.id) + "</h2>"
      + '<ul class="gallery-badges" aria-label="Stacks, family, source and licence route">' + badges + "</ul>"
      + preview
      + '<dl class="gallery-meta">'
      + "<div><dt>Path</dt><dd><code>" + esc(c.path) + "</code></dd></div>"
      + "<div><dt>Licence</dt><dd>" + esc(c.licence) + "</dd></div>"
      + "<div><dt>Attribution</dt><dd>" + esc(c.attribution) + "</dd></div>"
      + (c.variants && c.variants.length ? "<div><dt>Variants</dt><dd>" + esc(c.variants.join(", ")) + "</dd></div>" : "")
      + (c.states && c.states.length ? "<div><dt>States</dt><dd>" + esc(c.states.join(", ")) + "</dd></div>" : "")
      + "</dl>"
      + '<div class="gallery-card-actions"><button type="button" class="gallery-copy" data-copy-id="' + esc(c.id) + '">Copy component_plan id</button></div>'
      + "</li>";
  }

  function render() {
    var slice = state.filtered.slice(0, state.shown);
    els.results.innerHTML = slice.map(card).join("");
    els.empty.hidden = state.filtered.length !== 0;
    els.more.hidden = state.shown >= state.filtered.length;
    var byStack = STACKS.map(function (s) {
      var n = state.all.filter(function (c) { return c.frameworks && c.frameworks[s[0]]; }).length;
      return s[1] + " " + n;
    }).join(" · ");
    els.counts.textContent = "Showing " + slice.length + " of " + state.filtered.length + " matching · " + state.all.length + " components in the catalogue · " + byStack;
  }

  function apply() {
    var q = els.search.value.trim().toLowerCase();
    var family = els.family.value, source = els.source.value, stack = els.stack.value, route = els.route.value;
    state.filtered = state.all.filter(function (c) {
      if (family && c.family !== family) return false;
      if (source && c.source !== source) return false;
      if (route && c.route !== route) return false;
      if (stack && !(c.frameworks && c.frameworks[stack])) return false;
      if (q && (c.id + " " + c.family + " " + c.source + " " + c.path).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    state.shown = PAGE;
    render();
  }

  els.filters.addEventListener("submit", function (e) { e.preventDefault(); });
  ["search", "family", "source", "stack", "route"].forEach(function (id) {
    els[id].addEventListener("input", apply);
    els[id].addEventListener("change", apply);
  });
  els.clear.addEventListener("click", function () {
    els.search.value = ""; els.family.value = ""; els.source.value = ""; els.stack.value = ""; els.route.value = "";
    apply(); els.search.focus();
  });
  els.more.addEventListener("click", function () { state.shown += PAGE; render(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); els.search.focus();
    }
  });
  els.results.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy-id]");
    if (!btn) return;
    var id = btn.getAttribute("data-copy-id");
    function done() { btn.textContent = "Copied: " + id; setTimeout(function () { btn.textContent = "Copy component_plan id"; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(id).then(done, done);
    } else { done(); }
  });

  fetch("../../core/components-library/catalogue.json")
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) {
      state.all = data.components || [];
      fillSelect(els.family, unique("family"));
      fillSelect(els.source, unique("source"));
      fillSelect(els.route, unique("route"));
      apply();
    })
    .catch(function (err) {
      els.counts.textContent = "Catalogue not loaded.";
      els["fallback-detail"].textContent = "Fetch failed: " + err.message + (location.protocol === "file:" ? " (this page was opened via file://)" : "");
      els.fallback.hidden = false;
    });
})();
