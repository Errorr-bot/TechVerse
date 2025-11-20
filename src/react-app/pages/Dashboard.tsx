import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import AppLayout from "@/react-app/components/AppLayout";
import ProfileStrength from "@/react-app/components/ProfileStrength";
import RecentActivity from "@/react-app/components/RecentActivity";
import RecommendedListings from "@/react-app/components/RecommendedListings";
import InsightsCard from "@/react-app/components/InsightsCard";
import { Briefcase, Code2, Users, TrendingUp, Bookmark, FileText } from "lucide-react";

interface DashboardStats {
  projects: number;
  applications: number;
  communities: number;
  bookmarks: number;
  skills: number;
}

export default function Dashboard() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<DashboardStats>({
    projects: 0,
    applications: 0,
    communities: 0,
    bookmarks: 0,
    skills: 0,
  });
  const [activities, setActivities] = useState<any[]>([]);
  const [recommendedListings, setRecommendedListings] = useState<any[]>([]);
  const [acceptedApplications, setAcceptedApplications] = useState(0);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchProfile();
      fetchStats();
      fetchActivities();
      fetchRecommendedListings();
    }
  }, [user, isPending, navigate]);

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/users/me");
      const data = await response.json();
      
      if (!data.profile) {
        navigate("/profile/setup");
      } else {
        setProfile(data.profile);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const [projectsRes, applicationsRes, bookmarksRes, skillsRes] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/applications"),
        fetch("/api/bookmarks"),
        fetch("/api/skills"),
      ]);

      const projects = await projectsRes.json();
      const applications = await applicationsRes.json();
      const bookmarks = await bookmarksRes.json();
      const skills = await skillsRes.json();

      const accepted = applications.filter((app: any) => app.status === "accepted").length;
      setAcceptedApplications(accepted);

      setStats({
        projects: projects.length || 0,
        applications: applications.length || 0,
        communities: 0,
        bookmarks: bookmarks.length || 0,
        skills: skills.length || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchActivities = async () => {
    try {
      const response = await fetch("/api/activities");
      const data = await response.json();
      setActivities(data);
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  };

  const fetchRecommendedListings = async () => {
    try {
      const response = await fetch("/api/listings/recommended");
      const data = await response.json();
      setRecommendedListings(data);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    }
  };

  if (isPending || !user || !profile) {
    return null;
  }

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="glass rounded-2xl p-8 border border-white/10">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Welcome back, {profile.full_name || user.google_user_data.name}!
              </h1>
              <p className="text-slate-300">
                {profile.headline || "Ready to take your tech career to the next level?"}
              </p>
            </div>
            <img
              src={profile.profile_photo_url || user.google_user_data.picture}
              alt="Profile"
              className="w-16 h-16 rounded-full border-2 border-teal-400"
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={<Code2 className="w-6 h-6" />}
            label="Projects"
            value={stats.projects}
            gradient="from-teal-500 to-cyan-500"
            onClick={() => navigate("/projects")}
          />
          <StatCard
            icon={<FileText className="w-6 h-6" />}
            label="Applications"
            value={stats.applications}
            gradient="from-blue-500 to-indigo-500"
            onClick={() => navigate("/applications")}
          />
          <StatCard
            icon={<Bookmark className="w-6 h-6" />}
            label="Bookmarks"
            value={stats.bookmarks}
            gradient="from-purple-500 to-pink-500"
            onClick={() => navigate("/bookmarks")}
          />
          <StatCard
            icon={<Users className="w-6 h-6" />}
            label="Communities"
            value={stats.communities}
            gradient="from-orange-500 to-red-500"
            onClick={() => navigate("/communities")}
          />
        </div>

        {/* Insights & Profile Strength */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <InsightsCard
            totalApplications={stats.applications}
            acceptedApplications={acceptedApplications}
            profileCompleteness={
              Math.round(
                ([
                  !!profile.profile_photo_url,
                  !!profile.full_name,
                  !!profile.headline,
                  !!profile.bio,
                  !!profile.location,
                  !!profile.github_url,
                  !!profile.linkedin_url,
                  stats.skills >= 3,
                  stats.projects >= 1,
                ].filter(Boolean).length /
                  9) *
                  100
              )
            }
          />
          <ProfileStrength
            profile={profile}
            skillsCount={stats.skills}
            projectsCount={stats.projects}
          />
        </div>

        {/* Activity & Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentActivity activities={activities} />
          <RecommendedListings listings={recommendedListings} />
        </div>

        {/* Quick Actions */}
        <div className="glass rounded-2xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <ActionCard
              icon={<Briefcase className="w-6 h-6" />}
              title="Browse Internships"
              description="Find opportunities"
              onClick={() => navigate("/listings")}
            />
            <ActionCard
              icon={<Code2 className="w-6 h-6" />}
              title="Add Project"
              description="Showcase your work"
              onClick={() => navigate("/projects")}
            />
            <ActionCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Update Profile"
              description="Keep it current"
              onClick={() => navigate("/profile")}
            />
            <ActionCard
              icon={<Users className="w-6 h-6" />}
              title="Join Communities"
              description="Connect with peers"
              onClick={() => navigate("/communities")}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  gradient: string;
  onClick?: () => void;
}

function StatCard({ icon, label, value, gradient, onClick }: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className="glass rounded-xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
          <div className="text-white">{icon}</div>
        </div>
        <span className="text-3xl font-bold text-white">{value}</span>
      </div>
      <p className="text-slate-300 font-medium">{label}</p>
    </div>
  );
}

interface ActionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick?: () => void;
}

function ActionCard({ icon, title, description, onClick }: ActionCardProps) {
  return (
    <button
      onClick={onClick}
      className="text-left p-6 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-300 group"
    >
      <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
        <div className="text-white">{icon}</div>
      </div>
      <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
      <p className="text-sm text-slate-400">{description}</p>
    </button>
  );
}
