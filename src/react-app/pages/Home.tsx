import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { ArrowRight, Rocket, Users, Briefcase, Code2, Sparkles } from "lucide-react";
import { useEffect } from "react";

export default function Home() {
  const { user, isPending, redirectToLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
        <div className="animate-spin">
          <Sparkles className="w-10 h-10 text-teal-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 overflow-hidden">
      {/* Hero Section */}
      <div className="relative">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-teal-500/20 to-transparent rounded-full blur-3xl animate-float"></div>
          <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-purple-500/20 to-transparent rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        </div>

        {/* Navigation */}
        <nav className="relative z-10 px-6 py-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="https://mocha-cdn.com/019aa1ba-198f-7d17-840e-d1456bca2aec/public-logo.png"
                alt="TechVerse"
                className="w-10 h-10 rounded-xl"
              />
              <span className="text-2xl font-bold gradient-text">TechVerse</span>
            </div>
            <button
              onClick={redirectToLogin}
              className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 text-white font-medium transition-all duration-300 hover:scale-105"
            >
              Sign In
            </button>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-teal-400/30 text-teal-300 text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              Your Tech Career Starts Here
            </div>
            
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-white mb-6 leading-tight">
              Build Your
              <br />
              <span className="gradient-text">Tech Future</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto mb-12 leading-relaxed">
              Connect with mentors, discover internships, showcase projects, and grow your skills in one powerful platform designed for tech students.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={redirectToLogin}
                className="group px-8 py-4 rounded-xl gradient-primary text-white font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-teal-500/50 flex items-center gap-2"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={<Code2 className="w-8 h-8" />}
            title="Build Portfolio"
            description="Showcase your projects with auto-imported GitHub repos and custom descriptions"
            gradient="from-teal-500 to-cyan-500"
          />
          <FeatureCard
            icon={<Briefcase className="w-8 h-8" />}
            title="Find Internships"
            description="Access real-time opportunities from verified companies across the tech industry"
            gradient="from-blue-500 to-indigo-500"
          />
          <FeatureCard
            icon={<Users className="w-8 h-8" />}
            title="Join Communities"
            description="Connect with peers in specialized tech communities and grow together"
            gradient="from-purple-500 to-pink-500"
          />
          <FeatureCard
            icon={<Rocket className="w-8 h-8" />}
            title="AI Mentor"
            description="Get personalized guidance, resume reviews, and career roadmaps from AI"
            gradient="from-orange-500 to-red-500"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 border-t border-white/10 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src="https://mocha-cdn.com/019aa1ba-198f-7d17-840e-d1456bca2aec/public-logo.png"
                alt="TechVerse"
                className="w-8 h-8 rounded-lg"
              />
              <span className="text-lg font-semibold text-white">TechVerse</span>
            </div>
            <p className="text-slate-400 text-sm">
              © 2025 TechVerse. Empowering the next generation of tech professionals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
}

function FeatureCard({ icon, title, description, gradient }: FeatureCardProps) {
  return (
    <div className="group p-6 rounded-2xl glass hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-xl">
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        <div className="text-white">{icon}</div>
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-slate-300 leading-relaxed">{description}</p>
    </div>
  );
}
