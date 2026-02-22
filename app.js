const report = {
  month: "February 2026",
  keyMetrics: [
    { label: "Alerts Triggered", value: "9,846", mom: 2.1, detail: "Signal + Global Feed" },
    { label: "Incidents Flagged", value: "18", mom: 5.1, detail: "Escalation candidates" },
    { label: "Investigations Opened", value: "13", mom: 2.8, detail: "Case openings" },
    { label: "Platform Usage", value: "47", mom: 4.3, detail: "Data + Triage + Search" }
  ],
  alertMetrics: [
    { label: "Alerts Triggered (Signal)", value: "4,102", mom: 8.4 },
    { label: "Alerts Triggered (Global Feed)", value: "5,744", mom: -3.2 }
  ],
  usageMetrics: [
    { label: "Data Usage", value: "53", mom: 4.7 },
    { label: "AI Triage Usage", value: "7,562", mom: 9.9 },
    { label: "Investigative Search Usage", value: "47", mom: -1.3 }
  ],
  timeSavingsMetrics: [],
  status: [
    { label: "Active Searches", value: "60" },
    { label: "Active Alerts", value: "1,038" },
    { label: "Invalid Searches", value: "119" }
  ],
  activity: [
    { label: "Active Users (excl. signal/eb)", value: "7" },
    { label: "Inactive Users", value: "3" }
  ],
  loginSeries: [3, 4, 3, 5, 4, 6, 5, 6, 4, 5, 6, 7, 5, 4, 6, 7, 6, 5, 4, 6, 7, 5, 4, 6, 5, 7, 6, 5, 4, 6],
  newSearchesWeekly: [340, 365, 387, 421, 403, 438, 452, 468],
  topSearches: [
    { name: "Credential Leak Correlation", count: 1540 },
    { name: "Executive Exposure Mapping", count: 1392 },
    { name: "Darkweb Identity Linkage", count: 1288 },
    { name: "Geo-Tagged Threat Clusters", count: 1206 },
    { name: "Domain Asset Drift", count: 1131 }
  ],
  topAlerts: [
    { name: "PII Exposure Hits", count: 2314 },
    { name: "Risk Entity Escalations", count: 1887 },
    { name: "Suspicious Mention Bursts", count: 1664 },
    { name: "Account Takeover Indicators", count: 1508 },
    { name: "Source Credibility Degradation", count: 1341 }
  ],
  incidents: [
    { name: "Credential Stuffing Burst", severity: "high", coords: [-74.006, 40.7128] },
    { name: "Darkweb Leak Mention", severity: "medium", coords: [-118.2437, 34.0522] },
    { name: "Impersonation Cluster", severity: "high", coords: [-0.1276, 51.5072] },
    { name: "Threat Actor Chatter", severity: "low", coords: [151.2093, -33.8688] },
    { name: "Payment Fraud Ring", severity: "medium", coords: [2.3522, 48.8566] },
    { name: "Identity Correlation Spike", severity: "low", coords: [103.8198, 1.3521] }
  ]
};

const TIME_SAVED_ASSUMPTIONS = {
  triageFastPct: 0.8,
  triageFastSeconds: 10,
  triageDeepPct: 0.2,
  triageDeepSeconds: 300,
  investigativeSecondsPerUse: 300,
  activeSearchSecondsPerDay: 300,
  monthlyHoursPerFte: 160
};

const dom = {
  reportMonth: document.getElementById("reportMonth"),
  printMonth: document.getElementById("printMonth"),
  alertMetrics: document.getElementById("alertMetrics"),
  usageMetrics: document.getElementById("usageMetrics"),
  timeSavingsMetrics: document.getElementById("timeSavingsMetrics"),
  keyMetrics: document.getElementById("keyMetrics"),
  statusMetrics: document.getElementById("statusMetrics"),
  activityMetrics: document.getElementById("activityMetrics"),
  topSearches: document.getElementById("topSearches"),
  topAlerts: document.getElementById("topAlerts"),
  mapHelp: document.getElementById("mapHelp"),
  pdfExportBtn: document.getElementById("pdfExportBtn"),
  pptExportBtn: document.getElementById("pptExportBtn"),
  mapTokenBtn: document.getElementById("mapTokenBtn")
};

let incidentMap;

const trendClass = (value) => {
  if (value > 0) return "up";
  if (value < 0) return "down";
  return "flat";
};

const trendLabel = (value) => {
  const sign = value > 0 ? "+" : "";
  return `MoM ${sign}${value.toFixed(1)}%`;
};

const parseMetricNumber = (value) => Number(String(value).replace(/[,%\s]/g, "")) || 0;

const findMetricValue = (items, label) => {
  const item = items.find((entry) => entry.label === label);
  return item ? parseMetricNumber(item.value) : 0;
};

const daysInReportMonth = (monthLabel) => {
  const [monthName, year] = monthLabel.split(" ");
  const date = new Date(`${monthName} 1, ${year}`);
  if (Number.isNaN(date.getTime())) return 30;
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

const buildTimeSavingsMetrics = () => {
  const alertsTriggered = findMetricValue(report.keyMetrics, "Alerts Triggered");
  const investigativeUses = findMetricValue(report.usageMetrics, "Investigative Search Usage");
  const activeSearches = findMetricValue(report.status, "Active Searches");
  const monthDays = daysInReportMonth(report.month);

  const triageSeconds =
    alertsTriggered *
    (TIME_SAVED_ASSUMPTIONS.triageFastPct * TIME_SAVED_ASSUMPTIONS.triageFastSeconds +
      TIME_SAVED_ASSUMPTIONS.triageDeepPct * TIME_SAVED_ASSUMPTIONS.triageDeepSeconds);
  const investigativeSeconds = investigativeUses * TIME_SAVED_ASSUMPTIONS.investigativeSecondsPerUse;
  const activeSearchSeconds = activeSearches * TIME_SAVED_ASSUMPTIONS.activeSearchSecondsPerDay * monthDays;
  const triageHours = Math.round(triageSeconds / 3600);
  const investigativeHours = Math.round(investigativeSeconds / 3600);
  const activeSearchHours = Math.round(activeSearchSeconds / 3600);
  const totalHours = triageHours + investigativeHours + activeSearchHours;
  const fteCount = (totalHours / TIME_SAVED_ASSUMPTIONS.monthlyHoursPerFte).toFixed(1);

  report.timeSavingsMetrics = [
    { label: "Time Saved (AI Triage)", value: `${triageHours.toLocaleString()} hrs`, mom: 0 },
    { label: "Time Saved (Investigative Search)", value: `${investigativeHours.toLocaleString()} hrs`, mom: 0 },
    { label: "Time Saved (Active Searches)", value: `${activeSearchHours.toLocaleString()} hrs`, mom: 0 },
    { label: "Time Saved (Total)", value: `${totalHours.toLocaleString()} hrs`, mom: 0 },
    { label: "FTE Equivalent (Monthly)", value: `${fteCount} staff`, mom: 0 }
  ];
};

const setReportMonth = () => {
  dom.reportMonth.textContent = report.month;
  dom.printMonth.textContent = report.month;
};

const populateKeyMetrics = () => {
  dom.keyMetrics.innerHTML = report.keyMetrics
    .map(
      (metric) => `
      <article class="key-card">
        <p class="key-label">${metric.label}</p>
        <p class="key-value">${metric.value}</p>
        <div class="key-foot">
          <span>${metric.detail}</span>
          <span class="mom ${trendClass(metric.mom)}">${trendLabel(metric.mom)}</span>
        </div>
      </article>
    `
    )
    .join("");
};

const populateMetricCards = (container, items) => {
  container.innerHTML = items
    .map(
      (metric) => `
      <article class="metric-card">
        <p class="metric-label">${metric.label}</p>
        <p class="metric-value">${metric.value}</p>
        <span class="mom ${trendClass(metric.mom)}">${trendLabel(metric.mom)}</span>
      </article>
    `
    )
    .join("");
};

const populateStatusList = (container, items) => {
  container.innerHTML = items
    .map(
      (item) => `
      <div class="status-item">
        <label>${item.label}</label>
        <strong>${item.value}</strong>
      </div>
    `
    )
    .join("");
};

const populateRank = (container, items) => {
  container.innerHTML = items
    .map(
      (item, i) => `
      <li>
        <span class="idx">${i + 1}</span>
        <span>${item.name}</span>
        <span class="count">${item.count.toLocaleString()}</span>
      </li>
    `
    )
    .join("");
};

const drawLineChart = (canvasId, series, options) => {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const pad = { left: 44, right: 20, top: 24, bottom: 36 };
  const max = Math.max(...series);
  const min = Math.min(...series);
  const xSpan = width - pad.left - pad.right;
  const ySpan = height - pad.top - pad.bottom;

  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(141, 176, 231, 0.22)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = pad.top + (ySpan / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#9bb0cf";
  ctx.font = "12px Space Grotesk";
  for (let i = 0; i <= 4; i += 1) {
    const value = Math.round(max - ((max - min) / 4) * i);
    const y = pad.top + (ySpan / 4) * i + 4;
    ctx.fillText(String(value), 8, y);
  }

  const points = series.map((value, idx) => {
    const x = pad.left + (xSpan / (series.length - 1)) * idx;
    const y = pad.top + ((max - value) / Math.max(1, max - min)) * ySpan;
    return { x, y };
  });

  ctx.beginPath();
  points.forEach((pt, i) => {
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.strokeStyle = options.line;
  ctx.lineWidth = 3;
  ctx.stroke();

  const gradient = ctx.createLinearGradient(0, pad.top, 0, height - pad.bottom);
  gradient.addColorStop(0, options.fill);
  gradient.addColorStop(1, "rgba(20, 40, 70, 0)");
  ctx.lineTo(points[points.length - 1].x, height - pad.bottom);
  ctx.lineTo(points[0].x, height - pad.bottom);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
};

const drawBarChart = (canvasId, series, labels) => {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const pad = { left: 40, right: 14, top: 24, bottom: 40 };
  const max = Math.max(...series);
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;
  const barW = chartW / series.length - 12;

  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(141, 176, 231, 0.22)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = pad.top + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
  }

  series.forEach((value, i) => {
    const x = pad.left + i * (barW + 12);
    const h = (value / max) * chartH;
    const y = height - pad.bottom - h;

    const grd = ctx.createLinearGradient(0, y, 0, y + h);
    grd.addColorStop(0, "rgba(85, 232, 196, 0.96)");
    grd.addColorStop(1, "rgba(69, 149, 243, 0.82)");

    ctx.fillStyle = grd;
    ctx.fillRect(x, y, barW, h);

    ctx.fillStyle = "#9bb0cf";
    ctx.font = "11px Space Grotesk";
    ctx.fillText(labels[i], x, height - 16);
  });
};

const severityColor = (level) => {
  if (level === "high") return "#ff7b9b";
  if (level === "medium") return "#ffc65a";
  return "#4cd6ae";
};

const toPercentPosition = ([lng, lat]) => {
  const x = ((lng + 180) / 360) * 100;
  const y = ((90 - lat) / 180) * 100;
  return { x, y };
};

const renderFallbackIncidentMap = () => {
  const map = document.getElementById("incidentMap");
  map.innerHTML = "";
  map.classList.add("fallback-map");

  report.incidents.forEach((incident) => {
    const { x, y } = toPercentPosition(incident.coords);
    const color = severityColor(incident.severity);
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "fake-pin";
    pin.style.left = `${x}%`;
    pin.style.top = `${y}%`;
    pin.style.background = color;
    pin.style.boxShadow = `0 0 0 6px ${color}33`;
    pin.title = `${incident.name} (${incident.severity})`;
    map.appendChild(pin);
  });

  dom.mapHelp.textContent = "Fallback map with fake incident pins is active. Add a Mapbox token to switch to interactive tiles.";
};

const initIncidentMap = () => {
  const token = localStorage.getItem("mapbox_token") || "";
  if (!window.mapboxgl || !token) {
    renderFallbackIncidentMap();
    return;
  }

  mapboxgl.accessToken = token;
  incidentMap = new mapboxgl.Map({
    container: "incidentMap",
    style: "mapbox://styles/mapbox/dark-v11",
    center: [8, 24],
    zoom: 1.2,
    projection: "mercator"
  });

  incidentMap.on("load", () => {
    document.getElementById("incidentMap").classList.remove("fallback-map");
    const data = {
      type: "FeatureCollection",
      features: report.incidents.map((incident) => ({
        type: "Feature",
        properties: {
          title: incident.name,
          severity: incident.severity
        },
        geometry: {
          type: "Point",
          coordinates: incident.coords
        }
      }))
    };

    incidentMap.addSource("incidents", { type: "geojson", data });
    incidentMap.addLayer({
      id: "incident-glow",
      type: "circle",
      source: "incidents",
      paint: {
        "circle-radius": 16,
        "circle-color": [
          "match",
          ["get", "severity"],
          "high",
          "#ff7b9b",
          "medium",
          "#ffc65a",
          "#4cd6ae"
        ],
        "circle-opacity": 0.2
      }
    });

    incidentMap.addLayer({
      id: "incident-points",
      type: "circle",
      source: "incidents",
      paint: {
        "circle-radius": 6,
        "circle-color": [
          "match",
          ["get", "severity"],
          "high",
          "#ff7b9b",
          "medium",
          "#ffc65a",
          "#4cd6ae"
        ],
        "circle-stroke-width": 1,
        "circle-stroke-color": "#d9ecff"
      }
    });

    incidentMap.on("click", "incident-points", (e) => {
      const feature = e.features[0];
      const popupHtml = `<strong>${feature.properties.title}</strong><br/>Severity: ${feature.properties.severity}`;
      new mapboxgl.Popup({ closeButton: false }).setLngLat(feature.geometry.coordinates).setHTML(popupHtml).addTo(incidentMap);
    });

    incidentMap.on("mouseenter", "incident-points", () => {
      incidentMap.getCanvas().style.cursor = "pointer";
    });

    incidentMap.on("mouseleave", "incident-points", () => {
      incidentMap.getCanvas().style.cursor = "";
    });

    dom.mapHelp.textContent = "6 sample incidents plotted globally (high/medium/low severity).";
  });

  incidentMap.on("error", () => {
    renderFallbackIncidentMap();
    dom.mapHelp.textContent = "Mapbox load failed. Showing fallback fake pins. Verify token using 'Set Mapbox Token'.";
  });
};

const setMapboxToken = () => {
  const current = localStorage.getItem("mapbox_token") || "";
  const token = window.prompt("Paste your Mapbox public token (pk....)", current);
  if (token === null) return;
  localStorage.setItem("mapbox_token", token.trim());
  window.location.reload();
};

const exportPdf = () => {
  window.print();
};

const exportPowerPoint = () => {
  if (!window.PptxGenJS) {
    window.alert("PowerPoint export library not loaded.");
    return;
  }

  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "OSINT SaaS";
  pptx.subject = "Monthly Admin Summary";
  pptx.title = `Monthly Admin Summary - ${report.month}`;

  const titleSlide = pptx.addSlide();
  titleSlide.background = { color: "061328" };
  titleSlide.addShape(pptx.ShapeType.ellipse, {
    x: 3.8,
    y: -1,
    w: 7,
    h: 7,
    fill: { color: "1E4F84", transparency: 35 },
    line: { color: "1E4F84", transparency: 100 }
  });
  titleSlide.addText("OSINT SaaS Platform", {
    x: 0.6,
    y: 1.2,
    w: 12.2,
    h: 0.4,
    color: "A5BFE2",
    fontSize: 15,
    bold: true,
    charSpace: 2
  });
  titleSlide.addText("Monthly Admin Summary Report", {
    x: 0.6,
    y: 1.9,
    w: 12.2,
    h: 0.9,
    color: "FFFFFF",
    fontSize: 38,
    bold: true
  });
  titleSlide.addText(report.month, {
    x: 0.6,
    y: 3,
    w: 12.2,
    h: 0.5,
    color: "B8CCE9",
    fontSize: 20
  });

  const summarySlide = pptx.addSlide();
  summarySlide.background = { color: "0A152B" };
  summarySlide.addText(`Admin Snapshot - ${report.month}`, {
    x: 0.4,
    y: 0.2,
    w: 12.3,
    h: 0.4,
    color: "E9F4FF",
    bold: true,
    fontSize: 18
  });

  report.keyMetrics.forEach((metric, i) => {
    const x = 0.4 + i * 3.12;
    summarySlide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: 0.8,
      w: 2.9,
      h: 1.15,
      rectRadius: 0.08,
      fill: { color: "112640" },
      line: { color: "2A4E7D", pt: 1 }
    });
    summarySlide.addText(metric.label, {
      x: x + 0.12,
      y: 0.92,
      w: 2.7,
      h: 0.22,
      color: "9AB7DC",
      fontSize: 10,
      bold: true
    });
    summarySlide.addText(metric.value, {
      x: x + 0.12,
      y: 1.17,
      w: 2.7,
      h: 0.34,
      color: "FFFFFF",
      fontSize: 21,
      bold: true
    });
    summarySlide.addText(trendLabel(metric.mom), {
      x: x + 0.12,
      y: 1.53,
      w: 2.7,
      h: 0.2,
      color: metric.mom >= 0 ? "4AD3A7" : "FF8BA8",
      fontSize: 10,
      bold: true
    });
  });

  const loginsImg = document.getElementById("loginsChart").toDataURL("image/png");
  const searchesImg = document.getElementById("searchesChart").toDataURL("image/png");

  summarySlide.addImage({ data: loginsImg, x: 0.4, y: 2.15, w: 6.05, h: 2.4 });
  summarySlide.addImage({ data: searchesImg, x: 6.65, y: 2.15, w: 6.05, h: 2.4 });

  summarySlide.addText("Highest Volume Alerts", {
    x: 0.5,
    y: 4.62,
    w: 6,
    h: 0.22,
    color: "B9CEEA",
    fontSize: 11,
    bold: true
  });
  summarySlide.addText("Highest Volume Searches", {
    x: 6.72,
    y: 4.62,
    w: 6,
    h: 0.22,
    color: "B9CEEA",
    fontSize: 11,
    bold: true
  });

  report.topAlerts.slice(0, 4).forEach((item, i) => {
    summarySlide.addText(`${i + 1}. ${item.name} (${item.count.toLocaleString()})`, {
      x: 0.5,
      y: 4.86 + i * 0.24,
      w: 5.9,
      h: 0.2,
      color: "E7F1FF",
      fontSize: 10
    });
  });

  report.topSearches.slice(0, 4).forEach((item, i) => {
    summarySlide.addText(`${i + 1}. ${item.name} (${item.count.toLocaleString()})`, {
      x: 6.72,
      y: 4.86 + i * 0.24,
      w: 5.8,
      h: 0.2,
      color: "E7F1FF",
      fontSize: 10
    });
  });

  pptx.writeFile({ fileName: `OSINT_Admin_Monthly_Report_${report.month.replace(" ", "_")}.pptx` });
};

const init = () => {
  setReportMonth();
  buildTimeSavingsMetrics();
  populateKeyMetrics();
  populateMetricCards(dom.alertMetrics, report.alertMetrics);
  populateMetricCards(dom.usageMetrics, report.usageMetrics);
  populateMetricCards(dom.timeSavingsMetrics, report.timeSavingsMetrics);
  populateStatusList(dom.statusMetrics, report.status);
  populateStatusList(dom.activityMetrics, report.activity);
  populateRank(dom.topSearches, report.topSearches);
  populateRank(dom.topAlerts, report.topAlerts);

  drawLineChart("loginsChart", report.loginSeries, {
    line: "#4fc7ff",
    fill: "rgba(79, 199, 255, 0.34)"
  });
  drawBarChart("searchesChart", report.newSearchesWeekly, ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"]);

  initIncidentMap();

  dom.pdfExportBtn.addEventListener("click", exportPdf);
  dom.pptExportBtn.addEventListener("click", exportPowerPoint);
  dom.mapTokenBtn.addEventListener("click", setMapboxToken);
};

window.addEventListener("DOMContentLoaded", init);
