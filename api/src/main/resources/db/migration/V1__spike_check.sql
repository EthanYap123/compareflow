-- Week 4 spike: proves Flyway runs migrations against PostgreSQL on startup.
-- Replaced by the real schema (docs/design/data-model.md) in Sprint 1.
CREATE TABLE spike_check (
    id         BIGSERIAL PRIMARY KEY,
    note       TEXT        NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO spike_check (note) VALUES ('Flyway migration ran');
