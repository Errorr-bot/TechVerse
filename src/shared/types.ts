import z from "zod";

// Profile schemas
export const ProfileSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  username: z.string().nullable(),
  full_name: z.string().nullable(),
  headline: z.string().nullable(),
  bio: z.string().nullable(),
  profile_photo_url: z.string().nullable(),
  github_url: z.string().nullable(),
  linkedin_url: z.string().nullable(),
  portfolio_url: z.string().nullable(),
  resume_url: z.string().nullable(),
  location: z.string().nullable(),
  role: z.string(),
  is_verified: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const UpdateProfileSchema = z.object({
  username: z.string().min(3).max(30).optional(),
  full_name: z.string().max(100).optional(),
  headline: z.string().max(200).optional(),
  bio: z.string().max(1000).optional(),
  github_url: z.string().url().optional().or(z.literal("")),
  linkedin_url: z.string().url().optional().or(z.literal("")),
  portfolio_url: z.string().url().optional().or(z.literal("")),
  location: z.string().max(100).optional(),
});

export type Profile = z.infer<typeof ProfileSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

// Skill schemas
export const SkillSchema = z.object({
  id: z.number(),
  profile_id: z.number(),
  skill_name: z.string(),
  proficiency_level: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateSkillSchema = z.object({
  skill_name: z.string().min(1).max(50),
  proficiency_level: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
});

export type Skill = z.infer<typeof SkillSchema>;
export type CreateSkillInput = z.infer<typeof CreateSkillSchema>;

// Project schemas
export const ProjectSchema = z.object({
  id: z.number(),
  profile_id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  github_url: z.string().nullable(),
  deployment_url: z.string().nullable(),
  readme_content: z.string().nullable(),
  tech_stack: z.string().nullable(),
  is_published: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateProjectSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  github_url: z.string().url().optional().or(z.literal("")),
  deployment_url: z.string().url().optional().or(z.literal("")),
  tech_stack: z.string().max(500).optional(),
  is_published: z.boolean().optional(),
});

export const UpdateProjectSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  github_url: z.string().url().optional().or(z.literal("")),
  deployment_url: z.string().url().optional().or(z.literal("")),
  tech_stack: z.string().max(500).optional(),
  is_published: z.boolean().optional(),
});

export type Project = z.infer<typeof ProjectSchema>;
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>;

// Listing schemas
export const ListingSchema = z.object({
  id: z.number(),
  company_id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  listing_type: z.string(),
  location: z.string().nullable(),
  is_remote: z.number(),
  tech_stack: z.string().nullable(),
  experience_level: z.string().nullable(),
  stipend_min: z.number().nullable(),
  stipend_max: z.number().nullable(),
  application_deadline: z.string().nullable(),
  is_active: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Listing = z.infer<typeof ListingSchema>;

// Application schemas
export const ApplicationSchema = z.object({
  id: z.number(),
  listing_id: z.number(),
  profile_id: z.number(),
  status: z.string(),
  cover_letter: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateApplicationSchema = z.object({
  listing_id: z.number(),
  cover_letter: z.string().max(2000).optional(),
});

export type Application = z.infer<typeof ApplicationSchema>;
export type CreateApplicationInput = z.infer<typeof CreateApplicationSchema>;

// Community schemas
export const CommunitySchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  icon_url: z.string().nullable(),
  category: z.string().nullable(),
  member_count: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Community = z.infer<typeof CommunitySchema>;
