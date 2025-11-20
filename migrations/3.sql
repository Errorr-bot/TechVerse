
CREATE TABLE activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL,
  activity_type TEXT NOT NULL,
  activity_data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activities_profile_id ON activities(profile_id);
CREATE INDEX idx_activities_created_at ON activities(created_at);
