-- Applies ONLY to the separately provisioned LentoTech operations D1; never FEEDBACK_DB.
CREATE TABLE IF NOT EXISTS ops_identity (marker TEXT PRIMARY KEY CHECK(marker='lentotech-muse-ops-v1')) STRICT;
INSERT OR IGNORE INTO ops_identity(marker) VALUES('lentotech-muse-ops-v1');
CREATE TABLE IF NOT EXISTS ops_task (
 id TEXT PRIMARY KEY,
 source_ref TEXT NOT NULL UNIQUE,
 lane TEXT NOT NULL CHECK(lane IN ('buyer','supplier')),
 product_id TEXT NOT NULL,
 product_name TEXT NOT NULL,
 cas TEXT NOT NULL,
 purpose TEXT NOT NULL CHECK(purpose IN ('sourcing','second-source','technical-package','cdmo','supplier-qualification')),
 grade TEXT NOT NULL CHECK(grade IN ('unknown','development','gmp','pharmacopoeial','injection','inhalation','intermediate')),
 market TEXT NOT NULL CHECK(market IN ('unspecified','china','us','eu','india','japan-korea','other')),
 quantity TEXT NOT NULL CHECK(quantity IN ('unknown','sample','under-1kg','1-10kg','10-50kg','50-100kg','100-500kg','500kg-plus')),
 docs TEXT NOT NULL,
 due_band TEXT NOT NULL CHECK(due_band IN ('unknown','urgent','within-30d','within-90d','later')),
 coa TEXT NOT NULL DEFAULT 'unverified' CHECK(coa IN ('unverified','missing','mismatch','reviewer-verified','not-applicable')),
 status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','claimed','processing','review','needs_information','approved','closed')),
 owner TEXT CHECK(owner IS NULL OR owner='muse'),
 result TEXT CHECK(result IS NULL OR result IN ('research-ready','missing-coa','coa-mismatch','qualification-needed','insufficient-evidence')),
 questions TEXT NOT NULL DEFAULT '[]',
 evidence TEXT NOT NULL DEFAULT '[]',
 version INTEGER NOT NULL DEFAULT 0 CHECK(version>=0),
 last_actor TEXT NOT NULL CHECK(last_actor IN ('reviewer','muse','auto-release')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 CHECK((status='queued' AND owner IS NULL) OR (status<>'queued' AND owner='muse'))
) STRICT;
CREATE INDEX IF NOT EXISTS ops_lane_state ON ops_task(lane,status,created_at,id);
CREATE TABLE IF NOT EXISTS ops_audit (
 sequence INTEGER PRIMARY KEY AUTOINCREMENT, task_id TEXT NOT NULL, previous_status TEXT, next_status TEXT NOT NULL,
 task_version INTEGER NOT NULL, actor TEXT NOT NULL CHECK(actor IN ('reviewer','muse','auto-release')), action TEXT NOT NULL,
 occurred_at TEXT NOT NULL DEFAULT(strftime('%Y-%m-%dT%H:%M:%fZ','now')), UNIQUE(task_id,task_version)
) STRICT;
CREATE TRIGGER IF NOT EXISTS ops_create_audit AFTER INSERT ON ops_task BEGIN
 INSERT INTO ops_audit(task_id,previous_status,next_status,task_version,actor,action) VALUES(NEW.id,NULL,NEW.status,NEW.version,NEW.last_actor,CASE WHEN NEW.last_actor='auto-release' THEN 'auto-release' ELSE 'release' END);
END;
CREATE TRIGGER IF NOT EXISTS ops_change_audit AFTER UPDATE ON ops_task BEGIN
 INSERT INTO ops_audit(task_id,previous_status,next_status,task_version,actor,action) VALUES(NEW.id,OLD.status,NEW.status,NEW.version,NEW.last_actor,CASE WHEN NEW.coa<>OLD.coa THEN 'coa-review' ELSE 'transition' END);
END;
CREATE TRIGGER IF NOT EXISTS ops_update_guard BEFORE UPDATE ON ops_task WHEN
 NEW.version<>OLD.version+1 OR NEW.id<>OLD.id OR NEW.source_ref<>OLD.source_ref OR NEW.lane<>OLD.lane OR NEW.product_id<>OLD.product_id OR NEW.product_name<>OLD.product_name OR NEW.cas<>OLD.cas OR NEW.purpose<>OLD.purpose OR NEW.grade<>OLD.grade OR NEW.market<>OLD.market OR NEW.quantity<>OLD.quantity OR NEW.docs<>OLD.docs OR NEW.due_band<>OLD.due_band OR NEW.created_at<>OLD.created_at
 BEGIN SELECT RAISE(ABORT,'invalid operations mutation'); END;
CREATE TABLE IF NOT EXISTS ops_rate (actor TEXT PRIMARY KEY CHECK(actor IN ('muse','reviewer','auto-release')),minute INTEGER NOT NULL,requests INTEGER NOT NULL CHECK(requests BETWEEN 1 AND 30)) STRICT;
