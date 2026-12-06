INSERT INTO plots (code, name, crop, area_ha, geom) VALUES
    ('T01', '一号试验田', '小麦', 50.10, ST_MakeEnvelope(108.0700, 34.2700, 108.0760, 34.2750, 4326)),
    ('T02', '二号试验田', '玉米', 33.33, ST_MakeEnvelope(108.0770, 34.2700, 108.0830, 34.2750, 4326)),
    ('T03', '三号试验田', '玉米', 46.20, ST_MakeEnvelope(108.0840, 34.2700, 108.0900, 34.2750, 4326)),
    ('T06', '六号试验田', '小麦', 35.13, ST_MakeEnvelope(108.0700, 34.2770, 108.0760, 34.2820, 4326)),
    ('T09', '九号试验田', '小麦', 50.72, ST_MakeEnvelope(108.0770, 34.2770, 108.0830, 34.2820, 4326)),
    ('T14', '十四号试验田', '油菜', 39.53, ST_MakeEnvelope(108.0840, 34.2770, 108.0900, 34.2820, 4326))
ON CONFLICT (code) DO NOTHING;

INSERT INTO sensor_readings (plot_code, observed_at, soil_moisture, temperature, humidity, ec, ndvi, ndre) VALUES
    ('T06', now(),                       28.6, 22.8, 63, 0.46, 0.76, 0.61),
    ('T06', now() - interval '1 hour',   29.1, 22.5, 64, 0.47, 0.75, 0.60),
    ('T03', now(),                       33.4, 23.1, 61, 0.51, 0.82, 0.68),
    ('T03', now() - interval '1 hour',   33.0, 23.4, 60, 0.50, 0.81, 0.67),
    ('T02', now(),                       23.7, 24.6, 56, 0.43, 0.64, 0.47),
    ('T02', now() - interval '1 hour',   23.9, 24.8, 55, 0.44, 0.63, 0.46),
    ('T01', now(),                       30.8, 23.5, 60, 0.48, 0.74, 0.58),
    ('T09', now(),                       31.2, 22.9, 64, 0.57, 0.69, 0.54),
    ('T14', now(),                       21.9, 24.2, 54, 0.41, 0.58, 0.41)
ON CONFLICT DO NOTHING;

INSERT INTO tasks (plot_code, kind, status, payload) VALUES
    ('T06', 'irrigation', 'pending',  '{"note": "西南区域补灌 8-10 mm", "trigger": "soil_moisture"}'),
    ('T02', 'uav_recheck', 'running', '{"note": "东侧叶斑病疑似区复核", "device": "UAV-02"}')
ON CONFLICT DO NOTHING;
