# 阿里云部署指南（轻量应用服务器 + Docker Compose）

面向低预算场景：一台轻量应用服务器跑全部服务，暂不买域名，先用公网 IP 访问。后续要域名、HTTPS 或托管数据库时，按文末「升级路径」迁移即可。

## 1. 购买与网络

1. 完成阿里云个人实名认证。
2. 打开[轻量应用服务器控制台](https://swas.console.aliyun.com)，选择：
   - 地域：华东1（杭州）或离你近的地域
   - 镜像：**Ubuntu 22.04**
   - 规格：2 核 4G、40–60 GB SSD（学生机 / 新用户活动价更低）
3. 购买后在「防火墙」中放行：`22`（SSH）、`80`（HTTP）。**不要**放行 `5432`。
4. 把 `22` 的授权对象改成你的固定 IP，不要对 `0.0.0.0/0` 开放。

## 2. 初始化服务器

```bash
# 本地：配置密钥登录，替代密码
ssh-keygen -t ed25519 -C "aliyun"
ssh-copy-id root@你的公网IP

# 服务器：建普通用户
adduser deploy
usermod -aG sudo deploy

# 服务器：安装 Docker（使用阿里云镜像源）
curl -fsSL https://get.docker.com | bash -s docker --mirror Aliyun
usermod -aG docker deploy

# 重新登录使组权限生效
su - deploy
```

## 3. 拉取代码

```bash
sudo apt-get update && sudo apt-get install -y git
git clone https://github.com/RyanHsuCopy/smart-farmland-webgis.git
cd smart-farmland-webgis/deploy
cp .env.example .env
```

编辑 `.env`，把 `POSTGRES_PASSWORD` 换成一段足够长的随机字符串（只含字母数字）。
如需天气功能，同时填入和风天气的 Key 与专属 API Host（免费订阅即可，控制台：<https://console.qweather.com>）：

```env
QWEATHER_KEY=你的Key
QWEATHER_HOST=xxxx.re.qweatherapi.com
WEATHER_LOCATION=123.17,41.27
```


```bash
openssl rand -hex 24
```

## 4. 启动

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f api   # Ctrl+C 退出
```

首次启动会自动初始化数据库（建表 + 示例地块）。验证：

```bash
curl http://localhost/api/health
curl http://localhost/api/plots | head -c 400
curl http://localhost/api/overview
curl http://localhost/api/weather
```

然后在浏览器访问 `http://你的公网IP/`，应能看到前端页面；`http://你的公网IP/api/plots` 返回 JSON。

> 国内服务器拉 PyPI 慢时，`.env` 里的 `PIP_INDEX_URL` 已默认指向阿里云镜像。
>
> Docker Hub 在国内经常不可达。若 `docker compose up` 卡在拉取镜像，在 `/etc/docker/daemon.json` 写入镜像加速并重启：
>
> ```json
> {
>   "registry-mirrors": [
>     "https://docker.m.daocloud.io",
>     "https://docker.1ms.run",
>     "https://docker.xuanyuan.me"
>   ]
> }
> ```
>
> ```bash
> sudo systemctl restart docker
> ```

## 5. 日常更新

```bash
cd ~/smart-farmland-webgis
git pull
cd deploy && docker compose up -d --build
```

## 6. 备份

每天凌晨导出数据库到 `/home/deploy/backup`，保留 7 天：

```bash
mkdir -p ~/backup
crontab -e
# 加入：
0 3 * * * cd /home/deploy/smart-farmland-webgis/deploy && docker compose exec -T db pg_dump -U smartfarm smartfarm | gzip > /home/deploy/backup/smartfarm-$(date +\%F).sql.gz && find /home/deploy/backup -name '*.sql.gz' -mtime +7 -delete
```

同时在轻量服务器控制台开启**自动快照**（每周一次即可）。

## 7. 升级路径：域名与 HTTPS

1. 域名在[万网](https://wanwang.aliyun.com)购买并完成实名。
2. 到[阿里云备案系统](https://beian.aliyun.com)提交备案；要求服务器购买时长 ≥ 3 个月，审核约 1–20 个工作日。
3. 备案通过后，在 DNS 添加 A 记录指向服务器公网 IP。
4. 把 `deploy/nginx/default.conf` 的 `server_name _;` 改成你的域名。
5. 申请免费 DV 证书（阿里云数字证书管理服务），或直接用 certbot：

```bash
sudo apt-get install -y certbot
sudo certbot certonly --standalone -d 你的域名
```

然后在 Compose 中把 `443:443` 打开，挂载 `/etc/letsencrypt`，并在 Nginx 增加 443 server 块与 80 跳转。

## 8. 升级路径：托管数据库（RDS）

数据量增大或要求自动备份/高可用时：

1. 在 [RDS 控制台](https://rds.console.aliyun.com)创建 PostgreSQL 16 实例，开启 PostGIS 扩展。
2. 白名单只添加服务器**内网 IP**。
3. 把 `.env` 中的数据库主机改为 RDS 内网地址，`docker compose up -d` 重启 api。
4. 迁移数据：`pg_dump` 旧库 → `psql` 导入新库。
5. 确认无误后，从 Compose 中删除 `db` 服务与 `pgdata` 卷。

## 9. 常见问题

| 现象 | 排查 |
| --- | --- |
| 浏览器打不开，但 `curl localhost` 正常 | 安全组/防火墙没放行 80；确认服务器公网 IP |
| 502 Bad Gateway | `docker compose logs api`，多为数据库未就绪或连接串密码错误 |
| `permission denied` 拉代码 | 用 HTTPS 克隆；私有仓库需配置 Deploy Key |
| 磁盘满 | `docker system prune -af`，并检查 `pgdata` 增长 |
| 国内访问 GitHub 慢 | 服务器上用 `https://ghproxy.net/https://github.com/...` 或改用 Gitee 镜像拉取 |

## 10. 下一步

前端目前仍是 `dist/app.js` 里的模拟数据。接入后端时，把数据源改为 `fetch('/api/plots')` 即可（同域部署，无需处理跨域）。建议先做一个只读版本，再逐步替换「感知 → 诊断 → 作业」各面板。
