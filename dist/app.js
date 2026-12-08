const fieldData = {
  T06: { crop: "中药材试验田", area: "35.13", score: 88, moisture: "28.6", temp: "22.8", humidity: "63", ec: "0.46", ndvi: "0.76", ndre: "0.61", disease: 18, water: 32, phenotype: { height: 82, lai: 4.2, coverage: 82, chlorophyll: 46.8, density: 42.6, uniformity: 91, yield: 482 }, advice: "长势均匀，局部轻度缺水。建议在今日 17:00 后对西南区域补灌 8–10 mm。" },
  T03: { crop: "玉米试验田", area: "46.20", score: 93, moisture: "33.4", temp: "23.1", humidity: "61", ec: "0.51", ndvi: "0.82", ndre: "0.68", disease: 12, water: 14, phenotype: { height: 186, lai: 5.1, coverage: 91, chlorophyll: 52.4, density: 5.8, uniformity: 94, yield: 618 }, advice: "冠层活力良好，未见显著病害斑块。保持当前水肥策略，3 天后复测。" },
  T02: { crop: "玉米试验田", area: "33.33", score: 71, moisture: "23.7", temp: "24.6", humidity: "56", ec: "0.43", ndvi: "0.64", ndre: "0.47", disease: 47, water: 68, phenotype: { height: 163, lai: 3.6, coverage: 67, chlorophyll: 39.6, density: 5.1, uniformity: 72, yield: 506 }, advice: "东侧发现疑似叶斑病与水分胁迫叠加区，建议派出 UAV-02 复核并生成变量施药处方。" },
  T01: { crop: "中药材试验田", area: "50.10", score: 86, moisture: "30.8", temp: "23.5", humidity: "60", ec: "0.48", ndvi: "0.74", ndre: "0.58", disease: 16, water: 26, phenotype: { height: 79, lai: 4.0, coverage: 84, chlorophyll: 45.2, density: 41.3, uniformity: 88, yield: 469 }, advice: "总体长势稳定，西北角群体密度稍低，建议下次巡航提高该区域影像分辨率。" },
  T09: { crop: "中药材试验田", area: "50.72", score: 81, moisture: "31.2", temp: "22.9", humidity: "64", ec: "0.57", ndvi: "0.69", ndre: "0.54", disease: 21, water: 18, phenotype: { height: 76, lai: 3.8, coverage: 79, chlorophyll: 43.1, density: 39.8, uniformity: 83, yield: 451 }, advice: "墒情适宜，土壤 EC 略高。建议减少下一轮追肥量 8%，并跟踪盐分变化。" },
  T14: { crop: "油菜试验田", area: "39.53", score: 67, moisture: "21.9", temp: "24.2", humidity: "54", ec: "0.41", ndvi: "0.58", ndre: "0.41", disease: 33, water: 76, phenotype: { height: 68, lai: 3.1, coverage: 61, chlorophyll: 37.4, density: 28.5, uniformity: 70, yield: 238 }, advice: "根区含水率持续低于阈值，已触发缺水预警。建议 2 小时内启动分区灌溉。" }
};

const recommendedDevice = { T06: "UAV-02", T03: "UAV-02", T02: "UAV-02", T01: "QD-01", T09: "UGV-01", T14: "UGV-01" };

const operationProfiles = {
  "UAV-02": { type: "变量施药", unit: "L/亩", base: 0.9, min: 0.6, max: 1.4, step: 0.01, speed: "5.8 m/s", range: "4.8 km", resolution: "2 m", path: "M12 18H108V34H12V50H108V66H12V82H108" },
  "UGV-01": { type: "变量追肥", unit: "kg/亩", base: 18, min: 12, max: 26, step: 0.5, speed: "5.2 km/h", range: "3.6 km", resolution: "1 m", path: "M12 15V84M34 15V84M56 15V84M78 15V84M100 15V84" },
  "QD-01": { type: "表型巡检", unit: "m 间距", base: 8, min: 4, max: 14, step: 1, speed: "1.4 m/s", range: "2.1 km", resolution: "20 点", path: "M12 74L28 22L45 68L62 18L79 70L108 24" }
};

const sectionMeta = {
  perception: ["多源感知总览", "地块实时感知"],
  diagnosis: ["农田状态诊断", "农田状态诊断"],
  operations: ["精准作业调度", "处方与路径规划"],
  equipment: ["装备协同管控", "智能装备支撑"],
  database: ["数据资源管理", "数据库管理"],
  models: ["模型资源管理", "模型库"],
  system: ["系统运行管理", "系统管理"]
};

let currentField = "T06";
let currentSection = "perception";
let currentDevice = recommendedDevice[currentField];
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

function sourceCard(code, label, value, detail, tone) {
  return `<article class="source-card ${tone}"><div class="source-head"><span>${code}</span><div><b>${label}</b><small>已同步 · 2 min</small></div><i></i></div><strong>${value}</strong><p>${detail}</p></article>`;
}

function perceptionPanel(data) {
  return `
    <div class="field-summary"><div><h3>${currentField} · ${data.crop}</h3><p>面积 ${data.area} 亩 · 数据更新于 2 分钟前</p></div><div class="health-score" style="background:conic-gradient(var(--green) 0 ${data.score}%,#1b332b ${data.score}%)"><span>${data.score}</span></div></div>
    <div class="section-label"><b>多源监测数据</b><small>四源时空配准完成</small></div>
    <div class="source-status-grid">
      ${sourceCard("MS", "多光谱", `NDVI ${data.ndvi}`, `NDRE ${data.ndre} · 5 波段`, "multispectral")}
      ${sourceCard("LiDAR", "激光雷达", `${data.phenotype.height} cm`, `株高 P90 · LAI ${data.phenotype.lai}`, "lidar")}
      ${sourceCard("RGB", "可见光影像", `${data.phenotype.coverage}%`, `冠层覆盖 · 2.4 cm GSD`, "rgb")}
      ${sourceCard("IoT", "地面物联网", `${data.moisture}%`, `根区含水率 · 24 节点`, "iot-source")}
    </div>
    <div class="fusion-strip"><span>数据融合质量</span><div><i style="width:94%"></i></div><b>94%</b></div>
    <div class="metrics-grid">
      ${metricCard("根区含水率", data.moisture, "%", Number(data.moisture) < 25 ? "低于阈值 2.1%" : "较昨日 +1.4%", Number(data.moisture) < 25)}
      ${metricCard("冠层温度", data.temp, "°C", "处于适宜区间")}
      ${metricCard("空气湿度", data.humidity, "%RH", "6h 波动 ±4%")}
      ${metricCard("土壤 EC", data.ec, "mS/cm", Number(data.ec) > .55 ? "建议持续关注" : "盐分水平正常", Number(data.ec) > .55)}
    </div>
    <div class="section-label"><b>数据采集链路</b><small>6 类设备在线</small></div>
    <div class="sensor-list">
      <div class="sensor-row"><b>UAV-MS 多光谱载荷</b><span>0.08 m</span><em>已同步</em></div>
      <div class="sensor-row"><b>UAV-LS 激光雷达</b><span>240 pts/m²</span><em>已同步</em></div>
      <div class="sensor-row"><b>UAV-RGB 可见光相机</b><span>2.4 cm</span><em>已同步</em></div>
      <div class="sensor-row"><b>土壤 / 气象 / 虫情节点</b><span>31 台</span><em class="${data.disease > 35 ? "warn" : ""}">${data.disease > 35 ? "1 项关注" : "在线"}</em></div>
    </div>`;
}

function cropHealthDiagnosis(data) {
  return `
    <div class="field-summary"><div><h3>${currentField} · ${data.crop}</h3><p>多光谱 + LiDAR + RGB + 环境融合诊断</p></div><div class="health-score" style="background:conic-gradient(${data.score < 75 ? "var(--orange)" : "var(--green)"} 0 ${data.score}%,#1b332b ${data.score}%)"><span>${data.score}</span></div></div>
    <div class="section-label"><b>作物表型信息</b><small>表型模型 V4.2</small></div>
    <div class="phenotype-dashboard">
      <article><span>株高 P90<em>LiDAR</em></span><b>${data.phenotype.height}<small> cm</small></b><i style="--p:${Math.min(data.phenotype.height / 2, 96)}%"></i></article>
      <article><span>叶面积指数<em>LiDAR+MS</em></span><b>${data.phenotype.lai}<small> LAI</small></b><i style="--p:${data.phenotype.lai * 17}%"></i></article>
      <article><span>冠层覆盖度<em>RGB</em></span><b>${data.phenotype.coverage}<small>%</small></b><i style="--p:${data.phenotype.coverage}%"></i></article>
      <article><span>叶绿素 SPAD<em>多光谱</em></span><b>${data.phenotype.chlorophyll}<small></small></b><i style="--p:${Math.min(data.phenotype.chlorophyll * 1.7, 96)}%"></i></article>
      <article><span>群体密度<em>RGB</em></span><b>${data.phenotype.density}<small> 株/㎡</small></b><i style="--p:${Math.min(data.phenotype.density * 2, 96)}%"></i></article>
      <article><span>预测产量<em>融合</em></span><b>${data.phenotype.yield}<small> kg/亩</small></b><i style="--p:${Math.min(data.phenotype.yield / 6.5, 96)}%"></i></article>
    </div>
    <div class="phenotype-summary"><span><i></i>长势均匀度</span><b>${data.phenotype.uniformity}%</b><small>较上期 ${data.score > 80 ? "+2.8%" : "-3.4%"}</small></div>
    <div class="section-label"><b>风险识别</b><small>模型置信度 92.4%</small></div>
    <div class="risk-list">
      <div class="diagnosis-card"><div class="risk-head"><b>叶斑病风险</b><span class="${data.disease < 25 ? "low" : ""}">${data.disease < 25 ? "低" : data.disease < 45 ? "中" : "偏高"} · ${data.disease}%</span></div><div class="risk-bar"><i style="--risk:${data.disease}%"></i></div><p>依据叶色异常斑块、近 72h 湿度与虫情数据综合判断。</p></div>
      <div class="diagnosis-card"><div class="risk-head"><b>水分胁迫</b><span class="${data.water < 30 ? "low" : ""}">${data.water < 30 ? "正常" : data.water < 60 ? "轻度" : "预警"} · ${data.water}%</span></div><div class="risk-bar"><i style="--risk:${data.water}%"></i></div><p>依据冠层温度、根区含水率与蒸散估算结果综合判断。</p></div>
    </div>
    <div class="advice-box"><b>诊断建议</b><p>${data.advice}</p></div>
    <button class="dispatch-button" data-action="diagnosis-dispatch">基于诊断生成作业方案 →</button>`;
}

function diagnosisPanel(data) {
  return cropHealthDiagnosis(data);
}

function prescriptionCells(field, device) {
  const seed = field.charCodeAt(1) + device.charCodeAt(0);
  return Array.from({ length: 84 }, (_, index) => {
    const level = ((index * 7 + seed + Math.floor(index / 12) * 3) % 5) + 1;
    return `<i class="dose-${level}" title="网格 ${index + 1} · 等级 ${level}"></i>`;
  }).join("");
}

function deviceIcon(type) {
  if (type === "UAV") return `<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M18 12h12l4 5-4 5H18l-4-5 4-5Z"/><path d="M18 15 8 8M30 15l10-7M18 20 8 5M30 20l10 5"/><circle cx="7" cy="7" r="5"/><circle cx="41" cy="7" r="5"/><circle cx="7" cy="26" r="5"/><circle cx="41" cy="26" r="5"/></svg>`;
  if (type === "UGV") return `<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M7 20h31l5 5H5l2-5Z"/><path d="M13 20V10h19l6 10M26 10V5h5"/><circle cx="13" cy="26" r="4"/><circle cx="35" cy="26" r="4"/><path d="M31 5h5"/></svg>`;
  if (type === "QD") return `<svg viewBox="0 0 48 32" aria-hidden="true"><rect x="12" y="9" width="23" height="13" rx="4"/><path d="m14 20-5 8M21 21l-2 8M30 21l2 8M35 19l6 7M35 12l6-3v8h-6"/><circle cx="39" cy="12" r="1"/></svg>`;
  return `<svg viewBox="0 0 48 32" aria-hidden="true"><rect x="12" y="7" width="24" height="20" rx="4"/><path d="M24 7V2M18 12h12M18 17h12M18 22h7M8 7a6 6 0 0 1 6-6M40 7a6 6 0 0 0-6-6"/><circle cx="31" cy="22" r="2"/></svg>`;
}

function activityVisual(type, label) {
  if (type === "MODEL") return `<span class="task-visual model-task"><svg viewBox="0 0 64 46" aria-hidden="true"><path class="scene-line" d="M5 38 32 24l27 14M12 33V18l20-10 21 10v15M12 18l20 11 21-11M32 29V8"/><path class="route" d="M7 9h48m0 0-7-5m7 5-7 5"/><circle cx="20" cy="23" r="2"/><circle cx="43" cy="23" r="2"/></svg><b>${label}</b></span>`;
  const tone = type === "UGV" ? "ugv" : type === "QD" ? "dog" : type === "IOT" ? "iot" : "uav";
  return `<span class="task-visual ${tone}">${deviceIcon(type)}<b>${label}</b></span>`;
}

function operationsPanel(data) {
  const profile = operationProfiles[currentDevice];
  const adjustedBase = currentDevice === "UAV-02" ? (data.disease > 35 ? 1.18 : profile.base) : currentDevice === "UGV-01" ? (Number(data.ec) > .55 ? 15.5 : profile.base) : profile.base;
  return `
    <div class="field-summary"><div><h3>${currentField} · ${profile.type}</h3><p>${data.crop} · ${data.area} 亩 · 处方版本 P-${currentField}-04</p></div><div class="health-score" style="background:conic-gradient(var(--cyan) 0 96%,#1b332b 96%)"><span>96</span></div></div>
    <div class="section-label"><b>选择执行装备</b><small>按地块适配</small></div>
    <div class="device-chooser">
      ${["UAV-02","UGV-01","QD-01"].map(id => { const type = id.split("-")[0]; return `<button class="device-choice ${currentDevice === id ? "active" : ""}" data-device-choice="${id}"><span>${deviceIcon(type)}</span><b>${id}</b><small>${operationProfiles[id].type}${recommendedDevice[currentField] === id ? " · 推荐" : ""}</small></button>`; }).join("")}
    </div>
    <div class="section-label"><b>${currentField} 精细空间处方</b><small>${profile.resolution} 网格</small></div>
    <div class="precision-prescription ${currentDevice.toLowerCase().replace("-","")}">
      <div class="prescription-grid">${prescriptionCells(currentField,currentDevice)}</div>
      <svg class="operation-route" viewBox="0 0 120 96" preserveAspectRatio="none"><path d="${profile.path}"/><circle cx="12" cy="${currentDevice === "UAV-02" ? 18 : currentDevice === "UGV-01" ? 15 : 74}" r="3"/><circle class="route-destination" cx="${currentDevice === "UGV-01" ? 100 : 108}" cy="${currentDevice === "UAV-02" ? 82 : currentDevice === "UGV-01" ? 84 : 24}" r="3"/></svg>
      <div class="prescription-badge"><b>${currentDevice}</b><span>${profile.type}</span></div>
    </div>
    <div class="dose-legend"><span><i class="dose-1"></i>低</span><span><i class="dose-2"></i></span><span><i class="dose-3"></i>标准</span><span><i class="dose-4"></i></span><span><i class="dose-5"></i>高</span></div>
    <div class="operation-card">
      <div class="card-title"><b>装备作业参数</b><small>AI 推荐 · 可调整</small></div>
      <div class="setting-row"><label><span>${currentDevice === "UAV-02" ? "基准施药量" : currentDevice === "UGV-01" ? "目标施肥量" : "采样间距"}</span><b id="doseValue">${adjustedBase.toFixed(currentDevice === "UAV-02" ? 2 : 1)} ${profile.unit}</b></label><input id="doseRange" type="range" min="${profile.min}" max="${profile.max}" step="${profile.step}" value="${adjustedBase}" aria-label="调整作业参数" data-unit="${profile.unit}" /></div>
      <div class="operation-facts"><span>规划里程<b>${profile.range}</b></span><span>作业速度<b>${profile.speed}</b></span><span>预计完成<b>${currentDevice === "QD-01" ? "46 min" : "32 min"}</b></span></div>
    </div>
    <button class="dispatch-button" data-action="operation-dispatch">将 ${currentField} 处方下发至 ${currentDevice} →</button>`;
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
    <div class="equipment-list">${cards.map((d, i) => `<article class="equipment-card"><div class="equipment-main"><span class="device-icon ${d[7]}">${deviceIcon(d[0])}</span><div><h4>${d[1]}</h4><p>${d[2]}</p></div><span class="device-status ${i===1||i===2 ? "busy" : ""}">${d[3]}</span></div><div class="equipment-meta"><span>${d[0]==="IOT"?"供电":"电量"}<b>${d[4]}</b></span><span>${d[0]==="IOT"?"时延":"距任务点"}<b>${d[5]}</b></span><span>当前位置<b>${d[6]}</b></span>${d[0]!=="IOT" ? `<button class="mini-dispatch" data-device="${d[1].split(" ")[0]}">向该装备发布任务</button>` : ""}</div></article>`).join("")}</div>`;
}


function resourceIcon(kind) {
  if (kind === "db") return `<svg viewBox="0 0 48 32" aria-hidden="true"><ellipse cx="24" cy="8" rx="12" ry="5"/><path d="M12 8v16c0 2.8 5.4 5 12 5s12-2.2 12-5V8"/><path d="M12 16c0 2.8 5.4 5 12 5s12-2.2 12-5"/></svg>`;
  if (kind === "model") return `<svg viewBox="0 0 48 32" aria-hidden="true"><path d="m24 2 15 8-15 8-15-8 15-8Z"/><path d="m9 17 15 8 15-8"/><path d="m9 23 15 8 15-8"/></svg>`;
  return `<svg viewBox="0 0 48 32" aria-hidden="true"><circle cx="24" cy="11" r="6"/><path d="M10 29c1.5-6 6.5-9 14-9s12.5 3 14 9"/><circle cx="38" cy="7" r="2.5"/></svg>`;
}

function databasePanel() {
  const rows = [
    ["plots", "地块表", "6 条", "空间表 · 已建索引", "正常"],
    ["sensor_readings", "监测数据表", "12.4 万条", "按监测时间分区", "正常"],
    ["tasks", "作业任务表", "328 条", "处方与执行记录", "正常"],
    ["imagery", "影像元数据表", "1,206 条", "关联 OSS 对象", "同步中"]
  ];
  return `
    <div class="fleet-summary"><div><b>18</b><small>数据表</small></div><div><b>4.2 TB</b><small>存储占用</small></div><div><b>99.9%</b><small>可用性</small></div></div>
    <div class="section-label"><b>核心数据表</b><small>PostgreSQL · PostGIS</small></div>
    <div class="equipment-list">${rows.map(r => `<article class="equipment-card"><div class="equipment-main"><span class="device-icon iot">${resourceIcon("db")}</span><div><h4>${r[1]}</h4><p>${r[0]} · ${r[3]}</p></div><span class="device-status ${r[4] === "正常" ? "" : "busy"}">${r[4]}</span></div><div class="equipment-meta"><span>记录数<b>${r[2]}</b></span><span>状态<b>${r[4]}</b></span></div></article>`).join("")}</div>
    <div class="advice-box"><b>同步策略</b><p>每日 03:00 全量备份，变更数据每 5 分钟增量写入；备份文件保留 7 天。</p></div>
    <button class="dispatch-button" data-module-action="数据库备份任务已创建">执行数据库备份 →</button>`;
}

function modelsPanel() {
  const rows = [
    ["作物长势评估", "LongGrowth v2.4", "准确率 94.2%", "在线"],
    ["叶斑病识别", "LeafSpot v1.8", "准确率 91.5%", "在线"],
    ["需水预测", "WaterDemand v3.1", "RMSE 0.18", "训练中"],
    ["三维重建", "3DGS v1.2", "PSNR 31.8 dB", "在线"]
  ];
  return `
    <div class="fleet-summary"><div><b>12</b><small>模型总数</small></div><div><b>8</b><small>在线服务</small></div><div><b>1</b><small>训练中</small></div></div>
    <div class="section-label"><b>业务模型</b><small>推理服务 · GPU 集群</small></div>
    <div class="equipment-list">${rows.map(r => `<article class="equipment-card"><div class="equipment-main"><span class="device-icon">${resourceIcon("model")}</span><div><h4>${r[0]}</h4><p>${r[1]} · ${r[2]}</p></div><span class="device-status ${r[3] === "在线" ? "" : "busy"}">${r[3]}</span></div><div class="equipment-meta"><span>版本<b>${r[1].split(" ").pop()}</b></span><span>指标<b>${r[2]}</b></span></div></article>`).join("")}</div>
    <div class="advice-box"><b>模型更新</b><p>本周计划上线叶斑病识别 v1.9，需完成 2,400 张标注样本复核与 A/B 验证。</p></div>
    <button class="dispatch-button" data-module-action="模型训练任务已提交">提交模型训练任务 →</button>`;
}

function systemPanel() {
  const rows = [
    ["用户与权限", "26 个账号 · 5 类角色", "角色权限已同步", "正常"],
    ["数据备份", "每日 03:00 · 保留 7 天", "最近备份 03:00 成功", "正常"],
    ["接口网关", "QPS 128 · 平均时延 32 ms", "限流与鉴权已启用", "正常"],
    ["操作日志", "今日 1,284 条", "审计日志留存 180 天", "正常"]
  ];
  return `
    <div class="fleet-summary"><div><b>26</b><small>系统用户</small></div><div><b>5</b><small>角色权限</small></div><div><b>2</b><small>待处理告警</small></div></div>
    <div class="section-label"><b>系统运行</b><small>账号 · 备份 · 网关 · 日志</small></div>
    <div class="equipment-list">${rows.map(r => `<article class="equipment-card"><div class="equipment-main"><span class="device-icon iot">${resourceIcon("user")}</span><div><h4>${r[0]}</h4><p>${r[1]}</p></div><span class="device-status">${r[3]}</span></div><div class="equipment-meta"><span>状态<b>${r[2]}</b></span></div></article>`).join("")}</div>
    <div class="advice-box"><b>安全提示</b><p>建议每 90 天轮换一次接口密钥，并为管理员账号开启双因素认证。</p></div>
    <button class="dispatch-button" data-module-action="系统设置已打开">打开系统设置 →</button>`;
}

function renderSidePanel() {
  const data = fieldData[currentField];
  const kickerMap = { equipment: "FLEET · ONLINE", database: "DATA · STORAGE", models: "MODELS · REGISTRY", system: "SYSTEM · ADMIN" };
  $("#sideKicker").textContent = kickerMap[currentSection] || `FIELD · ${currentField}`;
  $("#sideTitle").textContent = sectionMeta[currentSection][1];
  $("#sectionTitle").textContent = sectionMeta[currentSection][0];
  const statusMap = { perception: "实时", diagnosis: "实时", operations: "实时", equipment: "在线", database: "已同步", models: "在线", system: "运行中" };
  $("#workspaceStatus").textContent = `· ${statusMap[currentSection] || "实时"}`;
  if (currentSection === "perception") sidePanel.innerHTML = perceptionPanel(data);
  if (currentSection === "diagnosis") sidePanel.innerHTML = diagnosisPanel(data);
  if (currentSection === "operations") sidePanel.innerHTML = operationsPanel(data);
  if (currentSection === "equipment") sidePanel.innerHTML = equipmentPanel();
  if (currentSection === "database") sidePanel.innerHTML = databasePanel();
  if (currentSection === "models") sidePanel.innerHTML = modelsPanel();
  if (currentSection === "system") sidePanel.innerHTML = systemPanel();
  bindDynamicActions();
}

function switchSection(section) {
  if (section === "operations" && currentSection !== "operations") currentDevice = recommendedDevice[currentField];
  currentSection = section;
  document.body.dataset.section = section;
  $$("[data-section]").forEach(button => {
    const active = button.dataset.section === section;
    button.classList.toggle("is-active", active);
    if (button.matches(".nav-item, .top-tab, .rail-item")) button.setAttribute("aria-pressed", active);
    if (button.matches(".stage-tab, .module-rail button")) button.setAttribute("aria-selected", active);
  });
  renderSidePanel();
}

function selectField(field) {
  if (!fieldData[field]) throw new Error(`未知地块：${field}`);
  currentField = field;
  if (currentSection === "operations") currentDevice = recommendedDevice[field];
  $$(".field-zone").forEach(zone => zone.classList.toggle("active", zone.dataset.field === field));
  renderSidePanel();
}

function bindDynamicActions() {
  $("#doseRange")?.addEventListener("input", event => {
    const decimals = currentDevice === "UAV-02" ? 2 : 1;
    $("#doseValue").textContent = `${Number(event.target.value).toFixed(decimals)} ${event.target.dataset.unit}`;
  });
  $$('[data-device-choice]').forEach(button => button.addEventListener("click", () => { currentDevice = button.dataset.deviceChoice; renderSidePanel(); }));
  $$(".segmented button").forEach(button => button.addEventListener("click", () => { $$(".segmented button").forEach(item => item.classList.remove("active")); button.classList.add("active"); }));
  $$("[data-action='diagnosis-dispatch'], [data-action='operation-dispatch']").forEach(button => button.addEventListener("click", () => openMission(currentSection === "operations" ? currentDevice : recommendedDevice[currentField])));
  $$("[data-module-action]").forEach(button => button.addEventListener("click", () => {
    $("#toast b").textContent = button.dataset.moduleAction;
    $("#toast small").textContent = "操作已提交，后台处理中";
    $("#toast").classList.add("show");
    setTimeout(() => $("#toast").classList.remove("show"), 3000);
  }));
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
    if (operationProfiles[device]) $("#missionType").value = operationProfiles[device].type;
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
  feed?.insertAdjacentHTML("afterbegin", `<article>${activityVisual(device.split("-")[0], "新任务")}<div><b>${device} ${type}</b><small>${field} · 指令已接收，等待起航</small></div><em class="status-tag running">已下发</em><div class="task-meta"><span>进度<b>6%</b></span><span>校核<b>通过</b></span><span>队列<b>#1</b></span></div><div class="task-progress"><i style="--task-progress:6%"></i></div></article>`);
  while (feed && feed.children.length > 4) feed.lastElementChild.remove();
  closeMission();
  setTimeout(() => $("#toast").classList.remove("show"), 3200);
  return { taskId: `TASK-${Date.now().toString().slice(-6)}`, status: "dispatched", field, device, type };
}

function registerWebMCP() {
  const context = document.modelContext;
  if (!context?.registerTool) return;
  const signal = new AbortController().signal;
  const safeRegister = tool => Promise.resolve(context.registerTool(tool, { signal })).catch(() => {});
  safeRegister({ name: "read_field_status", title: "读取地块状态", description: "读取指定试验地块的实时感知与作物健康诊断摘要。", inputSchema: { type: "object", properties: { fieldId: { type: "string", enum: Object.keys(fieldData) } }, required: ["fieldId"], additionalProperties: false }, annotations: { readOnlyHint: true, untrustedContentHint: false }, execute(input) { if (!fieldData[input?.fieldId]) throw new Error("地块编号无效"); return { fieldId: input.fieldId, ...fieldData[input.fieldId] }; } });
  safeRegister({ name: "select_field", title: "选择地块", description: "在地图上选择地块并打开它的当前业务面板。", inputSchema: { type: "object", properties: { fieldId: { type: "string", enum: Object.keys(fieldData) }, section: { type: "string", enum: Object.keys(sectionMeta) } }, required: ["fieldId"], additionalProperties: false }, annotations: { readOnlyHint: false, untrustedContentHint: false }, execute(input) { selectField(input.fieldId); if (input.section) switchSection(input.section); return { selectedField: currentField, section: currentSection }; } });
  safeRegister({ name: "publish_operation_task", title: "发布作业任务", description: "向联网无人装备发布指定地块的作业任务，并在地图显示规划路径。", inputSchema: { type: "object", properties: { field: { type: "string", enum: Object.keys(fieldData) }, device: { type: "string", enum: ["UAV-02", "UGV-01", "QD-01"] }, type: { type: "string", enum: ["变量施药", "变量追肥", "分区灌溉", "多光谱巡检", "表型巡检", "病害复核"] } }, required: ["field", "device", "type"], additionalProperties: false }, annotations: { readOnlyHint: false, untrustedContentHint: false }, execute(input) { if (!fieldData[input?.field]) throw new Error("地块编号无效"); return publishMission(input); } });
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
const regionInfo = {
  "辽阳试验基地": "面向经济作物育种与智慧农业验证，集成多源遥感、田间物联和无人装备协同作业。",
  "本溪试验基地": "面向中药材与特色经济作物试验示范，集成多源遥感、田间物联和无人装备协同作业。"
};

function closeRegionMenu() {
  $("#regionDropdown")?.classList.remove("open");
  $("#regionButton")?.setAttribute("aria-expanded", "false");
}

$("#regionButton")?.addEventListener("click", event => {
  event.stopPropagation();
  const open = $("#regionDropdown").classList.toggle("open");
  $("#regionButton").setAttribute("aria-expanded", String(open));
});

$$(".rail-menu-item").forEach(item => item.addEventListener("click", () => {
  $$(".rail-menu-item").forEach(option => {
    const active = option === item;
    option.classList.toggle("is-active", active);
    option.setAttribute("aria-selected", String(active));
  });
  const name = item.dataset.region;
  $("#regionName").textContent = name;
  if (regionInfo[name]) $("#regionBrief").textContent = regionInfo[name];
  closeRegionMenu();
  $("#toast b").textContent = "研究区域已切换";
  $("#toast small").textContent = `当前：${name}`;
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), 2600);
}));

document.addEventListener("click", event => {
  if (!$("#regionDropdown")?.contains(event.target)) closeRegionMenu();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeRegionMenu();
});
const ACCOUNTS = [
  { user: "admin", pass: "LNjzs123" },
  { user: "admin2", pass: "LNjzs123" }
];
const AUTH_KEY = "smartfarm.auth";
const loginGate = $("#loginGate");
const loginForm = $("#loginForm");
const accountMenu = $("#accountMenu");

function currentUser() {
  return sessionStorage.getItem(AUTH_KEY) || "";
}

function isAuthed() {
  return ACCOUNTS.some(account => account.user === currentUser());
}

function closeAccountMenu() {
  accountMenu.classList.remove("open");
  $("#loginButton").setAttribute("aria-expanded", "false");
}

function applyAuth(authed) {
  loginGate.classList.toggle("is-hidden", authed);
  document.body.classList.toggle("login-open", !authed);
  closeAccountMenu();
  const name = currentUser();
  $("#loginLabel").textContent = authed ? name : "用户登录";
  $("#loginButton").setAttribute("aria-label", authed ? `当前用户 ${name}` : "用户登录");
  $("#accountName").textContent = name || "未登录";
  if (!authed) {
    $("#loginError").textContent = "";
    setTimeout(() => $("#loginUser").focus(), 60);
  }
}

function toast(title, detail, ms = 2800) {
  $("#toast b").textContent = title;
  $("#toast small").textContent = detail;
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), ms);
}

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const user = $("#loginUser").value.trim();
  const pass = $("#loginPass").value;
  const account = ACCOUNTS.find(item => item.user === user && item.pass === pass);
  if (account) {
    sessionStorage.setItem(AUTH_KEY, account.user);
    $("#loginPass").value = "";
    applyAuth(true);
    toast("登录成功", `欢迎，${account.user}`);
  } else {
    $("#loginError").textContent = "账号或密码错误，请重试";
    loginGate.classList.add("shake");
    setTimeout(() => loginGate.classList.remove("shake"), 320);
    $("#loginPass").select();
  }
});

$("#loginButton").addEventListener("click", event => {
  if (!isAuthed()) {
    applyAuth(false);
    return;
  }
  event.stopPropagation();
  const open = accountMenu.classList.toggle("open");
  $("#loginButton").setAttribute("aria-expanded", String(open));
});

$$("[data-account-action]").forEach(button => button.addEventListener("click", () => {
  const action = button.dataset.accountAction;
  sessionStorage.removeItem(AUTH_KEY);
  applyAuth(false);
  if (action === "switch") {
    $("#loginUser").value = "";
    $("#loginPass").value = "";
    setTimeout(() => $("#loginUser").focus(), 80);
    toast("切换账户", "请使用其他账户登录");
  } else {
    toast("已退出登录", "请重新登录后继续使用");
  }
}));

document.addEventListener("click", event => {
  if (!accountMenu.contains(event.target)) closeAccountMenu();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeAccountMenu();
});

$(".avatar").addEventListener("click", () => {
  if (!isAuthed()) { applyAuth(false); return; }
  sessionStorage.removeItem(AUTH_KEY);
  applyAuth(false);
  toast("已退出登录", "请重新登录后继续使用");
});

applyAuth(isAuthed());
$("#fullscreenButton").addEventListener("click", async () => {
  if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
  else await document.exitFullscreen?.();
});
document.addEventListener("fullscreenchange", () => {
  const active = Boolean(document.fullscreenElement);
  $("#fullscreenButton span").textContent = active ? "退出全屏" : "全屏";
  $("#fullscreenButton").setAttribute("aria-label", active ? "退出全屏" : "进入全屏");
});
$("#closeModal").addEventListener("click", closeMission);
$("#cancelModal").addEventListener("click", closeMission);
$("#missionModal").addEventListener("click", event => { if (event.target === $("#missionModal")) closeMission(); });
$("#missionForm").addEventListener("submit", event => { event.preventDefault(); publishMission(); });
$("#openQueue")?.addEventListener("click", () => { $("#toast b").textContent = "任务队列已同步"; $("#toast small").textContent = "当前 3 个任务执行中，1 个待处置"; $("#toast").classList.add("show"); setTimeout(() => $("#toast").classList.remove("show"), 2800); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMission(); });

const forecastDemo = [
  ["今天", "晴", 1, -8],
  ["明天", "多云", 0, -7],
  ["周三", "小雪", -2, -9],
  ["周四", "晴", -1, -10],
  ["周五", "晴", 0, -8],
  ["周六", "多云", 2, -6],
  ["周日", "阴", 1, -7]
];

function renderForecast(days = forecastDemo) {
  const host = $("#weatherForecast");
  if (!host) return;
  host.innerHTML = `<div class="forecast-days">${days.map(d => `<div class="forecast-day"><small>${d[0]}</small>${weatherIconHtml(d[4], d[1], 22)}<b>${d[1]}</b><span>${d[2]}°</span><em>${d[3]}°</em></div>`).join("")}</div>`;
}

function weatherIconHtml(icon, text = "", size = 16) {
  const code = Number(icon) || 0;
  const label = String(text);
  let kind = "cloud";
  let body = `<path d="M7 18a4 4 0 1 1 1-7.9A5 5 0 0 1 18 12a3 3 0 0 1-1 6H7Z"/>`;
  if ((code >= 400 && code < 500) || /雪/.test(label)) {
    kind = "snow";
    body = `<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M12 3l-2 2M12 3l2 2M12 21l-2-2M12 21l2-2"/>`;
  } else if ((code >= 300 && code < 400) || /雨/.test(label)) {
    kind = "rain";
    body = `<path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1-1 6H7Z"/><path d="M8 19l-1 1.5M12 19l-1 1.5M16 19l-1 1.5"/>`;
  } else if (code === 100 || code === 150 || /^晴$/.test(label)) {
    kind = "sun";
    body = `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>`;
  }
  return `<svg class="forecast-icon wi-${kind}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

function forecastRow(day, index) {
  let label = index === 0 ? "今天" : index === 1 ? "明天" : "";
  if (!label) {
    const date = new Date(`${day.date}T00:00:00`);
    label = Number.isNaN(date.getTime()) ? String(day.date || "").slice(5) : `周${"日一二三四五六"[date.getDay()]}`;
  }
  return [label, day.text || "", day.temp_max ?? "--", day.temp_min ?? "--", day.icon];
}

function workAdvice(now, today) {
  const text = `${now?.text || ""} ${today?.text || ""}`;
  const temp = Number(now?.temp);
  const wind = Number(String(now?.wind_scale || "").replace(/[^\d]/g, ""));
  const hour = new Date().getHours();
  if (/雨|雪|雷|雾|霾|沙尘/.test(text)) return "不宜作业";
  if (Number.isFinite(temp) && (temp < 5 || temp > 35)) return "不宜作业";
  if (Number.isFinite(wind) && wind >= 6) return "不宜作业";
  if (hour >= 20 || hour < 6) return "夜间不宜作业";
  return "适宜作业";
}

async function loadVisits() {
  const counted = sessionStorage.getItem("smartfarm.visited");
  try {
    const res = await fetch(`/api/visits${counted ? "?hit=false" : ""}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    $("#visitCount").textContent = Number(data.count).toLocaleString("zh-CN");
    if (!counted) sessionStorage.setItem("smartfarm.visited", "1");
  } catch (err) {
    console.warn("访问量接口不可用", err);
    $("#visitCount").textContent = "—";
  }
}

async function loadWeather() {
  try {
    const res = await fetch("/api/weather", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.now) {
      $("#weatherTemp").textContent = `${data.now.temp}°C`;
      $("#weatherIcon").innerHTML = weatherIconHtml(data.now.icon, data.now.text, 26);
      const today = Array.isArray(data.daily) && data.daily.length ? data.daily[0] : null;
      const dayNote = today?.text && today.text !== data.now.text ? `今日${today.text}` : "";
      $("#weatherDesc").textContent = [`${data.now.wind_dir} ${data.now.wind_scale}级`, data.now.text, dayNote, workAdvice(data.now, today)].filter(Boolean).join(" · ");
    }
    if (Array.isArray(data.daily) && data.daily.length) {
      renderForecast(data.daily.map(forecastRow));
    }
  } catch (err) {
    console.warn("天气接口不可用，沿用演示数据", err);
  }
}

renderForecast();
loadWeather();
setInterval(loadWeather, 10 * 60 * 1000);
loadVisits();

function updateUiScale() {
  const scale = Math.max(1, Math.min(window.innerWidth / 1600, window.innerHeight / 1000));
  document.documentElement.style.setProperty("--ui-scale", scale.toFixed(3));
  document.body.classList.toggle("ui-scaled", scale > 1.001);
}

window.addEventListener("resize", updateUiScale);
document.addEventListener("fullscreenchange", updateUiScale);
updateUiScale();

updateClock();
setInterval(updateClock, 1000);
renderSidePanel();
registerWebMCP();
