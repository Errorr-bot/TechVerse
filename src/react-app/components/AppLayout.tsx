import { useAuth } from "@getmocha/users-service/react";
import { useNavigate, useLocation } from "react-router";
import {
  LayoutDashboard,
  User,
  Code2,
  Briefcase,
  Users,
  FileText,
  Bookmark,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navItems = [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/profile", icon: User, label: "Profile" },
    { path: "/projects", icon: Code2, label: "Projects" },
    { path: "/listings", icon: Briefcase, label: "Internships" },
    { path: "/communities", icon: Users, label: "Communities" },
    { path: "/applications", icon: FileText, label: "Applications" },
    { path: "/bookmarks", icon: Bookmark, label: "Bookmarks" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:block fixed left-0 top-0 bottom-0 w-64 glass border-r border-white/10 p-6">
        <div className="flex items-center gap-3 mb-8">
          <img
            src="https://mocha-cdn.com/019aa1ba-198f-7d17-840e-d1456bca2aec/public-logo.png"
            alt="TechVerse"
            className="w-10 h-10 rounded-xl"
          />
          <span className="text-xl font-bold gradient-text">TechVerse</span>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-primary text-white shadow-lg"
                    : "text-slate-300 hover:bg-white/10"
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="absolute bottom-6 left-6 right-6 flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-white/10 font-medium transition-all duration-300"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 glass border-b border-white/10 p-4 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="https://mocha-cdn.com/019aa1ba-198f-7d17-840e-d1456bca2aec/public-logo.png"
              alt="TechVerse"
              className="w-8 h-8 rounded-lg"
            />
            <span className="text-lg font-bold gradient-text">TechVerse</span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-white"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 pt-16">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="relative glass border-r border-white/10 w-64 h-full p-6">
            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-primary text-white shadow-lg"
                        : "text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => {
                handleLogout();
                setIsMobileMenuOpen(false);
              }}
              className="absolute bottom-6 left-6 right-6 flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-white/10 font-medium transition-all duration-300"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="lg:ml-64 p-6 lg:p-8 pt-20 lg:pt-8">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
