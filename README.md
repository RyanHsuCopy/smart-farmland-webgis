# 智农云图 · 智慧农田监测监管平台（AGRI·GIS）

面向智慧农田「感知 → 理解 → 诊断 → 作业 → 装备」全链路的监测监管平台。

当前版本：**v0.2.1** · 变更记录见 [CHANGELOG.md](CHANGELOG.md)。

前端为纯静态单页应用（原生 HTML / CSS / JavaScript，SVG 交互地图）；后端提供 FastAPI 接口与 PostgreSQL/PostGIS 空间数据服务，通过 Docker Compose 一键部署。

## 架构

```
浏览器
  │
  ├── 静态前端（Nginx / GitHub Pages / OSS）
  └── /api/* ──► FastAPI ──► PostgreSQL + PostGIS
                     │
                     └── 后续：Redis 队列 + 处理 worker（GDAL/PDAL）
```

## 功能模块

| 模块 | 内容 |
| --- | --- |
| 感知 | 多源监测总览，地块列表与地图联动，实时展示墒情、温度、湿度、EC、NDVI、NDRE 等指标 |
| 理解 | 作物三维建模与农田建设要素三维建模，支持三角网 / 实景三维 / 3DGS 等表达方式切换 |
| 诊断 | 作物健康诊断与农田建设质量诊断，输出地块评分、问题定位、整改责任与进度 |
| 作业 | 作业任务规划与下发，地图联动显示规划路径 |
| 装备 | 联网无人装备（无人机、农机等）状态与任务执行情况 |

## 目录结构

```
.
├── dist/                      # 前端静态站点（Nginx / Pages 的发布目录）
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── assets/
├── backend/                   # FastAPI 服务
│   ├── app/
│   │   ├── main.py            # 路由
│   │   ├── models.py          # SQLAlchemy 模型
│   │   ├── schemas.py         # 请求/响应模型
│   │   ├── db.py
│   │   └── config.py
│   ├── requirements.txt
│   └── Dockerfile
├── deploy/                    # 部署编排
│   ├── docker-compose.yml     # nginx + api + postgis
│   ├── nginx/default.conf
│   ├── postgres/init/         # 建表与示例数据
│   └── .env.example
├── docs/aliyun-deploy.md      # 阿里云部署手册
└── .github/workflows/pages.yml
```

## 本地运行

### 只看前端

```bash
python3 -m http.server 8000 --directory dist
# http://localhost:8000
```

### 完整后端 + 数据库

需要 Docker：

```bash
cd deploy
cp .env.example .env          # 修改 POSTGRES_PASSWORD
docker compose up -d --build
```

- 前端：<http://localhost/>
- 接口文档：<http://localhost/api/docs>
- 健康检查：<http://localhost/api/health>

### 不用 Docker 跑后端

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r backend/requirements.txt
export DATABASE_URL="postgresql+psycopg://smartfarm:密码@localhost:5432/smartfarm"
uvicorn app.main:app --reload --app-dir backend
```

## API 一览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 服务与数据库健康检查 |
| GET | `/api/plots` | 地块列表（含 GeoJSON 边界与最新一次监测值） |
| GET | `/api/plots/{code}` | 单个地块详情 |
| GET | `/api/plots/{code}/readings` | 历史监测序列 |
| POST | `/api/plots/{code}/readings` | 写入一条监测数据 |
| GET | `/api/tasks` | 作业任务列表 |
| POST | `/api/tasks` | 创建作业任务 |
| PATCH | `/api/tasks/{id}` | 更新任务状态 |
| GET | `/api/overview` | 总览统计 |
| GET | `/api/weather` | 和风天气实况与未来 7 天预报（10 分钟缓存） |
| GET | `/api/visits` | 访问量计数；`?hit=false` 只读不累加 |

## 部署

见 [docs/aliyun-deploy.md](docs/aliyun-deploy.md)：轻量应用服务器 + Docker Compose，先用公网 IP 访问，后续再补域名、备案与 HTTPS。

## 说明

- 前端目前仍使用 `dist/app.js` 内置的模拟数据，接入后端时改为 `fetch('/api/plots')` 即可（同域部署，无跨域问题）。
- 示例地块坐标为杨凌一带的近似范围，仅用于演示。
- 部署前务必修改 `deploy/.env` 中的数据库密码，该文件已被 `.gitignore` 排除。
