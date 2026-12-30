-- Phase 2 sandbox ONLY. Apply to an isolated synthetic D1 database, never FEEDBACK_DB.
CREATE TABLE IF NOT EXISTS muse_sandbox_task (
 id TEXT PRIMARY KEY,
 fixture_key TEXT NOT NULL UNIQUE,
 lane TEXT NOT NULL CHECK(lane IN ('buyer','supplier')),
 product TEXT NOT NULL,
 cas TEXT NOT NULL,
 grade TEXT NOT NULL,
 target_market TEXT NOT NULL,
 quantity_band TEXT NOT NULL,
 requested_docs TEXT NOT NULL,
 due_date TEXT NOT NULL,
 coa_available INTEGER NOT NULL CHECK(coa_available IN (0,1)),
 status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','claimed','processing','review','needs_information','approved','closed')),
 owner TEXT CHECK(owner IS NULL OR owner='muse'),
 result TEXT CHECK(result IS NULL OR result IN ('ready_for_review','missing_coa','supplier_review')),
 version INTEGER NOT NULL DEFAULT 0 CHECK(version>=0),
 last_actor TEXT NOT NULL CHECK(last_actor IN ('reviewer','muse')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 CHECK((status='queued' AND owner IS NULL) OR (status<>'queued' AND owner='muse'))
) STRICT;
CREATE INDEX IF NOT EXISTS muse_sandbox_lane ON muse_sandbox_task(lane,status,created_at);
CREATE TABLE IF NOT EXISTS muse_sandbox_audit (
 sequence INTEGER PRIMARY KEY AUTOINCREMENT,
 task_id TEXT NOT NULL,
 previous_status TEXT,
 next_status TEXT NOT NULL,
 task_version INTEGER NOT NULL,
 actor TEXT NOT NULL CHECK(actor IN ('reviewer','muse')),
 occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 UNIQUE(task_id,task_version)
) STRICT;
CREATE TRIGGER IF NOT EXISTS muse_sandbox_insert_audit AFTER INSERT ON muse_sandbox_task BEGIN
 INSERT INTO muse_sandbox_audit(task_id,previous_status,next_status,task_version,actor) VALUES(NEW.id,NULL,NEW.status,NEW.version,NEW.last_actor);
END;
CREATE TRIGGER IF NOT EXISTS muse_sandbox_update_audit AFTER UPDATE ON muse_sandbox_task WHEN NEW.version=OLD.version+1 BEGIN
 INSERT INTO muse_sandbox_audit(task_id,previous_status,next_status,task_version,actor) VALUES(NEW.id,OLD.status,NEW.status,NEW.version,NEW.last_actor);
END;

CREATE TRIGGER IF NOT EXISTS muse_sandbox_guard_update BEFORE UPDATE ON muse_sandbox_task WHEN
 NEW.version<>OLD.version+1 OR NEW.id<>OLD.id OR NEW.fixture_key<>OLD.fixture_key OR NEW.lane<>OLD.lane
 OR NEW.product<>OLD.product OR NEW.cas<>OLD.cas OR NEW.grade<>OLD.grade OR NEW.target_market<>OLD.target_market
 OR NEW.quantity_band<>OLD.quantity_band OR NEW.requested_docs<>OLD.requested_docs OR NEW.due_date<>OLD.due_date
 OR NEW.coa_available<>OLD.coa_available OR NEW.created_at<>OLD.created_at
 BEGIN SELECT RAISE(ABORT,'invalid sandbox mutation'); END;

-- Two fixed counters, no IPs, credentials, raw requests or personal records.
CREATE TABLE IF NOT EXISTS muse_sandbox_rate (
 actor TEXT PRIMARY KEY CHECK(actor IN ('muse','reviewer')),
 minute INTEGER NOT NULL,
 requests INTEGER NOT NULL CHECK(requests BETWEEN 1 AND 30)
) STRICT;
