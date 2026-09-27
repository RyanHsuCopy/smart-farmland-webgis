const fieldData = {
  T06: { crop: "小麦试验田", area: "35.13", score: 88, moisture: "28.6", temp: "22.8", humidity: "63", ec: "0.46", ndvi: "0.76", ndre: "0.61", disease: 18, water: 32, phenotype: { height: 82, lai: 4.2, coverage: 82, chlorophyll: 46.8, density: 42.6, uniformity: 91, yield: 482 }, advice: "长势均匀，局部轻度缺水。建议在今日 17:00 后对西南区域补灌 8–10 mm。" },
  T03: { crop: "玉米试验田", area: "46.20", score: 93, moisture: "33.4", temp: "23.1", humidity: "61", ec: "0.51", ndvi: "0.82", ndre: "0.68", disease: 12, water: 14, phenotype: { height: 186, lai: 5.1, coverage: 91, chlorophyll: 52.4, density: 5.8, uniformity: 94, yield: 618 }, advice: "冠层活力良好，未见显著病害斑块。保持当前水肥策略，3 天后复测。" },
  T02: { crop: "玉米试验田", area: "33.33", score: 71, moisture: "23.7", temp: "24.6", humidity: "56", ec: "0.43", ndvi: "0.64", ndre: "0.47", disease: 47, water: 68, phenotype: { height: 163, lai: 3.6, coverage: 67, chlorophyll: 39.6, density: 5.1, uniformity: 72, yield: 506 }, advice: "东侧发现疑似叶斑病与水分胁迫叠加区，建议派出 UAV-02 复核并生成变量施药处方。" },
  T01: { crop: "小麦试验田", area: "50.10", score: 86, moisture: "30.8", temp: "23.5", humidity: "60", ec: "0.48", ndvi: "0.74", ndre: "0.58", disease: 16, water: 26, phenotype: { height: 79, lai: 4.0, coverage: 84, chlorophyll: 45.2, density: 41.3, uniformity: 88, yield: 469 }, advice: "总体长势稳定，西北角群体密度稍低，建议下次巡航提高该区域影像分辨率。" },
  T09: { crop: "小麦试验田", area: "50.72", score: 81, moisture: "31.2", temp: "22.9", humidity: "64", ec: "0.57", ndvi: "0.69", ndre: "0.54", disease: 21, water: 18, phenotype: { height: 76, lai: 3.8, coverage: 79, chlorophyll: 43.1, density: 39.8, uniformity: 83, yield: 451 }, advice: "墒情适宜，土壤 EC 略高。建议减少下一轮追肥量 8%，并跟踪盐分变化。" },
  T14: { crop: "油菜试验田", area: "39.53", score: 67, moisture: "21.9", temp: "24.2", humidity: "54", ec: "0.41", ndvi: "0.58", ndre: "0.41", disease: 33, water: 76, phenotype: { height: 68, lai: 3.1, coverage: 61, chlorophyll: 37.4, density: 28.5, uniformity: 70, yield: 238 }, advice: "根区含水率持续低于阈值，已触发缺水预警。建议 2 小时内启动分区灌溉。" }
};

const constructionData = {
  T06: { score: 91, grade: "优", flatness: 1.8, plough: 32, irrigation: 96, road: 94, facility: "22 / 23", drainage: 92, boundary: 98, acceptance: 89, issues: 1, issue: "西南支渠局部淤积", location: "西南侧 K0+180", severity: "关注", progress: 72, owner: "田间工程组", deadline: "09-29 18:00" },
  T03: { score: 94, grade: "优", flatness: 1.4, plough: 34, irrigation: 98, road: 96, facility: "23 / 23", drainage: 96, boundary: 99, acceptance: 93, issues: 0, issue: "本期未发现建设质量缺陷", location: "全地块覆盖巡检", severity: "正常", progress: 100, owner: "质量巡检组", deadline: "已闭环" },
  T02: { score: 76, grade: "中", flatness: 3.9, plough: 25, irrigation: 82, road: 86, facility: "19 / 23", drainage: 74, boundary: 91, acceptance: 78, issues: 3, issue: "东侧斗渠接缝渗漏", location: "东侧 K0+420", severity: "整改", progress: 43, owner: "水利施工组", deadline: "09-28 12:00" },
  T01: { score: 89, grade: "良", flatness: 2.1, plough: 31, irrigation: 94, road: 91, facility: "21 / 23", drainage: 90, boundary: 96, acceptance: 88, issues: 1, issue: "北侧机耕路边坡轻微松动", location: "北侧道路 K0+095", severity: "关注", progress: 68, owner: "道路养护组", deadline: "09-30 10:00" },
  T09: { score: 83, grade: "良", flatness: 2.8, plough: 29, irrigation: 88, road: 87, facility: "20 / 23", drainage: 84, boundary: 94, acceptance: 82, issues: 2, issue: "3 号涵管过水能力下降", location: "南侧排水口 C-03", severity: "整改", progress: 55, owner: "田间工程组", deadline: "09-29 16:00" },
  T14: { score: 72, grade: "中", flatness: 4.2, plough: 24, irrigation: 79, road: 82, facility: "18 / 23", drainage: 70, boundary: 90, acceptance: 74, issues: 4, issue: "西北田块排水坡降不足", location: "西北角 P-07", severity: "预警", progress: 31, owner: "建设整改专班", deadline: "09-28 09:00" }
};

const understandingProfiles = {
  crop: {
    title: "作物三维建模",
    short: "作物三维",
    description: "融合低空影像、激光点云与光谱特征，恢复冠层表面、株高、叶倾角及群体空间结构。",
    layers: ["冠层表面", "株高体", "叶倾角", "群体结构"],
    score: 94
  },
  construction: {
    title: "农田建设要素三维建模",
    short: "建设要素三维",
    description: "重建田面高程、沟渠、机耕路、泵站与地块边界，为建设质量诊断提供可量测三维底座。",
    layers: ["田面高程", "沟渠管网", "田间道路", "设施构筑物"],
    score: 91
  }
};

const modelMethods = {
  mesh: { label: "Mesh", tag: "可量测网格", description: "以三角网表达稳定几何，可直接开展长度、面积、体积与高差量测。", stats: [["三角面", "2.48M"], ["纹理", "8K"], ["几何精度", "2.6 cm"], ["更新", "09:18"]] },
  oblique: { label: "倾斜摄影", tag: "实景纹理", description: "利用多视角航摄影像恢复高真实感实景模型，适合地块与设施全貌巡查。", stats: [["有效影像", "428 张"], ["航向重叠", "82%"], ["地面分辨率", "1.9 cm"], ["更新", "09:22"]] },
  "3dgs": { label: "3DGS", tag: "实时新视角", description: "以三维高斯快速表达复杂冠层与设施细节，支持流畅漫游和多视角复核。", stats: [["高斯点", "1.86M"], ["实时渲染", "62 FPS"], ["PSNR", "31.8 dB"], ["更新", "09:26"]] },
  world: { label: "世界模型", tag: "时空推演", description: "将观测、几何与农事过程统一到可预测状态空间，用于未来场景推演与作业决策。", stats: [["状态变量", "24 项"], ["预测时长", "72 h"], ["推演场景", "8 组"], ["更新", "实时"]] }
};

const recommendedDevice = { T06: "UAV-02", T03: "UAV-02", T02: "UAV-02", T01: "QD-01", T09: "UGV-01", T14: "UGV-01" };

const operationProfiles = {
  "UAV-02": { type: "变量施药", unit: "L/亩", base: 0.9, min: 0.6, max: 1.4, step: 0.01, speed: "5.8 m/s", range: "4.8 km", resolution: "2 m", path: "M12 18H108V34H12V50H108V66H12V82H108" },
  "UGV-01": { type: "变量追肥", unit: "kg/亩", base: 18, min: 12, max: 26, step: 0.5, speed: "5.2 km/h", range: "3.6 km", resolution: "1 m", path: "M12 15V84M34 15V84M56 15V84M78 15V84M100 15V84" },
  "QD-01": { type: "表型巡检", unit: "m 间距", base: 8, min: 4, max: 14, step: 1, speed: "1.4 m/s", range: "2.1 km", resolution: "20 点", path: "M12 74L28 22L45 68L62 18L79 70L108 24" }
};

const sectionMeta = {
  perception: ["多源感知总览", "地块实时感知"],
  understanding: ["农田状态理解", "农田状态理解"],
  diagnosis: ["农田状态诊断", "农田状态诊断"],
  operations: ["精准作业调度", "处方与路径规划"],
  equipment: ["装备协同管控", "智能装备支撑"]
};

let currentField = "T06";
let currentSection = "perception";
let currentDevice = recommendedDevice[currentField];
let diagnosisMode = "crop";
let understandingDomain = "crop";
let understandingMethod = "3dgs";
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

function modelGraphic(domain, method) {
  const grid = Array.from({ length: 7 }, (_, index) => `<path d="M${34 + index * 45} 150 178 78 ${326 - index * 45} 150"/>`).join("") +
    Array.from({ length: 5 }, (_, index) => `<path d="M${46 + index * 20} ${144 - index * 13}H${314 - index * 20}"/>`).join("");
  const cropRows = Array.from({ length: 18 }, (_, index) => {
    const row = Math.floor(index / 6);
    const col = index % 6;
    const x = 82 + col * 39 + row * 13;
    const y = 126 - row * 24 - (col % 2) * 3;
    const h = 20 + ((index * 7) % 18);
    return `<g class="crop-stem"><path d="M${x} ${y}v-${h}"/><path d="M${x} ${y-h+8}l-8-7M${x} ${y-h+12}l9-8"/><circle cx="${x}" cy="${y-h}" r="2.4"/></g>`;
  }).join("");
  const construction = `<g class="construction-shape"><path class="field-surface" d="M62 133 170 79 303 124 190 163Z"/><path class="road-shape" d="M80 139 98 147 225 89 207 83Z"/><path class="ditch-shape" d="M178 82 186 78 311 122 302 126Z"/><path class="ditch-shape" d="M62 132 71 128 194 160 188 165Z"/><path class="facility-shape" d="M234 92v-30l25-12 27 10v32l-27 13Z"/><path class="facility-roof" d="m234 62 25-13 27 11-27 14Z"/><path d="M112 119v-19l19-9 20 8v20"/></g>`;
  const gaussians = Array.from({ length: 52 }, (_, index) => {
    const x = 64 + ((index * 47) % 242);
    const y = 58 + ((index * 29) % 86);
    const r = 2 + (index % 4);
    return `<circle class="gaussian-point gp-${index % 4}" cx="${x}" cy="${y}" r="${r}" style="--delay:${(index % 9) * -.18}s"/>`;
  }).join("");
  const methodLayer = method === "mesh"
    ? `<g class="mesh-lines"><path d="M61 133 111 105 163 139 214 104 303 124M111 105l59-26 44 25 45-54M163 139l27 24 24-59 89 20M71 128l41-9 76 46M170 79l20 84"/></g>`
    : method === "oblique"
      ? `<g class="camera-layer"><g transform="translate(46 47)"><path d="m0 0 18 5-6 13-18-5Z"/><path d="m7 15 39 58M12 12l78 46"/></g><g transform="translate(299 39)"><path d="m0 0 18 6-7 13-18-6Z"/><path d="m4 16-36 58M11 14l-72 48"/></g></g>`
      : method === "3dgs"
        ? `<g class="gaussian-cloud">${gaussians}</g>`
        : `<g class="world-layer"><path class="future ghost-one" d="M56 129 168 73 309 119 190 166Z"/><path class="future ghost-two" d="M51 124 166 66 315 114 190 169Z"/><path class="time-arrow" d="M71 45h218m0 0-13-8m13 8-13 8"/><text x="71" y="35">T0 观测</text><text x="244" y="35">T+72h 推演</text><circle cx="137" cy="45" r="3"/><circle cx="204" cy="45" r="3"/></g>`;
  return `<svg viewBox="0 0 360 190" aria-hidden="true">
    <defs><linearGradient id="modelGround" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#164537"/><stop offset="1" stop-color="#0d261e"/></linearGradient><filter id="pointGlow"><feGaussianBlur stdDeviation="2.2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g class="model-grid">${grid}</g><path class="model-ground" d="M45 150 178 78 316 149 188 179Z"/>
    ${domain === "crop" ? `<g class="crop-model">${cropRows}</g>` : construction}
    ${methodLayer}<g class="axis"><path d="M28 163h28M28 163v-25M28 163l-13 8"/><text x="58" y="166">X</text><text x="25" y="134">Z</text><text x="7" y="179">Y</text></g>
  </svg>`;
}

function understandingPanel(data) {
  const profile = understandingProfiles[understandingDomain];
  const method = modelMethods[understandingMethod];
  const score = Math.max(84, profile.score - (currentField === "T14" ? 6 : currentField === "T02" ? 3 : 0));
  return `
    <div class="understanding-switch" role="tablist" aria-label="农田状态理解对象">
      <button class="${understandingDomain === "crop" ? "active" : ""}" data-understanding-domain="crop" role="tab" aria-selected="${understandingDomain === "crop"}"><span>01</span><b>作物三维建模</b><small>冠层 · 株型 · 群体</small></button>
      <button class="${understandingDomain === "construction" ? "active" : ""}" data-understanding-domain="construction" role="tab" aria-selected="${understandingDomain === "construction"}"><span>02</span><b>农田建设要素三维建模</b><small>田面 · 渠路 · 设施</small></button>
    </div>
    <div class="field-summary model-summary"><div><h3>${currentField} · ${profile.title}</h3><p>${data.crop} · ${data.area} 亩 · 多源空间配准完成</p></div><div class="health-score" style="background:conic-gradient(var(--cyan) 0 ${score}%,#1b332b ${score}%)"><span>${score}</span></div></div>
    <div class="model-source-strip"><span>RGB</span><span>LiDAR</span><span>多光谱</span><span>RTK</span><em>四源融合</em></div>
    <div class="section-label"><b>三维建模方法</b><small>按需切换表达</small></div>
    <div class="model-methods" role="tablist" aria-label="三维建模方法">
      ${Object.entries(modelMethods).map(([key, item]) => `<button class="${understandingMethod === key ? "active" : ""}" data-model-method="${key}" role="tab" aria-selected="${understandingMethod === key}"><b>${item.label}</b><small>${item.tag}</small></button>`).join("")}
    </div>
    <div class="model-viewport domain-${understandingDomain} method-${understandingMethod}" aria-label="${currentField} ${profile.title} ${method.label} 三维预览">
      ${modelGraphic(understandingDomain, understandingMethod)}
      <div class="model-view-head"><span><i></i>LIVE MODEL</span><b>${method.label}</b></div>
      <div class="model-view-foot"><span>${profile.short}</span><span>LOD 02</span><span>1 : 500</span></div>
    </div>
    <div class="model-stats">${method.stats.map(([label, value]) => `<article><span>${label}</span><b>${value}</b></article>`).join("")}</div>
    <div class="section-label"><b>语义模型图层</b><small>点击控制显示</small></div>
    <div class="model-layers">${profile.layers.map((layer, index) => `<button data-model-layer="${index}" aria-pressed="true"><i></i><span>${layer}</span><b>${index === 0 ? "主层" : "已加载"}</b></button>`).join("")}</div>
    <div class="model-insight"><span>理解结果</span><p>${profile.description} 当前采用 <b>${method.label}</b> 表达，可作为下一步农田状态诊断的空间依据。</p></div>
    <button class="dispatch-button" data-action="model-build">启动 ${currentField} · ${method.label} 重建任务 →</button>`;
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

function constructionQualityDiagnosis(data, quality) {
  const scoreTone = quality.score < 80 ? "var(--orange)" : "var(--green)";
  const severityClass = quality.severity === "正常" ? "normal" : quality.severity === "关注" ? "watch" : "alert";
  return `
    <div class="field-summary quality-summary"><div><h3>${currentField} · 建设质量</h3><p>${data.area} 亩 · 最近巡检 09-27 16:30</p></div><div class="health-score" style="background:conic-gradient(${scoreTone} 0 ${quality.score}%,#1b332b ${quality.score}%)"><span>${quality.score}</span></div></div>
    <div class="quality-source-strip"><span>RTK 高程</span><span>LiDAR 点云</span><span>渠系 IoT</span><span>机器巡检</span></div>
    <div class="section-label"><b>农田建设质量指标</b><small>综合等级 ${quality.grade}</small></div>
    <div class="construction-metrics">
      <article><span>田面平整误差<em>RTK</em></span><b>${quality.flatness}<small> cm</small></b><p>验收阈值 ≤ 3.0 cm</p></article>
      <article><span>耕作层厚度<em>LiDAR</em></span><b>${quality.plough}<small> cm</small></b><p>目标厚度 ≥ 25 cm</p></article>
      <article><span>排灌通达率<em>IoT</em></span><b>${quality.irrigation}<small>%</small></b><p>渠系水位与流量联测</p></article>
      <article><span>道路完好率<em>巡检</em></span><b>${quality.road}<small>%</small></b><p>机耕路可达性评价</p></article>
    </div>
    <div class="facility-strip"><span>设施验收<b>${quality.facility}</b></span><span>待整改问题<b class="${quality.issues ? "warn-text" : ""}">${quality.issues} 项</b></span></div>
    <div class="section-label"><b>建设要素监测</b><small>按地块动态更新</small></div>
    <div class="quality-bars">
      <div><span>排水能力</span><b>${quality.drainage}%</b><i><em style="width:${quality.drainage}%"></em></i></div>
      <div><span>田块边界完整度</span><b>${quality.boundary}%</b><i><em style="width:${quality.boundary}%"></em></i></div>
      <div><span>工程验收完成度</span><b>${quality.acceptance}%</b><i><em style="width:${quality.acceptance}%"></em></i></div>
    </div>
    <div class="section-label"><b>问题点位与整改监管</b><small>${quality.issues ? "持续跟踪" : "本期已闭环"}</small></div>
    <article class="quality-issue ${severityClass}">
      <div class="quality-issue-head"><span>${quality.severity}</span><b>${quality.issue}</b></div>
      <p><i>定位</i>${currentField} · ${quality.location}</p>
      <p><i>来源</i>机器狗巡检 + 工程影像复核</p>
      <div class="rectification-line"><span>整改进度</span><b>${quality.progress}%</b></div>
      <div class="rectification-progress"><i style="width:${quality.progress}%"></i></div>
      <div class="quality-owner"><span>责任单位<b>${quality.owner}</b></span><span>完成时限<b>${quality.deadline}</b></span></div>
    </article>
    <div class="quality-actions"><button data-action="quality-locate">定位问题点</button><button class="primary" data-action="quality-workorder">生成整改工单 →</button></div>`;
}

function diagnosisPanel(data) {
  return `
    <div class="diagnosis-switch" role="tablist" aria-label="农田状态诊断分类">
      <button class="${diagnosisMode === "crop" ? "active" : ""}" data-diagnosis-view="crop" role="tab" aria-selected="${diagnosisMode === "crop"}"><span>01</span><b>作物健康诊断</b><small>表型 · 病害 · 水分</small></button>
      <button class="${diagnosisMode === "construction" ? "active" : ""}" data-diagnosis-view="construction" role="tab" aria-selected="${diagnosisMode === "construction"}"><span>02</span><b>农田建设质量诊断</b><small>工程 · 设施 · 整改</small></button>
    </div>
    ${diagnosisMode === "crop" ? cropHealthDiagnosis(data) : constructionQualityDiagnosis(data, constructionData[currentField])}`;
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

function renderSidePanel() {
  const data = fieldData[currentField];
  $("#sideKicker").textContent = currentSection === "equipment" ? "FLEET · ONLINE" : `FIELD · ${currentField}`;
  $("#sideTitle").textContent = sectionMeta[currentSection][1];
  $("#sectionTitle").textContent = sectionMeta[currentSection][0];
  if (currentSection === "perception") sidePanel.innerHTML = perceptionPanel(data);
  if (currentSection === "understanding") sidePanel.innerHTML = understandingPanel(data);
  if (currentSection === "diagnosis") sidePanel.innerHTML = diagnosisPanel(data);
  if (currentSection === "operations") sidePanel.innerHTML = operationsPanel(data);
  if (currentSection === "equipment") sidePanel.innerHTML = equipmentPanel();
  bindDynamicActions();
}

function switchSection(section) {
  if (section === "operations" && currentSection !== "operations") currentDevice = recommendedDevice[currentField];
  if (section === "understanding" && currentSection !== "understanding") { understandingDomain = "crop"; understandingMethod = "3dgs"; }
  if (section === "diagnosis" && currentSection !== "diagnosis") diagnosisMode = "crop";
  currentSection = section;
  document.body.dataset.section = section;
  $$("[data-section]").forEach(button => {
    const active = button.dataset.section === section;
    button.classList.toggle("is-active", active);
    if (button.matches(".nav-item")) button.setAttribute("aria-pressed", active);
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
  $$('[data-understanding-domain]').forEach(button => button.addEventListener("click", () => { understandingDomain = button.dataset.understandingDomain; renderSidePanel(); }));
  $$('[data-model-method]').forEach(button => button.addEventListener("click", () => { understandingMethod = button.dataset.modelMethod; renderSidePanel(); }));
  $$('[data-model-layer]').forEach(button => button.addEventListener("click", () => {
    const visible = button.getAttribute("aria-pressed") !== "false";
    button.setAttribute("aria-pressed", String(!visible));
    button.classList.toggle("off", visible);
  }));
  $$('[data-diagnosis-view]').forEach(button => button.addEventListener("click", () => { diagnosisMode = button.dataset.diagnosisView; renderSidePanel(); }));
  $$(".segmented button").forEach(button => button.addEventListener("click", () => { $$(".segmented button").forEach(item => item.classList.remove("active")); button.classList.add("active"); }));
  $$("[data-action='diagnosis-dispatch'], [data-action='operation-dispatch']").forEach(button => button.addEventListener("click", () => openMission(currentSection === "operations" ? currentDevice : recommendedDevice[currentField])));
  $("[data-action='quality-locate']")?.addEventListener("click", () => {
    const zone = $(`.field-zone[data-field='${currentField}']`);
    zone?.classList.add("quality-focus");
    $("#toast b").textContent = "建设质量问题已定位";
    $("#toast small").textContent = `${currentField} · ${constructionData[currentField].location}`;
    $("#toast").classList.add("show");
    setTimeout(() => { zone?.classList.remove("quality-focus"); $("#toast").classList.remove("show"); }, 3000);
  });
  $("[data-action='quality-workorder']")?.addEventListener("click", () => {
    const quality = constructionData[currentField];
    $("#toast b").textContent = "整改工单已生成";
    $("#toast small").textContent = `QT-${currentField}-0927 · 已派发至${quality.owner}`;
    $("#toast").classList.add("show");
    setTimeout(() => $("#toast").classList.remove("show"), 3200);
  });
  $("[data-action='model-build']")?.addEventListener("click", () => {
    const profile = understandingProfiles[understandingDomain];
    const method = modelMethods[understandingMethod];
    $("#toast b").textContent = "三维重建任务已创建";
    $("#toast small").textContent = `${currentField} · ${profile.title} · ${method.label}`;
    $("#toast").classList.add("show");
    const feed = $("#activityFeed");
    feed.insertAdjacentHTML("afterbegin", `<article>${activityVisual("MODEL", "三维重建")}<div><b>${currentField} ${method.label} 三维重建</b><small>${profile.short} · 数据校核与特征匹配</small></div><em class="status-tag running">构建中</em><div class="task-meta"><span>进度<b>12%</b></span><span>数据源<b>4 类</b></span><span>队列<b>#1</b></span></div><div class="task-progress"><i style="--task-progress:12%"></i></div></article>`);
    while (feed.children.length > 4) feed.lastElementChild.remove();
    setTimeout(() => $("#toast").classList.remove("show"), 3200);
  });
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
  feed.insertAdjacentHTML("afterbegin", `<article>${activityVisual(device.split("-")[0], "新任务")}<div><b>${device} ${type}</b><small>${field} · 指令已接收，等待起航</small></div><em class="status-tag running">已下发</em><div class="task-meta"><span>进度<b>6%</b></span><span>校核<b>通过</b></span><span>队列<b>#1</b></span></div><div class="task-progress"><i style="--task-progress:6%"></i></div></article>`);
  while (feed.children.length > 4) feed.lastElementChild.remove();
  closeMission();
  setTimeout(() => $("#toast").classList.remove("show"), 3200);
  return { taskId: `TASK-${Date.now().toString().slice(-6)}`, status: "dispatched", field, device, type };
}

function registerWebMCP() {
  const context = document.modelContext;
  if (!context?.registerTool) return;
  const signal = new AbortController().signal;
  const safeRegister = tool => Promise.resolve(context.registerTool(tool, { signal })).catch(() => {});
  safeRegister({ name: "read_field_status", title: "读取地块状态", description: "读取指定试验地块的实时感知、三维状态理解、作物健康与农田建设质量诊断摘要。", inputSchema: { type: "object", properties: { fieldId: { type: "string", enum: Object.keys(fieldData) } }, required: ["fieldId"], additionalProperties: false }, annotations: { readOnlyHint: true, untrustedContentHint: false }, execute(input) { if (!fieldData[input?.fieldId]) throw new Error("地块编号无效"); return { fieldId: input.fieldId, ...fieldData[input.fieldId], understanding: { domains: Object.keys(understandingProfiles), methods: Object.keys(modelMethods) }, construction: constructionData[input.fieldId] }; } });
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
$("#loginButton").addEventListener("click", () => {
  $("#toast b").textContent = "用户登录";
  $("#toast small").textContent = "统一身份认证入口已就绪";
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), 2800);
});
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
$("#openQueue").addEventListener("click", () => { $("#toast b").textContent = "任务队列已同步"; $("#toast small").textContent = "当前 3 个任务执行中，1 个待处置"; $("#toast").classList.add("show"); setTimeout(() => $("#toast").classList.remove("show"), 2800); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMission(); });

updateClock();
setInterval(updateClock, 1000);
renderSidePanel();
registerWebMCP();
