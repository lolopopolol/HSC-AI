(() => {
  "use strict";

  const state = {
    data: null,
    selectedRegion: "ALL",
    selectedComplexId: null,
    selectedBand: null,
    showTrendLines: true,
    excludeDirect: false,
  };

  const els = {
    metaSummary: document.getElementById("meta-summary"),
    apiStatusPill: document.getElementById("api-status-pill"),
    updatedAt: document.getElementById("updated-at"),
    partialBanner: document.getElementById("partial-failure-banner"),
    regionTabs: document.getElementById("region-tabs"),
    complexGroups: document.getElementById("complex-groups"),
    selectedName: document.getElementById("selected-name"),
    selectedRegion: document.getElementById("selected-region"),
    selectedUmd: document.getElementById("selected-umd"),
    selectedNote: document.getElementById("selected-note"),
    bandTabs: document.getElementById("band-tabs"),
    excludeDirectToggle: document.getElementById("exclude-direct-toggle"),
    trendToggle: document.getElementById("trend-toggle"),
    kpiGrid: document.getElementById("kpi-grid"),
    chartContainer: document.getElementById("chart-container"),
    tooltip: document.getElementById("chart-tooltip"),
    tableCount: document.getElementById("table-count"),
    tradeTbody: document.getElementById("trade-tbody"),
    metaNotes: document.getElementById("meta-notes"),
    fetchStatusSummary: document.getElementById("fetch-status-summary"),
    statusTbody: document.getElementById("status-tbody"),
    footerLinks: document.getElementById("footer-links"),
  };

  function formatEok(manwon) {
    if (manwon == null || Number.isNaN(manwon)) return "-";
    const eok = manwon / 10000;
    return `${eok.toFixed(2)}억`;
  }

  function formatManwon(manwon) {
    if (manwon == null || Number.isNaN(manwon)) return "-";
    return `${Number(manwon).toLocaleString("ko-KR")}만원`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getAllComplexes() {
    const list = [];
    for (const group of state.data.groups) {
      for (const complex of group.complexes) {
        list.push({ group, complex });
      }
    }
    return list;
  }

  function getSelectedContext() {
    const all = getAllComplexes();
    const match = all.find((x) => x.complex.id === state.selectedComplexId) || all[0];
    if (!match) return null;
    state.selectedComplexId = match.complex.id;
    let bandObj = match.complex.bands.find((b) => b.band === state.selectedBand);
    if (!bandObj) {
      bandObj =
        match.complex.bands.find((b) => b.stats.validCount > 0) || match.complex.bands[0];
      state.selectedBand = bandObj ? bandObj.band : null;
    }
    return { group: match.group, complex: match.complex, band: bandObj };
  }

  function renderHeaderAndFooter() {
    const { meta } = state.data;
    els.metaSummary.textContent =
      `조회 기간 ${meta.startDate} ~ ${meta.endDate} · 유효 실거래 ${meta.totalValidCount.toLocaleString("ko-KR")}건` +
      ` (${state.data.groups.length}개 지역, ${getAllComplexes().length}개 단지)`;
    els.updatedAt.textContent = `기준일시 ${meta.queriedAt}`;

    const totalCalls = meta.fetchStatuses.length;
    const okCalls = meta.fetchStatuses.filter((s) => s.status === "성공").length;
    const failed = meta.fetchStatuses.filter((s) => s.status !== "성공");

    if (meta.hasPartialFailure) {
      els.apiStatusPill.textContent = `일부 미조회 (${okCalls}/${totalCalls})`;
      els.apiStatusPill.className = "status-pill warn";
      const listText = failed
        .map((s) => `${s.lawdCd}/${s.dealYmd}(${s.status})`)
        .join(", ");
      els.partialBanner.textContent =
        `주의: 일부 API 월별 조회가 실패해 미조회 상태입니다 — ${listText}. 해당 기간 거래가 누락되었을 수 있습니다.`;
      els.partialBanner.classList.remove("hidden");
    } else {
      els.apiStatusPill.textContent = `API 조회 정상 (${okCalls}/${totalCalls})`;
      els.apiStatusPill.className = "status-pill ok";
      els.partialBanner.classList.add("hidden");
    }

    els.metaNotes.innerHTML = meta.notes
      .map((n) => `<li>${escapeHtml(n)}</li>`)
      .join("");

    els.fetchStatusSummary.textContent =
      `API 월별 조회 상태 보기 (${okCalls}/${totalCalls} 성공)`;
    els.statusTbody.innerHTML = meta.fetchStatuses
      .map((s) => {
        const isErr = s.status !== "성공";
        const countTxt =
          s.status === "성공"
            ? `${s.fetchedCount} / ${s.totalCount}`
            : `미조회 (${s.fetchedCount})`;
        return `<tr class="${isErr ? "err-row" : ""}">
          <td>${escapeHtml(s.lawdCd)}</td>
          <td>${escapeHtml(s.dealYmd)}</td>
          <td>${escapeHtml(s.status)}</td>
          <td class="num">${escapeHtml(countTxt)}</td>
          <td>${escapeHtml(s.resultCode)} ${escapeHtml(s.message)}</td>
        </tr>`;
      })
      .join("");

    els.footerLinks.innerHTML = `
      <span>출처: ${escapeHtml(meta.sourceLabel)}</span>
      <a href="${escapeHtml(meta.portalUrl)}" target="_blank" rel="noopener noreferrer">공공데이터포털 안내</a>
      <a href="${escapeHtml(meta.referenceBlogUrl)}" target="_blank" rel="noopener noreferrer">참고 블로그</a>
    `;
  }

  function renderSelectors() {
    const regions = [
      { key: "ALL", label: "전체 지역" },
      ...state.data.groups.map((g) => ({ key: g.label, label: g.displayName })),
    ];

    els.regionTabs.innerHTML = "";
    for (const r of regions) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `region-tab${state.selectedRegion === r.key ? " active" : ""}`;
      btn.textContent = r.label;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(state.selectedRegion === r.key));
      btn.addEventListener("click", () => {
        state.selectedRegion = r.key;
        const visibleGroups =
          r.key === "ALL"
            ? state.data.groups
            : state.data.groups.filter((g) => g.label === r.key);
        const stillVisible = visibleGroups.some((g) =>
          g.complexes.some((c) => c.id === state.selectedComplexId)
        );
        if (!stillVisible && visibleGroups[0]?.complexes[0]) {
          state.selectedComplexId = visibleGroups[0].complexes[0].id;
        }
        renderSelectors();
        renderDetail();
      });
      els.regionTabs.appendChild(btn);
    }

    const filteredGroups =
      state.selectedRegion === "ALL"
        ? state.data.groups
        : state.data.groups.filter((g) => g.label === state.selectedRegion);

    els.complexGroups.innerHTML = "";
    for (const g of filteredGroups) {
      const row = document.createElement("div");
      row.className = "group-row";

      const title = document.createElement("div");
      title.className = "group-title";
      title.textContent = g.displayName;
      row.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "complex-buttons";

      for (const c of g.complexes) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `apt-btn${state.selectedComplexId === c.id ? " active" : ""}`;
        const bandSummary = c.bands
          .map((b) => `${b.isSimilar ? `${b.baseArea}유사` : `${b.baseArea}㎡`} ${b.stats.validCount}`)
          .join(" · ");
        btn.innerHTML = `
          <span class="apt-btn-name">${escapeHtml(c.name)}</span>
          <span class="apt-btn-meta">${escapeHtml(c.umdNm)}</span>
          <span class="apt-btn-meta">${escapeHtml(bandSummary)} (건)</span>
        `;
        btn.addEventListener("click", () => {
          const prevBase = getSelectedContext()?.band?.baseArea;
          state.selectedComplexId = c.id;
          if (prevBase != null) {
            const matchByBase = c.bands.find((b) => b.baseArea === prevBase);
            state.selectedBand = matchByBase ? matchByBase.band : c.bands[0]?.band || null;
          } else {
            state.selectedBand = c.bands[0]?.band || null;
          }
          renderSelectors();
          renderDetail();
        });
        grid.appendChild(btn);
      }

      row.appendChild(grid);
      els.complexGroups.appendChild(row);
    }
  }

  function computeFilteredBand(band) {
    if (!state.excludeDirect) return band;
    const trades = band.trades.filter((t) => t.dealingType !== "직거래");
    const valid = trades.filter((t) => !t.cancelled);
    const prices = valid.map((t) => t.amount).sort((a, b) => a - b);
    const mid = Math.floor(prices.length / 2);
    const median =
      prices.length === 0
        ? null
        : prices.length % 2 === 1
          ? prices[mid]
          : Math.round((prices[mid - 1] + prices[mid]) / 2);
    const latestValid = valid[0] || null;
    const weekly = band.weekly.map((w) => {
      const wt = w.trades.filter((t) => t.dealingType !== "직거래");
      const wp = wt.map((t) => t.amount);
      return {
        ...w,
        count: wp.length,
        min: wp.length ? Math.min(...wp) : null,
        max: wp.length ? Math.max(...wp) : null,
        avg: wp.length ? Math.round(wp.reduce((a, b) => a + b, 0) / wp.length) : null,
        trades: wt,
      };
    });
    return {
      ...band,
      stats: {
        validCount: valid.length,
        cancelledCount: trades.filter((t) => t.cancelled).length,
        min: prices.length ? prices[0] : null,
        max: prices.length ? prices[prices.length - 1] : null,
        avg: prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : null,
        median,
        latestAmount: latestValid ? latestValid.amount : null,
        latestDate: latestValid ? latestValid.date : null,
      },
      weekly,
      trades,
    };
  }

  function renderDetail() {
    const ctx = getSelectedContext();
    if (!ctx) return;
    const { group, complex, band: rawBand } = ctx;
    const band = rawBand ? computeFilteredBand(rawBand) : null;

    els.selectedName.textContent = complex.name;
    els.selectedRegion.textContent = group.displayName;
    els.selectedUmd.textContent = `${complex.umdNm} (${complex.lawdCd})`;

    if (band?.isSimilar) {
      els.selectedNote.textContent =
        `목표 평형(${band.baseArea}㎡) 거래가 없어 가장 가까운 유사 평형(${band.band}) 거래를 표시 중입니다.`;
    } else if (band && band.stats.validCount === 0) {
      els.selectedNote.textContent =
        `최근 조회 기간 내 ${band.band} 유효 실거래 내역이 없습니다.`;
    } else {
      els.selectedNote.textContent =
        `월요일 시작 1주일 단위 집계 · 해제 거래는 그래프 및 통계에서 제외됩니다.`;
    }

    // 평형 탭
    els.bandTabs.innerHTML = "";
    for (const b of complex.bands) {
      const fb = computeFilteredBand(b);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `band-tab${band && b.band === band.band ? " active" : ""}`;
      btn.textContent = `${b.band} (${fb.stats.validCount})`;
      btn.addEventListener("click", () => {
        state.selectedBand = b.band;
        renderDetail();
      });
      els.bandTabs.appendChild(btn);
    }

    if (!band) return;

    // KPI 카드
    const { stats } = band;
    const cancelText =
      stats.cancelledCount > 0 ? `해제 ${stats.cancelledCount}건 별도` : "해제 건수 없음";
    const rangeMain =
      stats.min != null
        ? stats.min === stats.max
          ? formatEok(stats.min)
          : `${formatEok(stats.min)} ~ ${formatEok(stats.max)}`
        : "-";
    const rangeSub =
      stats.min != null
        ? `${formatManwon(stats.min)} ~ ${formatManwon(stats.max)}`
        : "거래 없음";

    els.kpiGrid.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">유효 실거래 건수</div>
        <div class="kpi-value">${stats.validCount}건</div>
        <div class="kpi-sub">${cancelText}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">기간 최저 ~ 최고가</div>
        <div class="kpi-value">${rangeMain}</div>
        <div class="kpi-sub">${rangeSub}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">평균가 / 중위가</div>
        <div class="kpi-value">${stats.avg != null ? formatEok(stats.avg) : "-"}</div>
        <div class="kpi-sub">중위 ${stats.median != null ? formatEok(stats.median) : "-"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">가장 최근 거래</div>
        <div class="kpi-value">${stats.latestAmount != null ? formatEok(stats.latestAmount) : "-"}</div>
        <div class="kpi-sub">${stats.latestDate ? `${stats.latestDate} 계약` : "거래 없음"}</div>
      </div>
    `;

    renderWeeklyChart(band);
    renderTradeTable(band);
  }

  function showTooltip(event, week) {
    const t = els.tooltip;
    let html = `<div class="tooltip-title">${escapeHtml(week.weekStart)} ~ ${escapeHtml(week.weekEnd)}</div>`;
    if (week.count === 0) {
      html += `<div class="tooltip-trade">해당 주 유효 실거래 없음</div>`;
    } else {
      html += `<div class="tooltip-stats">
        <div>유효 거래 <strong>${week.count}건</strong> · 평균 ${formatEok(week.avg)}</div>
        <div class="tooltip-max">최고 ${formatEok(week.max)} (${formatManwon(week.max)})</div>
        <div class="tooltip-min">최저 ${formatEok(week.min)} (${formatManwon(week.min)})</div>
      </div>`;
      const showTrades = week.trades.slice(0, 6);
      for (const tr of showTrades) {
        const typeTag = tr.dealingType === "직거래" ? " [직거래]" : "";
        html += `<div class="tooltip-trade">• ${tr.date.slice(5)} · ${formatEok(tr.amount)} · ${tr.area}㎡ · ${escapeHtml(tr.floor)}층${typeTag}</div>`;
      }
      if (week.trades.length > 6) {
        html += `<div class="tooltip-trade">외 ${week.trades.length - 6}건</div>`;
      }
    }
    t.innerHTML = html;
    t.classList.remove("hidden");
    positionTooltip(event);
  }

  function positionTooltip(event) {
    const t = els.tooltip;
    const pad = 14;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = t.getBoundingClientRect();
    let x = event.clientX + pad;
    let y = event.clientY + pad;
    if (x + rect.width > vw - 10) x = event.clientX - rect.width - pad;
    if (y + rect.height > vh - 10) y = event.clientY - rect.height - pad;
    t.style.left = `${Math.max(8, x)}px`;
    t.style.top = `${Math.max(8, y)}px`;
  }

  function hideTooltip() {
    els.tooltip.classList.add("hidden");
  }

  function renderWeeklyChart(band) {
    const weekly = band.weekly || [];
    const activeWeeks = weekly.filter((w) => w.count > 0);
    if (activeWeeks.length === 0) {
      els.chartContainer.innerHTML =
        `<div class="empty-chart">선택한 기간 내 <strong>${escapeHtml(band.band)}</strong> 유효 실거래 데이터가 없습니다.</div>`;
      return;
    }

    const width = 980;
    const height = 370;
    const margin = { top: 24, right: 24, bottom: 52, left: 66 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    const minRaw = Math.min(...activeWeeks.map((w) => w.min));
    const maxRaw = Math.max(...activeWeeks.map((w) => w.max));
    const spread = Math.max(maxRaw - minRaw, 5000);
    const pad = spread * 0.14;
    const yMin = Math.max(0, Math.floor((minRaw - pad) / 5000) * 5000);
    const yMax = Math.ceil((maxRaw + pad) / 5000) * 5000;
    const ySpan = Math.max(yMax - yMin, 5000);

    const n = weekly.length;
    const stepX = n > 0 ? plotW / n : plotW;
    const xCenter = (idx) => margin.left + stepX * (idx + 0.5);
    const yPos = (val) => margin.top + plotH - ((val - yMin) / ySpan) * plotH;

    // Y축 눈금 (5~6개)
    const tickCount = 5;
    const gridParts = [];
    for (let i = 0; i <= tickCount; i += 1) {
      const val = yMin + (ySpan * i) / tickCount;
      const y = yPos(val);
      gridParts.push(`
        <line x1="${margin.left}" y1="${y.toFixed(1)}" x2="${width - margin.right}" y2="${y.toFixed(1)}"
              stroke="${i === 0 ? "#cbd5e1" : "#e2e8f0"}" stroke-width="1" />
        <text x="${margin.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end"
              font-size="11.5" fill="#64748b">${formatEok(val)}</text>
      `);
    }

    // X축 라벨 (겹침 방지)
    const xLabelEvery = Math.max(1, Math.ceil(n / 14));
    const xLabels = weekly
      .map((w, idx) => {
        const isLast = idx === n - 1;
        if (idx % xLabelEvery !== 0 && !isLast) return "";
        const x = xCenter(idx);
        return `
          <line x1="${x.toFixed(1)}" y1="${margin.top + plotH}" x2="${x.toFixed(1)}" y2="${margin.top + plotH + 5}"
                stroke="#cbd5e1" stroke-width="1" />
          <text x="${x.toFixed(1)}" y="${margin.top + plotH + 21}" text-anchor="middle"
                font-size="11" fill="#64748b">${escapeHtml(w.label)}</text>
        `;
      })
      .join("");

    // 최고·최저 연결선 (거래가 있는 주만 연결)
    let trendLines = "";
    if (state.showTrendLines && activeWeeks.length >= 2) {
      const ptsMax = [];
      const ptsMin = [];
      weekly.forEach((w, idx) => {
        if (w.count > 0) {
          const x = xCenter(idx).toFixed(1);
          ptsMax.push(`${x},${yPos(w.max).toFixed(1)}`);
          ptsMin.push(`${x},${yPos(w.min).toFixed(1)}`);
        }
      });
      trendLines = `
        <polyline points="${ptsMax.join(" ")}" fill="none" stroke="#d94848" stroke-opacity="0.45"
                  stroke-width="1.8" stroke-dasharray="4 3" />
        <polyline points="${ptsMin.join(" ")}" fill="none" stroke="#2563eb" stroke-opacity="0.45"
                  stroke-width="1.8" stroke-dasharray="4 3" />
      `;
    }

    // 주별 Range Bar + 포인트 + 호버 영역
    const barNodes = weekly
      .map((w, idx) => {
        const cx = xCenter(idx);
        const rx = margin.left + stepX * idx;
        let shape = "";
        if (w.count > 0) {
          const yHigh = yPos(w.max);
          const yLow = yPos(w.min);
          if (w.min === w.max) {
            shape = `
              <rect x="${(cx - 4.8).toFixed(1)}" y="${(yHigh - 4.8).toFixed(1)}" width="9.6" height="9.6" rx="1.8"
                    transform="rotate(45 ${cx.toFixed(1)} ${yHigh.toFixed(1)})"
                    fill="#1f4e78" stroke="#ffffff" stroke-width="1.5" />
            `;
          } else {
            shape = `
              <line x1="${cx.toFixed(1)}" y1="${yHigh.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${yLow.toFixed(1)}"
                    stroke="#64748b" stroke-width="5" stroke-linecap="round" stroke-opacity="0.65" />
              <circle cx="${cx.toFixed(1)}" cy="${yHigh.toFixed(1)}" r="5" fill="#d94848" stroke="#ffffff" stroke-width="1.5" />
              <circle cx="${cx.toFixed(1)}" cy="${yLow.toFixed(1)}" r="5" fill="#2563eb" stroke="#ffffff" stroke-width="1.5" />
            `;
          }
        } else {
          // 빈 주 표시 (아주 연한 하단 눈금점)
          shape = `<circle cx="${cx.toFixed(1)}" cy="${(margin.top + plotH).toFixed(1)}" r="1.5" fill="#e2e8f0" />`;
        }
        return `
          <g class="week-hit" data-week-idx="${idx}">
            <rect class="week-hover-band" x="${rx.toFixed(1)}" y="${margin.top}" width="${stepX.toFixed(1)}" height="${plotH}" />
            ${shape}
          </g>
        `;
      })
      .join("");

    els.chartContainer.innerHTML = `
      <svg class="price-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="주간 실거래가 최소 최대 추이 그래프">
        ${gridParts.join("")}
        ${xLabels}
        <text x="${margin.left + plotW / 2}" y="${height - 10}" text-anchor="middle" font-size="11.5" fill="#64748b">
          주 시작일 (월요일 기준, 1주일 단위)
        </text>
        ${trendLines}
        ${barNodes}
      </svg>
    `;

    const svgEl = els.chartContainer.querySelector("svg");
    svgEl.querySelectorAll(".week-hit").forEach((node) => {
      const idx = Number(node.getAttribute("data-week-idx"));
      const week = weekly[idx];
      node.addEventListener("mouseenter", (e) => {
        node.classList.add("active");
        showTooltip(e, week);
      });
      node.addEventListener("mousemove", (e) => positionTooltip(e));
      node.addEventListener("mouseleave", () => {
        node.classList.remove("active");
        hideTooltip();
      });
      node.addEventListener("click", (e) => {
        showTooltip(e, week);
      });
    });
  }

  function renderTradeTable(band) {
    const trades = band.trades || [];
    els.tableCount.textContent = `${trades.length}건`;
    if (trades.length === 0) {
      els.tradeTbody.innerHTML =
        `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:24px;">거래 내역이 없습니다.</td></tr>`;
      return;
    }

    els.tradeTbody.innerHTML = trades
      .map((tr) => {
        const badges = [];
        if (tr.cancelled) {
          badges.push(
            `<span class="badge badge-cancel">해제${tr.cancelledDate ? ` (${escapeHtml(tr.cancelledDate)})` : ""}</span>`
          );
        }
        if (tr.dealingType === "직거래") {
          badges.push(`<span class="badge badge-direct">직거래</span>`);
        }
        if (band.isSimilar) {
          badges.push(`<span class="badge badge-similar">유사평형</span>`);
        }
        if (tr.note) {
          const cleanNote = tr.note
            .replace(/해제 거래/g, "")
            .replace(/유사평형 대체 \([^)]*\)/g, "")
            .replace(/;\s*/g, " ")
            .trim();
          if (cleanNote) {
            badges.push(`<span class="badge badge-info">${escapeHtml(cleanNote)}</span>`);
          }
        }
        return `<tr class="${tr.cancelled ? "cancelled-row" : ""}">
          <td>${escapeHtml(tr.date)}</td>
          <td class="num"><strong>${formatEok(tr.amount)}</strong> <span style="color:#64748b;font-size:11.5px;">(${formatManwon(tr.amount)})</span></td>
          <td class="num">${tr.area.toFixed(2)}</td>
          <td class="num">${escapeHtml(tr.floor)}층</td>
          <td>${escapeHtml(tr.dealingType || "-")}</td>
          <td>${escapeHtml(tr.agentSgg || "-")}</td>
          <td class="notes-cell"><div class="badges-wrap">${badges.join("") || "-"}</div></td>
        </tr>`;
      })
      .join("");
  }

  async function init() {
    els.trendToggle.addEventListener("change", (e) => {
      state.showTrendLines = e.target.checked;
      renderDetail();
    });

    els.excludeDirectToggle.addEventListener("change", (e) => {
      state.excludeDirect = e.target.checked;
      renderDetail();
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".week-hit")) hideTooltip();
    });

    try {
      const resp = await fetch("data.json", { cache: "no-store" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.data = await resp.json();
      const firstComplex = state.data.groups?.[0]?.complexes?.[0];
      if (firstComplex) {
        state.selectedComplexId = firstComplex.id;
        state.selectedBand = firstComplex.bands?.[0]?.band || null;
      }
      renderHeaderAndFooter();
      renderSelectors();
      renderDetail();
    } catch (err) {
      els.metaSummary.textContent = `데이터 로드 실패: ${err.message}`;
      els.apiStatusPill.textContent = "데이터 오류";
      els.apiStatusPill.className = "status-pill warn";
      els.chartContainer.innerHTML =
        `<div class="empty-chart">data.json을 불러오지 못했습니다. 먼저 <code>python3 pjt-apt/build_web_data.py</code> 실행 후 로컬 웹 서버(<code>python3 -m http.server 8000 --directory pjt-apt/web</code>)로 접속하세요.</div>`;
    }
  }

  init();
})();
