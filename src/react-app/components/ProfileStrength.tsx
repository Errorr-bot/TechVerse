import { CheckCircle2, Circle } from "lucide-react";

interface ProfileStrengthProps {
  profile: any;
  skillsCount: number;
  projectsCount: number;
}

export default function ProfileStrength({ profile, skillsCount, projectsCount }: ProfileStrengthProps) {
  const checks = [
    { label: "Profile photo", completed: !!profile.profile_photo_url },
    { label: "Full name", completed: !!profile.full_name },
    { label: "Headline", completed: !!profile.headline },
    { label: "Bio", completed: !!profile.bio },
    { label: "Location", completed: !!profile.location },
    { label: "GitHub profile", completed: !!profile.github_url },
    { label: "LinkedIn profile", completed: !!profile.linkedin_url },
    { label: "At least 3 skills", completed: skillsCount >= 3 },
    { label: "At least 1 project", completed: projectsCount >= 1 },
  ];

  const completedCount = checks.filter((c) => c.completed).length;
  const percentage = Math.round((completedCount / checks.length) * 100);

  const getStrengthColor = () => {
    if (percentage >= 80) return "from-green-500 to-emerald-500";
    if (percentage >= 50) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-pink-500";
  };

  const getStrengthLabel = () => {
    if (percentage >= 80) return "Strong";
    if (percentage >= 50) return "Good";
    return "Needs Work";
  };

  return (
    <div className="glass rounded-2xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-white">Profile Strength</h3>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-white">{percentage}%</span>
          <span className={`px-3 py-1 rounded-full bg-gradient-to-r ${getStrengthColor()} text-white text-sm font-medium`}>
            {getStrengthLabel()}
          </span>
        </div>
      </div>

      <div className="relative h-3 bg-white/10 rounded-full overflow-hidden mb-6">
        <div
          className={`absolute inset-y-0 left-0 bg-gradient-to-r ${getStrengthColor()} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="space-y-2">
        {checks.map((check, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            {check.completed ? (
              <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
            ) : (
              <Circle className="w-4 h-4 text-slate-500 flex-shrink-0" />
            )}
            <span className={check.completed ? "text-slate-300" : "text-slate-500"}>
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
