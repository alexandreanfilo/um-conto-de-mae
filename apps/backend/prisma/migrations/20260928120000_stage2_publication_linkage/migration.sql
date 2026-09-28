ALTER TABLE "stories"
  ADD COLUMN "import_key" TEXT,
  ADD COLUMN "published_track_id" UUID,
  ADD COLUMN "published_at" TIMESTAMPTZ(3),
  ADD COLUMN "reviewed_by_id" UUID,
  ADD COLUMN "reviewed_at" TIMESTAMPTZ(3);

ALTER TABLE "audio_tracks" ADD COLUMN "import_key" TEXT;

CREATE UNIQUE INDEX "stories_import_key_key" ON "stories"("import_key");
CREATE UNIQUE INDEX "audio_tracks_import_key_key" ON "audio_tracks"("import_key");

ALTER TABLE "stories"
  ADD CONSTRAINT "stories_published_track_id_fkey"
  FOREIGN KEY ("published_track_id") REFERENCES "audio_tracks"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "stories"
  ADD CONSTRAINT "stories_reviewed_by_id_fkey"
  FOREIGN KEY ("reviewed_by_id") REFERENCES "user_profiles"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
