/* ==========================================================================
   Cascavel Capybaras — Wikipedia Vector 2022 Interactive Engine
   Zero-dependency static JavaScript for GitHub Pages
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.CAPYBARAS_DATA;
  if (!DATA) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     1. Appearance Preferences (Font Size, Width, Theme)
     ------------------------------------------------------------------------ */
  function initAppearance() {
    const html = document.documentElement;
    const savedSize = localStorage.getItem("wiki-font-size") || "standard";
    const savedWidth = localStorage.getItem("wiki-width") || "standard";
    const savedTheme = localStorage.getItem("wiki-theme") || "light";

    function applyTheme(mode) {
      if (mode === "auto") {
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        html.setAttribute("data-theme", prefersDark ? "dark" : "light");
      } else {
        html.setAttribute("data-theme", mode);
      }
    }

    html.setAttribute("data-font-size", savedSize);
    html.setAttribute("data-width", savedWidth);
    applyTheme(savedTheme);

    const setRadio = (name, val) => {
      const el = $(`input[name="${name}"][value="${val}"]`);
      if (el) el.checked = true;
    };
    setRadio("wiki-font-size", savedSize);
    setRadio("wiki-width", savedWidth);
    setRadio("wiki-theme", savedTheme);

    $$('input[name="wiki-font-size"]').forEach((r) =>
      r.addEventListener("change", () => {
        html.setAttribute("data-font-size", r.value);
        localStorage.setItem("wiki-font-size", r.value);
      })
    );
    $$('input[name="wiki-width"]').forEach((r) =>
      r.addEventListener("change", () => {
        html.setAttribute("data-width", r.value);
        localStorage.setItem("wiki-width", r.value);
      })
    );
    $$('input[name="wiki-theme"]').forEach((r) =>
      r.addEventListener("change", () => {
        applyTheme(r.value);
        localStorage.setItem("wiki-theme", r.value);
      })
    );

    const quickDarkBtn = $("#quick-theme-toggle");
    if (quickDarkBtn) {
      quickDarkBtn.addEventListener("click", () => {
        const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem("wiki-theme", next);
        setRadio("wiki-theme", next);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Populate Data Tables (Standings, Timeline, Game Log, Roster, Draft, etc.)
     ------------------------------------------------------------------------ */
  function renderStandings() {
    const tbody = $("#standings-tbody");
    if (!tbody) return;
    tbody.innerHTML = DATA.standings_2026
      .map((t) => {
        const classes = [];
        if (t.is_capy) classes.push("row-capybaras");
        if (t.rank === 4) classes.push("playoff-cutoff");
        const diffStr = (t.diff >= 0 ? "+" : "") + t.diff.toFixed(2);
        return `
          <tr class="${classes.join(" ")}">
            <td class="ctr" data-val="${t.rank}">${t.rank}</td>
            <td>${t.is_capy ? "<strong>" + esc(t.team) + "</strong>" : esc(t.team)} <span style="color:var(--text-subtle);font-size:0.78em;">(${esc(t.abbrev)})</span></td>
            <td>${esc(t.owner)}</td>
            <td class="ctr" data-val="${t.wins * 100 - t.losses}">${t.wins}–${t.losses}</td>
            <td class="num" data-val="${t.pf}">${t.pf.toFixed(2)}</td>
            <td class="num" data-val="${t.pa}">${t.pa.toFixed(2)}</td>
            <td class="num" data-val="${t.diff}">${diffStr}</td>
            <td class="ctr" data-val="${t.acq}">${t.acq} / ${t.drops}</td>
            <td class="ctr">${esc(t.streak)}</td>
            <td data-val="${t.rank}">${esc(t.playoff_result)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function renderLeagueTimeline() {
    const tbody = $("#timeline-tbody");
    if (!tbody) return;
    tbody.innerHTML = DATA.league_timeline
      .map(
        (s) => `
        <tr class="${s.year === 2026 ? "row-capybaras" : ""}">
          <td class="ctr"><strong>${s.year}</strong></td>
          <td class="ctr">${s.teams}</td>
          <td>${esc(s.champion)}</td>
          <td>${esc(s.runner_up)}</td>
          <td>${esc(s.capybaras)}</td>
          <td>${esc(s.notes)}</td>
        </tr>
      `
      )
      .join("");
  }

  function renderGameLog() {
    const tbody = $("#gamelog-tbody");
    if (!tbody) return;
    const rows = [];
    DATA.weekly_boxes.forEach((w) => {
      const marginStr = (w.margin >= 0 ? "+" : "") + w.margin.toFixed(2);
      const isHighlight = w.week === 5 || w.week === 12 || w.week === 1 || w.week === 14 || w.week === 16;
      const wkLabel = w.week <= 14 ? `W${w.week}` : `W${w.week}*`;
      const phaseNote = w.week === 15 ? `<div style="font-size:0.72rem;color:var(--text-muted);">Consol. Semi</div>` : w.week === 16 ? `<div style="font-size:0.72rem;color:var(--capy-green);font-weight:600;">5th-Place Game</div>` : "";
      rows.push(`
        <tr class="${isHighlight ? "row-capybaras" : ""}">
          <td class="ctr"><strong>${wkLabel}</strong>${phaseNote}</td>
          <td>${esc(w.opp_name)}</td>
          <td class="ctr"><span class="res-badge res-${w.result}">${w.result}</span></td>
          <td class="num"><strong>${w.score.toFixed(2)}</strong></td>
          <td class="num">${w.opp_score.toFixed(2)}</td>
          <td class="num">${marginStr}</td>
          <td class="num">${w.projected.toFixed(2)}</td>
          <td>${esc(w.mvp.name)} <span style="color:var(--text-muted);">(${w.mvp.points.toFixed(1)})</span></td>
          <td class="ctr"><button type="button" class="boxscore-btn" data-week="${w.week}" aria-expanded="false">[Box Score]</button></td>
        </tr>
        <tr class="boxscore-detail-row" id="boxscore-w${w.week}">
          <td colspan="9">
            <div class="boxscore-panel">
              <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">
                <strong>Week ${w.week} (${esc(w.phase || "Regular Season")}) — Cascavel Capybaras ${w.score.toFixed(2)} vs. ${esc(w.opp_name)} ${w.opp_score.toFixed(2)} (${w.result}, ${marginStr})</strong>
                <span style="font-size:0.78rem;color:var(--text-muted);">Starter Proj: ${w.projected.toFixed(2)} pts · Bench Total: ${w.bench_total.toFixed(2)} pts</span>
              </div>
              <div class="boxscore-grid">
                <div>
                  <div style="font-weight:700;font-size:0.78rem;margin-bottom:0.25rem;">Starting Lineup (9)</div>
                  <table class="boxscore-subtable">
                    <thead><tr><th>Slot</th><th>Player</th><th>NFL</th><th class="num">Actual</th><th class="num">Proj</th></tr></thead>
                    <tbody>
                      ${w.starters
                        .map(
                          (p) => `
                          <tr>
                            <td><span class="pos-tag">${esc(p.slot === "RB/WR/TE" ? "FLEX" : p.slot)}</span></td>
                            <td>${esc(p.name)}</td>
                            <td>${esc(p.proTeam)}</td>
                            <td class="num"><strong>${p.points.toFixed(2)}</strong></td>
                            <td class="num" style="color:var(--text-muted);">${p.projected.toFixed(2)}</td>
                          </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
                <div>
                  <div style="font-weight:700;font-size:0.78rem;margin-bottom:0.25rem;">Bench &amp; IR</div>
                  <table class="boxscore-subtable">
                    <thead><tr><th>Slot</th><th>Player</th><th>NFL</th><th class="num">Actual</th><th class="num">Proj</th></tr></thead>
                    <tbody>
                      ${w.bench
                        .map(
                          (p) => `
                          <tr>
                            <td><span class="pos-tag">${esc(p.slot)}</span></td>
                            <td>${esc(p.name)}</td>
                            <td>${esc(p.proTeam)}</td>
                            <td class="num">${p.points.toFixed(2)}</td>
                            <td class="num" style="color:var(--text-muted);">${p.projected.toFixed(2)}</td>
                          </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </td>
        </tr>
      `);
    });

    DATA.upcoming.forEach((u) => {
      rows.push(`
        <tr>
          <td class="ctr"><strong>W${u.week}</strong></td>
          <td>${esc(u.opp_name)} <span style="color:var(--text-muted);font-size:0.78em;">(${esc(u.opp_record)})</span></td>
          <td class="ctr"><span class="res-badge res-U">TBD</span></td>
          <td class="num">—</td>
          <td class="num">—</td>
          <td class="num">—</td>
          <td class="num">—</td>
          <td colspan="2" style="color:var(--text-muted);font-style:italic;">${esc(u.stakes)}</td>
        </tr>
      `);
    });

    tbody.innerHTML = rows.join("");

    $$(".boxscore-btn", tbody).forEach((btn) => {
      btn.addEventListener("click", () => {
        const wk = btn.getAttribute("data-week");
        const detail = $(`#boxscore-w${wk}`);
        if (!detail) return;
        const isOpen = detail.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
        btn.textContent = isOpen ? "[Hide]" : "[Box Score]";
      });
    });
  }

  function renderCurrentRoster() {
    const tbody = $("#roster-tbody");
    if (!tbody) return;
    tbody.innerHTML = DATA.current_roster
      .map(
        (p) => `
        <tr class="${p.slot === "BE" || p.slot === "IR" ? "" : "row-capybaras"}">
          <td class="ctr"><span class="pos-tag">${esc(p.slot)}</span></td>
          <td><strong>${esc(p.player)}</strong></td>
          <td class="ctr">${esc(p.pos)}</td>
          <td class="ctr">${esc(p.nfl)}</td>
          <td class="ctr">${esc(p.status)}</td>
          <td class="num" data-val="${p.starts}">${p.starts}</td>
          <td class="num" data-val="${p.started_pts}">${p.starts > 0 ? p.started_pts.toFixed(2) : "—"}</td>
          <td class="num" data-val="${p.avg}">${p.starts > 0 ? p.avg.toFixed(2) : "—"}</td>
          <td>${esc(p.acquired)}</td>
          <td style="color:var(--text-muted);font-size:0.79rem;">${esc(p.usage)}</td>
        </tr>
      `
      )
      .join("");
  }

  function renderDraftClass() {
    const tbody = $("#draft-tbody");
    if (!tbody) return;
    tbody.innerHTML = DATA.draft_class_2026
      .map(
        (d) => `
        <tr class="${d.overall === 1 ? "row-capybaras" : ""}">
          <td class="ctr" data-val="${d.rd}">Rd ${d.rd}</td>
          <td class="ctr" data-val="${d.pk}">${d.rd}.${String(d.pk).padStart(2, "0")}</td>
          <td class="ctr" data-val="${d.overall}">#${d.overall}</td>
          <td><strong>${esc(d.player)}</strong></td>
          <td class="ctr"><span class="pos-tag">${esc(d.pos)}</span></td>
          <td class="ctr">${esc(d.nfl)}</td>
          <td>${esc(d.status)}</td>
          <td style="color:var(--text-muted);">${esc(d.note)}</td>
        </tr>
      `
      )
      .join("");
  }

  function renderTopPerformances() {
    const tbody = $("#records-tbody");
    if (!tbody) return;
    tbody.innerHTML = DATA.top_performances
      .map(
        (p, idx) => `
        <tr class="${idx === 0 ? "row-capybaras" : ""}">
          <td class="ctr" data-val="${idx + 1}">${idx + 1}</td>
          <td><strong>${esc(p.name)}</strong></td>
          <td class="ctr"><span class="pos-tag">${esc(p.position)}</span></td>
          <td class="ctr">${esc(p.proTeam)}</td>
          <td class="ctr" data-val="${p.week}">Week ${p.week}</td>
          <td>vs. ${esc(p.opponent)}</td>
          <td class="num" data-val="${p.points}"><strong>${p.points.toFixed(2)}</strong></td>
          <td class="num" data-val="${p.projected}">${p.projected.toFixed(2)}</td>
          <td class="num" data-val="${p.points - p.projected}">+${(p.points - p.projected).toFixed(2)}</td>
        </tr>
      `
      )
      .join("");
  }

  function renderPlayerLeaders() {
    const tbody = $("#leaders-tbody");
    if (!tbody) return;
    tbody.innerHTML = DATA.player_leaders
      .map((p, idx) => {
        const diffStr = (p.proj_diff >= 0 ? "+" : "") + p.proj_diff.toFixed(2);
        return `
          <tr class="${idx === 0 ? "row-capybaras" : ""}">
            <td class="ctr" data-val="${idx + 1}">${idx + 1}</td>
            <td><strong>${esc(p.name)}</strong></td>
            <td class="ctr"><span class="pos-tag">${esc(p.pos)}</span></td>
            <td class="ctr">${esc(p.nfl)}</td>
            <td class="num" data-val="${p.starts}">${p.starts}</td>
            <td class="num" data-val="${p.pts}"><strong>${p.pts.toFixed(2)}</strong></td>
            <td class="num" data-val="${p.avg}">${p.avg.toFixed(2)}</td>
            <td class="num" data-val="${p.proj_diff}">${diffStr}</td>
            <td class="num" data-val="${p.high}">${p.high.toFixed(2)} <span style="color:var(--text-muted);font-size:0.78em;">(W${p.high_wk})</span></td>
          </tr>
        `;
      })
      .join("");
  }

  function renderH2H() {
    const tbody = $("#h2h-tbody");
    if (!tbody) return;
    tbody.innerHTML = DATA.h2h
      .map((r) => {
        const pct = r.wins / (r.wins + r.losses);
        const diff = r.pf - r.pa;
        const diffStr = (diff >= 0 ? "+" : "") + diff.toFixed(2);
        return `
          <tr>
            <td><strong>${esc(r.opponent)}</strong></td>
            <td class="ctr" data-val="${r.wins * 10 - r.losses}">${r.wins}–${r.losses}</td>
            <td class="num" data-val="${pct}">${(pct * 100).toFixed(1)}%</td>
            <td class="num" data-val="${r.pf}">${r.pf.toFixed(2)}</td>
            <td class="num" data-val="${r.pa}">${r.pa.toFixed(2)}</td>
            <td class="num" data-val="${diff}">${diffStr}</td>
            <td style="font-size:0.79rem;color:var(--text-muted);">${esc(r.games.join("; "))}</td>
          </tr>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     3. Editorial SVG Weekly Scoring Progression Chart & Positional Bar
     ------------------------------------------------------------------------ */
  function renderScoringChart() {
    const container = $("#scoring-chart");
    const tooltip = $("#chart-tooltip");
    if (!container) return;

    const weeks = DATA.weekly_boxes;
    const lgAvg = DATA.meta.league_avg_ppg;
    const W = 760;
    const H = 290;
    const pad = { top: 24, right: 24, bottom: 38, left: 46 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const minY = 70;
    const maxY = 195;
    const xAt = (i) => pad.left + (i / (weeks.length - 1)) * plotW;
    const yAt = (v) => pad.top + ((maxY - v) / (maxY - minY)) * plotH;

    const gridYs = [80, 100, 120, 140, 160, 180];
    const gridLines = gridYs
      .map(
        (v) => `
        <line x1="${pad.left}" y1="${yAt(v)}" x2="${W - pad.right}" y2="${yAt(v)}" stroke="var(--border-hairline)" stroke-width="1" />
        <text x="${pad.left - 8}" y="${yAt(v) + 4}" text-anchor="end" font-size="11" fill="var(--text-muted)">${v}</text>`
      )
      .join("");

    const capyPoints = weeks.map((w, i) => `${xAt(i).toFixed(1)},${yAt(w.score).toFixed(1)}`).join(" ");
    const oppPoints = weeks.map((w, i) => `${xAt(i).toFixed(1)},${yAt(w.opp_score).toFixed(1)}`).join(" ");

    const areaPath =
      `M ${xAt(0).toFixed(1)},${yAt(weeks[0].score).toFixed(1)} ` +
      weeks.map((w, i) => `L ${xAt(i).toFixed(1)},${yAt(w.score).toFixed(1)}`).join(" ") +
      ` L ${xAt(weeks.length - 1).toFixed(1)},${yAt(minY).toFixed(1)} L ${xAt(0).toFixed(1)},${yAt(minY).toFixed(1)} Z`;

    const avgY = yAt(lgAvg);

    const xLabels = weeks
      .map(
        (w, i) => `
        <text x="${xAt(i)}" y="${H - 12}" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">${w.week <= 14 ? "W" + w.week : "W" + w.week + "*"}</text>`
      )
      .join("");

    const consolDividerX = weeks.length > 14 ? (xAt(13) + xAt(14)) / 2 : null;
    const consolDivider = consolDividerX
      ? `<line x1="${consolDividerX.toFixed(1)}" y1="${pad.top}" x2="${consolDividerX.toFixed(1)}" y2="${H - pad.bottom}" stroke="var(--border-subtle)" stroke-width="1.2" stroke-dasharray="3 3" />
         <text x="${(consolDividerX + 4).toFixed(1)}" y="${pad.top + 10}" text-anchor="start" font-size="9.5" fill="var(--text-muted)">Consol.</text>`
      : "";

    const dots = weeks
      .map((w, i) => {
        const cx = xAt(i);
        const cy = yAt(w.score);
        const oppCy = yAt(w.opp_score);
        const fill = w.result === "W" ? "#1b4d3e" : "#b32424";
        return `
          <circle cx="${cx}" cy="${oppCy}" r="3.5" fill="var(--text-subtle)" opacity="0.65" />
          <circle class="chart-dot" data-idx="${i}" cx="${cx}" cy="${cy}" r="5.2" fill="${fill}" stroke="#ffffff" stroke-width="1.8" style="cursor:pointer;" />
          ${
            w.week === 5
              ? `<text x="${cx}" y="${cy - 11}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--capy-green)">178.9 (Record)</text>`
              : w.week === 12
              ? `<text x="${cx}" y="${cy - 11}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--capy-green)">Gibbs 45.7</text>`
              : w.week === 13
              ? `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#b32424">Daniels 0.4</text>`
              : ""
          }
        `;
      })
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="auto" role="img" aria-label="Cascavel Capybaras 2026 weekly scoring chart">
        ${gridLines}
        ${consolDivider}
        <path d="${areaPath}" fill="#1b4d3e" opacity="0.08" />
        <line x1="${pad.left}" y1="${avgY}" x2="${W - pad.right}" y2="${avgY}" stroke="#d4a017" stroke-width="1.5" stroke-dasharray="5 4" />
        <text x="${W - pad.right}" y="${avgY - 5}" text-anchor="end" font-size="10" fill="#a87c0f" font-weight="600">League Avg (${lgAvg.toFixed(1)})</text>
        <polyline fill="none" stroke="var(--text-subtle)" stroke-width="1.7" stroke-dasharray="3 3" points="${oppPoints}" opacity="0.7" />
        <polyline fill="none" stroke="#1b4d3e" stroke-width="2.6" points="${capyPoints}" />
        ${xLabels}
        ${dots}
      </svg>
    `;

    $$(".chart-dot", container).forEach((dot) => {
      dot.addEventListener("mouseenter", (e) => {
        const w = weeks[Number(dot.getAttribute("data-idx"))];
        if (!tooltip || !w) return;
        const marginStr = (w.margin >= 0 ? "+" : "") + w.margin.toFixed(2);
        tooltip.innerHTML = `
          <strong>Week ${w.week} (${w.result === "W" ? "Win" : "Loss"})</strong><br>
          Cascavel: <strong>${w.score.toFixed(2)}</strong> vs. ${esc(w.opp_name)} (${w.opp_score.toFixed(2)})<br>
          Margin: ${marginStr} · MVP: ${esc(w.mvp.name)} (${w.mvp.points.toFixed(1)})
        `;
        tooltip.style.display = "block";
        positionTooltip(e, tooltip);
      });
      dot.addEventListener("mousemove", (e) => positionTooltip(e, tooltip));
      dot.addEventListener("mouseleave", () => {
        if (tooltip) tooltip.style.display = "none";
      });
    });
  }

  function positionTooltip(e, el) {
    if (!el) return;
    const x = Math.min(window.innerWidth - 260, e.clientX + 14);
    const y = Math.max(12, e.clientY - 12);
    el.style.left = x + "px";
    el.style.top = y + "px";
  }

  function renderPosBreakdown() {
    const wrap = $("#pos-breakdown");
    if (!wrap) return;
    const pb = DATA.pos_breakdown;
    const total = Object.values(pb).reduce((a, b) => a + b, 0);
    const order = [
      { key: "RB", label: "RB (2 slots)", color: "#1b4d3e" },
      { key: "WR", label: "WR (2 slots)", color: "#2d6a4f" },
      { key: "QB", label: "QB", color: "#3366cc" },
      { key: "TE", label: "TE", color: "#d4a017" },
      { key: "RB/WR/TE", label: "FLEX", color: "#52796f" },
      { key: "K", label: "K", color: "#6c757d" },
      { key: "D/ST", label: "D/ST", color: "#495057" },
    ];

    const segs = order
      .map((item) => {
        const pts = pb[item.key] || 0;
        const pct = (pts / total) * 100;
        return `<div class="pos-bar-seg" style="width:${pct.toFixed(2)}%;background:${item.color};" title="${item.label}: ${pts.toFixed(2)} pts (${pct.toFixed(1)}%)">${pct >= 8 ? item.key.replace("RB/WR/TE", "FLEX") + " " + pct.toFixed(0) + "%" : ""}</div>`;
      })
      .join("");

    const legend = order
      .map((item) => {
        const pts = pb[item.key] || 0;
        const pct = (pts / total) * 100;
        return `<span><span class="legend-dot" style="background:${item.color};"></span><strong>${item.label}:</strong> ${pts.toFixed(1)} pts (${pct.toFixed(1)}%)</span>`;
      })
      .join("");

    wrap.innerHTML = `
      <div style="font-weight:700;font-size:0.86rem;">2026 Starting Lineup Scoring Share by Roster Slot (Total: ${total.toFixed(2)} pts)</div>
      <div class="pos-bar-track">${segs}</div>
      <div class="pos-bar-legend">${legend}</div>
    `;
  }

  /* ------------------------------------------------------------------------
     4. Sortable Wikitables (Click Header to Sort)
     ------------------------------------------------------------------------ */
  function initSortableTables() {
    $$("table.wikitable.sortable").forEach((table) => {
      const headers = $$("thead th[data-sort]", table);
      headers.forEach((th) => {
        th.addEventListener("click", () => {
          const colIdx = Array.from(th.parentNode.children).indexOf(th);
          const type = th.getAttribute("data-sort");
          const currentDir = th.classList.contains("sort-asc") ? "asc" : th.classList.contains("sort-desc") ? "desc" : null;
          const nextDir = currentDir === "desc" ? "asc" : "desc";

          headers.forEach((h) => h.classList.remove("sort-asc", "sort-desc"));
          th.classList.add(nextDir === "asc" ? "sort-asc" : "sort-desc");

          const tbody = $("tbody", table);
          const rows = $$("tr", tbody);
          rows.sort((a, b) => {
            const cellA = a.children[colIdx];
            const cellB = b.children[colIdx];
            const rawA = cellA?.getAttribute("data-val") ?? cellA?.textContent.trim() ?? "";
            const rawB = cellB?.getAttribute("data-val") ?? cellB?.textContent.trim() ?? "";
            if (type === "num") {
              const na = parseFloat(String(rawA).replace(/[^0-9.-]/g, "")) || 0;
              const nb = parseFloat(String(rawB).replace(/[^0-9.-]/g, "")) || 0;
              return nextDir === "asc" ? na - nb : nb - na;
            }
            return nextDir === "asc" ? String(rawA).localeCompare(String(rawB)) : String(rawB).localeCompare(String(rawA));
          });
          rows.forEach((r) => tbody.appendChild(r));
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Wikimedia Media Viewer Lightbox
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const overlay = $("#mmv-overlay");
    if (!overlay) return;

    const galleryItems = $$("[data-lightbox-src]").map((el) => ({
      src: el.getAttribute("data-lightbox-src"),
      title: el.getAttribute("data-lightbox-title") || "",
      desc: el.getAttribute("data-lightbox-desc") || "",
      meta: el.getAttribute("data-lightbox-meta") || "Wikimedia Commons · Cascavel Capybaras Archive",
    }));

    // Deduplicate by src while preserving order
    const uniqueSlides = [];
    const seen = new Set();
    galleryItems.forEach((item) => {
      if (!seen.has(item.src)) {
        seen.add(item.src);
        uniqueSlides.push(item);
      }
    });

    let currentIdx = 0;
    const imgEl = $("#mmv-img");
    const titleEl = $("#mmv-title");
    const descEl = $("#mmv-desc");
    const metaEl = $("#mmv-meta");
    const counterEl = $("#mmv-counter");

    function showSlide(idx) {
      if (!uniqueSlides.length) return;
      currentIdx = (idx + uniqueSlides.length) % uniqueSlides.length;
      const item = uniqueSlides[currentIdx];
      imgEl.src = item.src;
      imgEl.alt = item.title;
      titleEl.textContent = item.title;
      descEl.textContent = item.desc;
      metaEl.textContent = item.meta;
      counterEl.textContent = `Media Viewer · ${currentIdx + 1} / ${uniqueSlides.length}`;
      overlay.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function close() {
      overlay.classList.remove("open");
      document.body.style.overflow = "";
    }

    $$("[data-lightbox-src]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const src = el.getAttribute("data-lightbox-src");
        const idx = uniqueSlides.findIndex((s) => s.src === src);
        showSlide(idx >= 0 ? idx : 0);
      });
    });

    $("#mmv-close")?.addEventListener("click", close);
    $("#mmv-prev")?.addEventListener("click", () => showSlide(currentIdx - 1));
    $("#mmv-next")?.addEventListener("click", () => showSlide(currentIdx + 1));
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.classList.contains("mmv-stage")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (!overlay.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") showSlide(currentIdx - 1);
      if (e.key === "ArrowRight") showSlide(currentIdx + 1);
    });
  }

  /* ------------------------------------------------------------------------
     6. Wikipedia Reference Hover Previews
     ------------------------------------------------------------------------ */
  function initReferencePreviews() {
    const popover = $("#ref-popover");
    if (!popover) return;

    $$("sup.reference a").forEach((link) => {
      const targetId = (link.getAttribute("href") || "").replace(/^#/, "");
      const refEl = targetId ? document.getElementById(targetId) : null;
      if (!refEl) return;

      link.addEventListener("mouseenter", (e) => {
        const cleanText = refEl.textContent.replace(/^\^\s*/, "").trim();
        popover.innerHTML = `<div class="ref-popover-label">Reference ${esc(link.textContent)}</div><div>${esc(cleanText)}</div>`;
        popover.style.display = "block";
        positionTooltip(e, popover);
      });
      link.addEventListener("mousemove", (e) => positionTooltip(e, popover));
      link.addEventListener("mouseleave", () => {
        popover.style.display = "none";
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Live Article Search (Sections, Players, Opponents, Weeks)
     ------------------------------------------------------------------------ */
  function initSearch() {
    const input = $("#wiki-search-input");
    const box = $("#wiki-search-results");
    const form = $("#wiki-search-form");
    if (!input || !box) return;

    const index = [];
    $$(".mw-content h2[id], .mw-content h3[id]").forEach((h) => {
      const text = h.textContent.replace(/\[edit\]/g, "").trim();
      index.push({ title: text, meta: "Article section", href: "#" + h.id });
    });
    DATA.current_roster.forEach((p) => {
      index.push({
        title: `${p.player} (${p.pos} – ${p.nfl})`,
        meta: `Final roster · ${p.starts > 0 ? p.avg.toFixed(1) + " started PPG (" + p.starts + " starts)" : "0 starts"} · ${p.acquired}`,
        href: "#Active_roster",
      });
    });
    DATA.weekly_boxes.forEach((w) => {
      index.push({
        title: `Week ${w.week} vs. ${w.opp_name} (${w.result} ${w.score.toFixed(2)}–${w.opp_score.toFixed(2)})`,
        meta: `2026 Game Log · MVP: ${w.mvp.name} (${w.mvp.points.toFixed(1)})`,
        href: "#Game_log_2026",
        expandWeek: w.week,
      });
    });
    DATA.standings_2026.forEach((t) => {
      index.push({
        title: `${t.team} (${t.wins}–${t.losses})`,
        meta: `Cousins & Peeps rival · Owner: ${t.owner}`,
        href: "#Standings_2026",
      });
    });

    function renderMatches(q) {
      const term = q.trim().toLowerCase();
      if (!term) {
        box.classList.remove("open");
        box.innerHTML = "";
        return;
      }
      const hits = index
        .filter((it) => it.title.toLowerCase().includes(term) || it.meta.toLowerCase().includes(term))
        .slice(0, 8);

      if (!hits.length) {
        box.innerHTML = `<div class="mw-search-item"><span class="mw-search-item-meta">No matching sections, players, or games found for "${esc(q)}".</span></div>`;
      } else {
        box.innerHTML = hits
          .map(
            (h, i) => `
            <a class="mw-search-item" href="${h.href}" data-hit="${i}">
              <span class="mw-search-item-title">${esc(h.title)}</span>
              <span class="mw-search-item-meta">${esc(h.meta)}</span>
            </a>`
          )
          .join("");
        $$(".mw-search-item", box).forEach((el, idx) => {
          el.addEventListener("click", () => {
            switchTab("article");
            box.classList.remove("open");
            const hit = hits[idx];
            if (hit && hit.expandWeek) {
              const detail = $(`#boxscore-w${hit.expandWeek}`);
              if (detail && !detail.classList.contains("open")) {
                detail.classList.add("open");
                const btn = $(`.boxscore-btn[data-week="${hit.expandWeek}"]`);
                if (btn) btn.textContent = "[Hide]";
              }
            }
          });
        });
      }
      box.classList.add("open");
    }

    input.addEventListener("input", () => renderMatches(input.value));
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const first = $(".mw-search-item[href]", box);
      if (first) first.click();
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".mw-search-wrap")) box.classList.remove("open");
    });
  }

  /* ------------------------------------------------------------------------
     8. Tabs (Article / Talk / View History), Navbox Toggle & TOC Scroll-Spy
     ------------------------------------------------------------------------ */
  function switchTab(tabName) {
    const mainView = $("#wiki-article-view");
    const talkView = $("#wiki-talk-view");
    const histView = $("#wiki-history-view");

    $$(".mw-tab[data-tab]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === tabName));
    mainView?.classList.toggle("hidden", tabName !== "article");
    talkView?.classList.toggle("active", tabName === "talk");
    histView?.classList.toggle("active", tabName === "history");
  }

  function initTabsAndNav() {
    $$(".mw-tab[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
    });

    const navbox = $("#league-navbox");
    const navToggle = $("#navbox-toggle");
    navToggle?.addEventListener("click", () => {
      const collapsed = navbox.classList.toggle("collapsed");
      navToggle.textContent = collapsed ? "[show]" : "[hide]";
    });

    // Mobile TOC drawer
    const menuBtn = $("#mw-menu-btn");
    const tocSidebar = $("#mw-toc-sidebar");
    menuBtn?.addEventListener("click", () => {
      tocSidebar?.classList.toggle("open");
    });
    $$(".mw-toc-link").forEach((a) =>
      a.addEventListener("click", () => {
        switchTab("article");
        tocSidebar?.classList.remove("open");
      })
    );

    // Scroll spy
    const headings = $$(".mw-content h2[id], .mw-content h3[id]");
    const tocLinks = $$(".mw-toc-link");
    if ("IntersectionObserver" in window && headings.length) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              tocLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + id));
            }
          });
        },
        { rootMargin: "-70px 0px -70% 0px", threshold: 0 }
      );
      headings.forEach((h) => obs.observe(h));
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap Everything
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initAppearance();
    renderStandings();
    renderLeagueTimeline();
    renderGameLog();
    renderCurrentRoster();
    renderDraftClass();
    renderTopPerformances();
    renderPlayerLeaders();
    renderH2H();
    renderScoringChart();
    renderPosBreakdown();
    initSortableTables();
    initLightbox();
    initReferencePreviews();
    initSearch();
    initTabsAndNav();
  });
})();
