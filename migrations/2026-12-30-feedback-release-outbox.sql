-- Additive migration for FEEDBACK_DB ONLY (never OPS_DB).
-- Safe to apply before or after deploying functions/api/feedback.js.
ALTER TABLE feedback ADD COLUMN release_state TEXT NOT NULL DEFAULT 'manual_pending'
  CHECK (release_state IN ('manual_pending','queued','failed','quarantined'));
ALTER TABLE feedback ADD COLUMN release_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE feedback ADD COLUMN release_error TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_feedback_release_state ON feedback(release_state, created_at);
