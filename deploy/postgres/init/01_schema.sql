CREATE TABLE IF NOT EXISTS plots (
    code       text PRIMARY KEY,
    name       text NOT NULL,
    crop       text NOT NULL,
    area_ha    numeric(8, 2) NOT NULL,
    geom       geometry(Polygon, 4326) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sensor_readings (
    id            bigserial PRIMARY KEY,
    plot_code     text NOT NULL REFERENCES plots (code) ON DELETE CASCADE,
    observed_at   timestamptz NOT NULL DEFAULT now(),
    soil_moisture numeric(5, 1),
    temperature   numeric(5, 1),
    humidity      numeric(5, 1),
    ec            numeric(5, 2),
    ndvi          numeric(4, 2),
    ndre          numeric(4, 2)
);

CREATE INDEX IF NOT EXISTS sensor_readings_plot_time_idx
    ON sensor_readings (plot_code, observed_at DESC);

CREATE TABLE IF NOT EXISTS tasks (
    id         bigserial PRIMARY KEY,
    plot_code  text REFERENCES plots (code) ON DELETE SET NULL,
    kind       text NOT NULL,
    status     text NOT NULL DEFAULT 'pending',
    payload    jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tasks_status_idx ON tasks (status);

CREATE INDEX IF NOT EXISTS plots_geom_idx ON plots USING gist (geom);
