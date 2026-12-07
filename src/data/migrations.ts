export const SCHEMA_VERSION = 1;

export const INITIAL_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS app_metadata (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS life_areas (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS day_blocks (
    date_key TEXT NOT NULL,
    hour INTEGER NOT NULL,
    area_id TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (date_key, hour),
    FOREIGN KEY (area_id) REFERENCES life_areas(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS life_areas_sort_idx ON life_areas(sort_order, created_at);
  CREATE INDEX IF NOT EXISTS day_blocks_date_idx ON day_blocks(date_key);
  CREATE INDEX IF NOT EXISTS day_blocks_area_idx ON day_blocks(area_id);
`;
