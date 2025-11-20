import { Hono } from "hono";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
import {
  authMiddleware,
  deleteSession,
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Auth endpoints
app.get("/api/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  const user = c.get("user");
  
  // Check if profile exists
  const profile = await c.env.DB.prepare(
    "SELECT * FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  return c.json({
    user,
    profile,
  });
});

app.get("/api/logout", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Profile endpoints
app.post("/api/profiles", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  // Check if profile already exists
  const existing = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (existing) {
    return c.json({ error: "Profile already exists" }, 400);
  }

  const { username, full_name, headline, bio, location } = body;

  const result = await c.env.DB.prepare(
    `INSERT INTO profiles (user_id, username, full_name, headline, bio, location, profile_photo_url, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`
  )
    .bind(
      user!.id,
      username || null,
      full_name || user!.google_user_data?.name || null,
      headline || null,
      bio || null,
      location || null,
      user!.google_user_data?.picture || null
    )
    .run();

  const profile = await c.env.DB.prepare(
    "SELECT * FROM profiles WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(profile, 201);
});

app.put("/api/profiles", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  const profile = await c.env.DB.prepare(
    "SELECT * FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const updates: string[] = [];
  const values: any[] = [];

  if (body.username !== undefined) {
    updates.push("username = ?");
    values.push(body.username);
  }
  if (body.full_name !== undefined) {
    updates.push("full_name = ?");
    values.push(body.full_name);
  }
  if (body.headline !== undefined) {
    updates.push("headline = ?");
    values.push(body.headline);
  }
  if (body.bio !== undefined) {
    updates.push("bio = ?");
    values.push(body.bio);
  }
  if (body.github_url !== undefined) {
    updates.push("github_url = ?");
    values.push(body.github_url || null);
  }
  if (body.linkedin_url !== undefined) {
    updates.push("linkedin_url = ?");
    values.push(body.linkedin_url || null);
  }
  if (body.portfolio_url !== undefined) {
    updates.push("portfolio_url = ?");
    values.push(body.portfolio_url || null);
  }
  if (body.location !== undefined) {
    updates.push("location = ?");
    values.push(body.location);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(user!.id);

  await c.env.DB.prepare(
    `UPDATE profiles SET ${updates.join(", ")} WHERE user_id = ?`
  )
    .bind(...values)
    .run();

  const updatedProfile = await c.env.DB.prepare(
    "SELECT * FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  return c.json(updatedProfile);
});

// Activities endpoints
app.get("/api/activities", authMiddleware, async (c) => {
  const user = c.get("user");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json([]);
  }

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM activities WHERE profile_id = ? ORDER BY created_at DESC LIMIT 10"
  )
    .bind(profile.id)
    .all();

  return c.json(results);
});

async function logActivity(db: any, profileId: number, activityType: string, activityData: any) {
  try {
    await db.prepare(
      "INSERT INTO activities (profile_id, activity_type, activity_data, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)"
    )
      .bind(profileId, activityType, JSON.stringify(activityData))
      .run();
  } catch (error) {
    console.error("Error logging activity:", error);
  }
}

// Projects endpoints
app.get("/api/projects", authMiddleware, async (c) => {
  const user = c.get("user");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM projects WHERE profile_id = ? ORDER BY created_at DESC"
  )
    .bind(profile.id)
    .all();

  return c.json(results);
});

app.post("/api/projects", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const result = await c.env.DB.prepare(
    `INSERT INTO projects (profile_id, title, description, github_url, deployment_url, tech_stack, is_published, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`
  )
    .bind(
      profile.id,
      body.title,
      body.description || null,
      body.github_url || null,
      body.deployment_url || null,
      body.tech_stack || null,
      body.is_published ? 1 : 0
    )
    .run();

  const project = await c.env.DB.prepare(
    "SELECT * FROM projects WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  await logActivity(c.env.DB, profile.id as number, "project", { title: body.title });

  return c.json(project, 201);
});

app.put("/api/projects/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const projectId = c.req.param("id");
  const body = await c.req.json();

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const project = await c.env.DB.prepare(
    "SELECT * FROM projects WHERE id = ? AND profile_id = ?"
  )
    .bind(projectId, profile.id)
    .first();

  if (!project) {
    return c.json({ error: "Project not found" }, 404);
  }

  const updates: string[] = [];
  const values: any[] = [];

  if (body.title !== undefined) {
    updates.push("title = ?");
    values.push(body.title);
  }
  if (body.description !== undefined) {
    updates.push("description = ?");
    values.push(body.description || null);
  }
  if (body.github_url !== undefined) {
    updates.push("github_url = ?");
    values.push(body.github_url || null);
  }
  if (body.deployment_url !== undefined) {
    updates.push("deployment_url = ?");
    values.push(body.deployment_url || null);
  }
  if (body.tech_stack !== undefined) {
    updates.push("tech_stack = ?");
    values.push(body.tech_stack || null);
  }
  if (body.is_published !== undefined) {
    updates.push("is_published = ?");
    values.push(body.is_published ? 1 : 0);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(projectId);

  await c.env.DB.prepare(
    `UPDATE projects SET ${updates.join(", ")} WHERE id = ?`
  )
    .bind(...values)
    .run();

  const updatedProject = await c.env.DB.prepare(
    "SELECT * FROM projects WHERE id = ?"
  )
    .bind(projectId)
    .first();

  return c.json(updatedProject);
});

app.delete("/api/projects/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const projectId = c.req.param("id");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM projects WHERE id = ? AND profile_id = ?"
  )
    .bind(projectId, profile.id)
    .run();

  return c.json({ success: true });
});

// Listings endpoints
app.get("/api/listings", async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT l.*, c.company_name, c.logo_url, c.is_verified as company_verified
     FROM listings l
     JOIN companies c ON l.company_id = c.id
     WHERE l.is_active = 1
     ORDER BY l.created_at DESC
     LIMIT 50`
  ).all();

  return c.json(results);
});

app.get("/api/listings/recommended", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT l.id, l.title, l.listing_type, l.location, l.is_remote, c.company_name
     FROM listings l
     JOIN companies c ON l.company_id = c.id
     WHERE l.is_active = 1
     ORDER BY l.created_at DESC
     LIMIT 5`
  ).all();

  return c.json(results);
});

app.get("/api/listings/:id", async (c) => {
  const listingId = c.req.param("id");

  const listing = await c.env.DB.prepare(
    `SELECT l.*, c.company_name, c.logo_url, c.description as company_description, c.website_url, c.is_verified as company_verified
     FROM listings l
     JOIN companies c ON l.company_id = c.id
     WHERE l.id = ?`
  )
    .bind(listingId)
    .first();

  if (!listing) {
    return c.json({ error: "Listing not found" }, 404);
  }

  return c.json(listing);
});

// Applications endpoints
app.post("/api/applications", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  // Check if already applied
  const existing = await c.env.DB.prepare(
    "SELECT id FROM applications WHERE listing_id = ? AND profile_id = ?"
  )
    .bind(body.listing_id, profile.id)
    .first();

  if (existing) {
    return c.json({ error: "Already applied to this listing" }, 400);
  }

  const result = await c.env.DB.prepare(
    `INSERT INTO applications (listing_id, profile_id, cover_letter, updated_at)
     VALUES (?, ?, ?, CURRENT_TIMESTAMP)`
  )
    .bind(body.listing_id, profile.id, body.cover_letter || null)
    .run();

  const application = await c.env.DB.prepare(
    "SELECT * FROM applications WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  const listing = await c.env.DB.prepare(
    "SELECT title FROM listings WHERE id = ?"
  )
    .bind(body.listing_id)
    .first();

  if (listing) {
    await logActivity(c.env.DB, profile.id as number, "application", { listing_title: listing.title });
  }

  return c.json(application, 201);
});

app.get("/api/applications", authMiddleware, async (c) => {
  const user = c.get("user");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const { results } = await c.env.DB.prepare(
    `SELECT a.*, l.title as listing_title, l.listing_type, c.company_name
     FROM applications a
     JOIN listings l ON a.listing_id = l.id
     JOIN companies c ON l.company_id = c.id
     WHERE a.profile_id = ?
     ORDER BY a.created_at DESC`
  )
    .bind(profile.id)
    .all();

  return c.json(results);
});

// Skills endpoints
app.get("/api/skills", authMiddleware, async (c) => {
  const user = c.get("user");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM skills WHERE profile_id = ? ORDER BY created_at DESC"
  )
    .bind(profile.id)
    .all();

  return c.json(results);
});

app.post("/api/skills", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const result = await c.env.DB.prepare(
    `INSERT INTO skills (profile_id, skill_name, proficiency_level, updated_at)
     VALUES (?, ?, ?, CURRENT_TIMESTAMP)`
  )
    .bind(profile.id, body.skill_name, body.proficiency_level || null)
    .run();

  const skill = await c.env.DB.prepare(
    "SELECT * FROM skills WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(skill, 201);
});

app.delete("/api/skills/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const skillId = c.req.param("id");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM skills WHERE id = ? AND profile_id = ?"
  )
    .bind(skillId, profile.id)
    .run();

  return c.json({ success: true });
});

// Communities endpoints
app.get("/api/communities", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM communities ORDER BY member_count DESC"
  ).all();

  return c.json(results);
});

app.get("/api/communities/:id", async (c) => {
  const communityId = c.req.param("id");

  const community = await c.env.DB.prepare(
    "SELECT * FROM communities WHERE id = ?"
  )
    .bind(communityId)
    .first();

  if (!community) {
    return c.json({ error: "Community not found" }, 404);
  }

  return c.json(community);
});

app.get("/api/communities/:id/membership", authMiddleware, async (c) => {
  const user = c.get("user");
  const communityId = c.req.param("id");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ isMember: false });
  }

  const membership = await c.env.DB.prepare(
    "SELECT id FROM community_members WHERE community_id = ? AND profile_id = ?"
  )
    .bind(communityId, profile.id)
    .first();

  return c.json({ isMember: !!membership });
});

app.get("/api/communities/:id/messages", authMiddleware, async (c) => {
  const communityId = c.req.param("id");

  const { results } = await c.env.DB.prepare(
    `SELECT cm.*, p.full_name as sender_name, p.profile_photo_url as sender_photo
     FROM community_messages cm
     JOIN profiles p ON cm.profile_id = p.id
     WHERE cm.community_id = ?
     ORDER BY cm.created_at ASC
     LIMIT 100`
  )
    .bind(communityId)
    .all();

  return c.json(results);
});

app.post("/api/communities/:id/messages", authMiddleware, async (c) => {
  const user = c.get("user");
  const communityId = c.req.param("id");
  const body = await c.req.json();

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  // Check membership
  const membership = await c.env.DB.prepare(
    "SELECT id FROM community_members WHERE community_id = ? AND profile_id = ?"
  )
    .bind(communityId, profile.id)
    .first();

  if (!membership) {
    return c.json({ error: "Must be a member to post messages" }, 403);
  }

  const result = await c.env.DB.prepare(
    `INSERT INTO community_messages (community_id, profile_id, message_text, updated_at)
     VALUES (?, ?, ?, CURRENT_TIMESTAMP)`
  )
    .bind(communityId, profile.id, body.message_text)
    .run();

  const message = await c.env.DB.prepare(
    `SELECT cm.*, p.full_name as sender_name, p.profile_photo_url as sender_photo
     FROM community_messages cm
     JOIN profiles p ON cm.profile_id = p.id
     WHERE cm.id = ?`
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(message, 201);
});

app.post("/api/communities/:id/join", authMiddleware, async (c) => {
  const user = c.get("user");
  const communityId = c.req.param("id");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  // Check if already a member
  const existing = await c.env.DB.prepare(
    "SELECT id FROM community_members WHERE community_id = ? AND profile_id = ?"
  )
    .bind(communityId, profile.id)
    .first();

  if (existing) {
    return c.json({ error: "Already a member" }, 400);
  }

  await c.env.DB.prepare(
    `INSERT INTO community_members (community_id, profile_id)
     VALUES (?, ?)`
  )
    .bind(communityId, profile.id)
    .run();

  // Update member count
  await c.env.DB.prepare(
    `UPDATE communities SET member_count = member_count + 1 WHERE id = ?`
  )
    .bind(communityId)
    .run();

  const community = await c.env.DB.prepare(
    "SELECT name FROM communities WHERE id = ?"
  )
    .bind(communityId)
    .first();

  if (community) {
    await logActivity(c.env.DB, profile.id as number, "community", { community_name: community.name });
  }

  return c.json({ success: true }, 201);
});

// Bookmarks endpoints
app.post("/api/bookmarks", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  // Check if already bookmarked
  const existing = await c.env.DB.prepare(
    "SELECT id FROM bookmarks WHERE listing_id = ? AND profile_id = ?"
  )
    .bind(body.listing_id, profile.id)
    .first();

  if (existing) {
    return c.json({ error: "Already bookmarked" }, 400);
  }

  await c.env.DB.prepare(
    `INSERT INTO bookmarks (listing_id, profile_id)
     VALUES (?, ?)`
  )
    .bind(body.listing_id, profile.id)
    .run();

  const listing = await c.env.DB.prepare(
    "SELECT title FROM listings WHERE id = ?"
  )
    .bind(body.listing_id)
    .first();

  if (listing) {
    await logActivity(c.env.DB, profile.id as number, "bookmark", { listing_title: listing.title });
  }

  return c.json({ success: true }, 201);
});

app.delete("/api/bookmarks/:listingId", authMiddleware, async (c) => {
  const user = c.get("user");
  const listingId = c.req.param("listingId");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM bookmarks WHERE listing_id = ? AND profile_id = ?"
  )
    .bind(listingId, profile.id)
    .run();

  return c.json({ success: true });
});

app.get("/api/bookmarks", authMiddleware, async (c) => {
  const user = c.get("user");

  const profile = await c.env.DB.prepare(
    "SELECT id FROM profiles WHERE user_id = ?"
  )
    .bind(user!.id)
    .first();

  if (!profile) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const { results } = await c.env.DB.prepare(
    `SELECT b.*, l.title, l.listing_type, l.location, l.is_remote, c.company_name
     FROM bookmarks b
     JOIN listings l ON b.listing_id = l.id
     JOIN companies c ON l.company_id = c.id
     WHERE b.profile_id = ?
     ORDER BY b.created_at DESC`
  )
    .bind(profile.id)
    .all();

  return c.json(results);
});

export default app;
