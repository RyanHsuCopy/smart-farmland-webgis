const fieldData = {
  T06: { crop: "小麦试验田", area: "35.13", score: 88, moisture: "28.6", temp: "22.8", humidity: "63", ec: "0.46", ndvi: "0.76", disease: 18, water: 32, phenotype: [82, 76, 91], advice: "长势均匀，局部轻度缺水。建议在今日 17:00 后对西南区域补灌 8–10 mm。" },
  T03: { crop: "玉米试验田", area: "46.20", score: 93, moisture: "33.4", temp: "23.1", humidity: "61", ec: "0.51", ndvi: "0.82", disease: 12, water: 14, phenotype: [91, 86, 94], advice: "冠层活力良好，未见显著病害斑块。保持当前水肥策略，3 天后复测。" },
  T02: { crop: "玉米试验田", area: "33.33", score: 71, moisture: "23.7", temp: "24.6", humidity: "56", ec: "0.43", ndvi: "0.64", disease: 47, water: 68, phenotype: [67, 61, 72], advice: "东侧发现疑似叶斑病与水分胁迫叠加区，建议派出 UAV-02 复核并生成变量施药处方。" },
  T01: { crop: "小麦试验田", area: "50.10", score: 86, moisture: "30.8", temp: "23.5", humidity: "60", ec: "0.48", ndvi: "0.74", disease: 16, water: 26, phenotype: [84, 80, 88], advice: "总体长势稳定，西北角群体密度稍低，建议下次巡航提高该区域影像分辨率。" },
  T09: { crop: "小麦试验田", area: "50.72", score: 81, moisture: "31.2", temp: "22.9", humidity: "64", ec: "0.57", ndvi: "0.69", disease: 21, water: 18, phenotype: [79, 73, 83], advice: "墒情适宜，土壤 EC 略高。建议减少下一轮追肥量 8%，并跟踪盐分变化。" },
  T14: { crop: "油菜试验田", area: "39.53", score: 67, moisture: "21.9", temp: "24.2", humidity: "54", ec: "0.41", ndvi: "0.58", disease: 33, water: 76, phenotype: [61, 58, 70], advice: "根区含水率持续低于阈值，已触发缺水预警。建议 2 小时内启动分区灌溉。" }
};

const sectionMeta = {
  perception: ["多源感知总览", "地块实时感知"],
  diagnosis: ["智能诊断研判", "作物健康诊断"],
  operations: ["精准作业调度", "处方与路径规划"],
  equipment: ["装备协同管控", "智能装备支撑"]
};

let currentField = "T06";
let currentSection = "perception";
let mapScale = 1;
let translate = { x: 0, y: 0 };
let dragging = false;
let dragStart = { x: 0, y: 0 };

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const sidePanel = $("#sidePanelContent");
const mapScene = $("#mapScene");

function clamp(value, min, max) { return Math.min(Math.max(value, min), max); }

function updateClock() {
  const now = new Date();
  $("#clock").textContent = now.toLocaleTimeString("zh-CN", { hour12: false });
  $("#dateLabel").textContent = now.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" });
}

function metricCard(label, value, unit, trend, warn = false) {
  return `<div class="metric-card"><span>${label}<i style="background:${warn ? "var(--orange)" : "var(--green)"}"></i></span><b>${value} <small>${unit}</small></b><em class="${warn ? "down" : ""}">${trend}</em></div>`;
}

function perceptionPanel(data) {
  return `
    <div class="field-summary"><div><h3>${currentField} · ${data.crop}</h3><p>面积 ${data.area} 亩 · 数据更新于 2 分钟前</p></div><div class="health-score" style="background:conic-gradient(var(--green) 0 ${data.score}%,#1b332b ${data.score}%)"><span>${data.score}</span></div></div>
    <div class="metrics-grid">
      ${metricCard("根区含水率", data.moisture, "%", Number(data.moisture) < 25 ? "低于阈值 2.1%" : "较昨日 +1.4%", Number(data.moisture) < 25)}
      ${metricCard("冠层温度", data.temp, "°C", "处于适宜区间")}
      ${metricCard("空气湿度", data.humidity, "%RH", "6h 波动 ±4%")}
      ${metricCard("土壤 EC", data.ec, "mS/cm", Number(data.ec) > .55 ? "建议持续关注" : "盐分水平正常", Number(data.ec) > .55)}
    </div>
    <div class="chart-card"><div class="card-title"><b>24h 墒情变化</b><small>目标区间 26–34%</small></div>
      <svg class="spark-chart" viewBox="0 0 300 80" preserveAspectRatio="none" aria-label="24小时墒情变化曲线"><defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#63edac" stop-opacity=".32"/><stop offset="1" stop-color="#63edac" stop-opacity="0"/></linearGradient></defs><path class="grid" d="M0 18H300M0 42H300M0 66H300"/><path class="area" d="M0 58C28 55 32 42 55 45S87 62 110 55s29-31 53-25 35 27 60 18 38-34 77-22V80H0Z"/><path class="line" d="M0 58C28 55 32 42 55 45S87 62 110 55s29-31 53-25 35 27 60 18 38-34 77-22"/><circle cx="300" cy="26" r="4"/></svg>
    </div>
    <div class="section-label"><b>感知设备</b><small>4 台在线</small></div>
    <div class="sensor-list">
      <div class="sensor-row"><b>墒情传感器 SM-06</b><span>${data.moisture}%</span><em>在线</em></div>
      <div class="sensor-row"><b>微气象站 WX-02</b><span>${data.temp}°C</span><em>在线</em></div>
      <div class="sensor-row"><b>虫情测报灯 PT-03</b><span>12 头</span><em class="${data.disease > 35 ? "warn" : ""}">${data.disease > 35 ? "关注" : "正常"}</em></div>
      <div class="sensor-row"><b>多光谱影像 UAV-02</b><span>0.08 m</span><em>已同步</em></div>
    </div>`;
}

function diagnosisPanel(data) {
  return `
    <div class="field-summary"><div><h3>${currentField} · ${data.crop}</h3><p>多光谱 + 气象 + 土壤融合诊断</p></div><div class="health-score" style="background:conic-gradient(${data.score < 75 ? "var(--orange)" : "var(--green)"} 0 ${data.score}%,#1b332b ${data.score}%)"><span>${data.score}</span></div></div>
    <div class="diagnosis-overview"><div class="ndvi-ring"><div style="background:conic-gradient(var(--green-2) 0 ${Number(data.ndvi)*100}%,#20352e ${Number(data.ndvi)*100}%)"><span><b>${data.ndvi}</b><small>NDVI</small></span></div></div><div class="phenotype-list">
      <div><span>群体覆盖度</span><b>${data.phenotype[0]}%</b><i style="--value:${data.phenotype[0]}%"></i></div>
      <div><span>叶绿素相对值</span><b>${data.phenotype[1]}</b><i style="--value:${data.phenotype[1]}%"></i></div>
      <div><span>长势均匀度</span><b>${data.phenotype[2]}%</b><i style="--value:${data.phenotype[2]}%"></i></div>
    </div></div>
    <div class="section-label"><b>风险识别</b><small>模型置信度 92.4%</small></div>
    <div class="risk-list">
      <div class="diagnosis-card"><div class="risk-head"><b>叶斑病风险</b><span class="${data.disease < 25 ? "low" : ""}">${data.disease < 25 ? "低" : data.disease < 45 ? "中" : "偏高"} · ${data.disease}%</span></div><div class="risk-bar"><i style="--risk:${data.disease}%"></i></div><p>依据叶色异常斑块、近 72h 湿度与虫情数据综合判断。</p></div>
      <div class="diagnosis-card"><div class="risk-head"><b>水分胁迫</b><span class="${data.water < 30 ? "low" : ""}">${data.water < 30 ? "正常" : data.water < 60 ? "轻度" : "预警"} · ${data.water}%</span></div><div class="risk-bar"><i style="--risk:${data.water}%"></i></div><p>依据冠层温度、根区含水率与蒸散估算结果综合判断。</p></div>
    </div>
    <div class="advice-box"><b>诊断建议</b><p>${data.advice}</p></div>
    <button class="dispatch-button" data-action="diagnosis-dispatch">基于诊断生成作业方案 →</button>`;
}

function operationsPanel(data) {
  const dose = data.disease > 35 ? 1.18 : .9;
  return `
    <div class="field-summary"><div><h3>${currentField} · 变量作业处方</h3><p>依据当前诊断结果自动生成 · V3</p></div><div class="health-score" style="background:conic-gradient(var(--cyan) 0 94%,#1b332b 94%)"><span>94</span></div></div>
    <div class="section-label"><b>空间处方图</b><small>分辨率 5 m</small></div>
    <div class="prescription-map"><svg viewBox="0 0 300 124" preserveAspectRatio="none"><path d="M18 100C50 76 55 29 112 40s43 56 88 39 38-55 82-61"/><circle class="start" cx="18" cy="100" r="5"/><circle class="end" cx="282" cy="18" r="5"/></svg></div>
    <div class="dosage-scale"><span>0.6 L/亩</span><span>推荐施药量</span><span>1.4 L/亩</span></div>
    <div class="operation-card">
      <div class="card-title"><b>作业策略</b><small>AI 推荐</small></div>
      <div class="setting-row"><label><span>基准施药量</span><b id="doseValue">${dose.toFixed(2)} L/亩</b></label><input id="doseRange" type="range" min="60" max="140" value="${Math.round(dose*100)}" aria-label="调整基准施药量" /></div>
      <div class="setting-row"><label><span>路径规划</span><b>预计 4.8 km</b></label><div class="segmented"><button>最短路径</button><button class="active">均匀覆盖</button><button>避障优先</button></div></div>
      <div class="setting-row"><label><span>推荐装备</span><b>UAV-02 · 电量 86%</b></label></div>
    </div>
    <button class="dispatch-button" data-action="operation-dispatch">生成处方并联网下发 →</button>`;
}

function equipmentPanel() {
  const cards = [
    ["UAV", "UAV-02 植保无人机", "多光谱 / 变量施药", "待命", "86%", "0.4 km", "北侧机库", ""],
    ["UGV", "UGV-01 无人农机车", "精准施肥 / 自主导航", "作业中", "72%", "1.2 km", "T09", "ugv"],
    ["QD", "QD-01 机器狗", "田间巡检 / 病害复核", "巡检中", "64%", "0.7 km", "T01", "dog"],
    ["IOT", "IoT 边缘网关", "49 路设备 / 5G 回传", "在线", "市电", "32 ms", "泵房", "iot"]
  ];
  return `
    <div class="fleet-summary"><div><b>8</b><small>装备总数</small></div><div><b>5</b><small>在线可用</small></div><div><b>2</b><small>任务执行</small></div></div>
    <div class="equipment-list">${cards.map((d, i) => `<article class="equipment-card"><div class="equipment-main"><span class="device-icon ${d[7]}">${d[0]}</span><div><h4>${d[1]}</h4><p>${d[2]}</p></div><span class="device-status ${i===1||i===2 ? "busy" : ""}">${d[3]}</span></div><div class="equipment-meta"><span>${d[0]==="IOT"?"供电":"电量"}<b>${d[4]}</b></span><span>${d[0]==="IOT"?"时延":"距任务点"}<b>${d[5]}</b></span><span>当前位置<b>${d[6]}</b></span>${d[0]!=="IOT" ? `<button class="mini-dispatch" data-device="${d[1].split(" ")[0]}">向该装备发布任务</button>` : ""}</div></article>`).join("")}</div>`;
}

function renderSidePanel() {
  const data = fieldData[currentField];
  $("#sideKicker").textContent = currentSection === "equipment" ? "FLEET · ONLINE" : `FIELD · ${currentField}`;
  $("#sideTitle").textContent = sectionMeta[currentSection][1];
  $("#sectionTitle").textContent = sectionMeta[currentSection][0];
  if (currentSection === "perception") sidePanel.innerHTML = perceptionPanel(data);
  if (currentSection === "diagnosis") sidePanel.innerHTML = diagnosisPanel(data);
  if (currentSection === "operations") sidePanel.innerHTML = operationsPanel(data);
  if (currentSection === "equipment") sidePanel.innerHTML = equipmentPanel();
  bindDynamicActions();
}

function switchSection(section) {
  currentSection = section;
  document.body.dataset.section = section;
  $$("[data-section]").forEach(button => {
    const active = button.dataset.section === section;
    button.classList.toggle("is-active", active);
    if (button.matches(".nav-item")) button.setAttribute("aria-pressed", active);
    if (button.matches(".stage-tab")) button.setAttribute("aria-selected", active);
  });
  renderSidePanel();
}

function selectField(field) {
  if (!fieldData[field]) throw new Error(`未知地块：${field}`);
  currentField = field;
  $$(".field-zone").forEach(zone => zone.classList.toggle("active", zone.dataset.field === field));
  renderSidePanel();
}

function bindDynamicActions() {
  $("#doseRange")?.addEventListener("input", event => { $("#doseValue").textContent = `${(event.target.value / 100).toFixed(2)} L/亩`; });
  $$(".segmented button").forEach(button => button.addEventListener("click", () => { $$(".segmented button").forEach(item => item.classList.remove("active")); button.classList.add("active"); }));
  $$("[data-action='diagnosis-dispatch'], [data-action='operation-dispatch']").forEach(button => button.addEventListener("click", openMission));
  $$(".mini-dispatch").forEach(button => button.addEventListener("click", () => openMission(button.dataset.device)));
}

function updateMapTransform() { mapScene.style.transform = `translate(${translate.x}px, ${translate.y}px) scale(${mapScale})`; }

function openMission(device) {
  const modal = $("#missionModal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  $("#missionField").value = [...$("#missionField").options].find(option => option.text.startsWith(currentField))?.value || $("#missionField").value;
  if (typeof device === "string") {
    const option = [...$("#missionDevice").options].find(item => item.text.startsWith(device));
    if (option) $("#missionDevice").value = option.value;
  }
  setTimeout(() => $("#missionField").focus(), 60);
}

function closeMission() {
  $("#missionModal").classList.remove("open");
  $("#missionModal").setAttribute("aria-hidden", "true");
}

function publishMission(details = {}) {
  const device = details.device || $("#missionDevice").value.split(" · ")[0];
  const field = details.field || $("#missionField").value.split(" · ")[0];
  const type = details.type || $("#missionType").value;
  mapScene.classList.add("show-route");
  $("#toast b").textContent = "任务已发布";
  $("#toast small").textContent = `指令已发送至 ${device} · ${field}`;
  $("#toast").classList.add("show");
  const feed = $("#activityFeed");
  feed.insertAdjacentHTML("afterbegin", `<article><span class="task-icon uav">NEW</span><div><b>${device} ${type}</b><small>${field} · 指令已接收，等待起航</small></div><em class="status-tag running">已下发</em></article>`);
  while (feed.children.length > 3) feed.lastElementChild.remove();
  closeMission();
  setTimeout(() => $("#toast").classList.remove("show"), 3200);
  return { taskId: `TASK-${Date.now().toString().slice(-6)}`, status: "dispatched", field, device, type };
}

function registerWebMCP() {
  const context = document.modelContext;
  if (!context?.registerTool) return;
  const signal = new AbortController().signal;
  const safeRegister = tool => Promise.resolve(context.registerTool(tool, { signal })).catch(() => {});
  safeRegister({ name: "read_field_status", title: "读取地块状态", description: "读取指定试验地块的实时感知与诊断摘要。", inputSchema: { type: "object", properties: { fieldId: { type: "string", enum: Object.keys(fieldData) } }, required: ["fieldId"], additionalProperties: false }, annotations: { readOnlyHint: true, untrustedContentHint: false }, execute(input) { if (!fieldData[input?.fieldId]) throw new Error("地块编号无效"); return { fieldId: input.fieldId, ...fieldData[input.fieldId] }; } });
  safeRegister({ name: "select_field", title: "选择地块", description: "在地图上选择地块并打开它的当前业务面板。", inputSchema: { type: "object", properties: { fieldId: { type: "string", enum: Object.keys(fieldData) }, section: { type: "string", enum: Object.keys(sectionMeta) } }, required: ["fieldId"], additionalProperties: false }, annotations: { readOnlyHint: false, untrustedContentHint: false }, execute(input) { selectField(input.fieldId); if (input.section) switchSection(input.section); return { selectedField: currentField, section: currentSection }; } });
  safeRegister({ name: "publish_operation_task", title: "发布作业任务", description: "向联网无人装备发布指定地块的作业任务，并在地图显示规划路径。", inputSchema: { type: "object", properties: { field: { type: "string", enum: Object.keys(fieldData) }, device: { type: "string", enum: ["UAV-02", "UGV-01", "QD-01"] }, type: { type: "string", enum: ["变量施药", "精准灌溉", "多光谱巡检", "病害复核"] } }, required: ["field", "device", "type"], additionalProperties: false }, annotations: { readOnlyHint: false, untrustedContentHint: false }, execute(input) { if (!fieldData[input?.field]) throw new Error("地块编号无效"); return publishMission(input); } });
}

$$('[data-section]').forEach(button => button.addEventListener("click", () => switchSection(button.dataset.section)));
$$('.field-zone').forEach(zone => zone.addEventListener("click", () => selectField(zone.dataset.field)));
$$('.chip').forEach(chip => chip.addEventListener("click", () => { $$(".chip").forEach(item => item.classList.remove("is-active")); chip.classList.add("is-active"); document.body.classList.toggle("alerts-only", chip.dataset.filter === "alert"); }));
$$('[data-layer-toggle]').forEach(input => input.addEventListener("change", () => {
  const layer = input.dataset.layerToggle;
  const targets = layer === "field" ? $$(".field-zone") : $$(`[data-layer='${layer}']`);
  targets.forEach(item => item.style.display = input.checked ? "" : "none");
  const checked = $$('[data-layer-toggle]:checked').length;
  $(".layer-title small").textContent = `${checked} / 4 已显示`;
}));

$("#zoomIn").addEventListener("click", () => { mapScale = clamp(mapScale + .18, .85, 2.1); updateMapTransform(); });
$("#zoomOut").addEventListener("click", () => { mapScale = clamp(mapScale - .18, .85, 2.1); updateMapTransform(); });
$("#resetMap").addEventListener("click", () => { mapScale = 1; translate = { x: 0, y: 0 }; updateMapTransform(); });
$("#mapViewport").addEventListener("wheel", event => { event.preventDefault(); mapScale = clamp(mapScale + (event.deltaY < 0 ? .12 : -.12), .85, 2.1); updateMapTransform(); }, { passive: false });
mapScene.addEventListener("pointerdown", event => { if (event.target.closest("button")) return; dragging = true; dragStart = { x: event.clientX - translate.x, y: event.clientY - translate.y }; mapScene.setPointerCapture(event.pointerId); });
mapScene.addEventListener("pointermove", event => { if (!dragging) return; translate = { x: event.clientX - dragStart.x, y: event.clientY - dragStart.y }; updateMapTransform(); });
mapScene.addEventListener("pointerup", () => { dragging = false; });

$("#globalDispatch").addEventListener("click", () => openMission());
$("#closeModal").addEventListener("click", closeMission);
$("#cancelModal").addEventListener("click", closeMission);
$("#missionModal").addEventListener("click", event => { if (event.target === $("#missionModal")) closeMission(); });
$("#missionForm").addEventListener("submit", event => { event.preventDefault(); publishMission(); });
$("#openQueue").addEventListener("click", () => { $("#toast b").textContent = "任务队列已同步"; $("#toast small").textContent = "当前 2 个任务执行中，1 个待处置"; $("#toast").classList.add("show"); setTimeout(() => $("#toast").classList.remove("show"), 2800); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMission(); });

updateClock();
setInterval(updateClock, 1000);
renderSidePanel();
registerWebMCP();
