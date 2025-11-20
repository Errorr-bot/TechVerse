import { TrendingUp, Target, Award, Zap } from "lucide-react";

interface InsightsCardProps {
  totalApplications: number;
  acceptedApplications: number;
  profileCompleteness: number;
}

export default function InsightsCard({
  totalApplications,
  acceptedApplications,
  profileCompleteness,
}: InsightsCardProps) {
  const successRate =
    totalApplications > 0
      ? Math.round((acceptedApplications / totalApplications) * 100)
      : 0;

  const insights = [
    {
      icon: <Target className="w-5 h-5" />,
      label: "Success Rate",
      value: `${successRate}%`,
      description: `${acceptedApplications} of ${totalApplications} applications`,
      color: "text-green-400",
      bgColor: "bg-green-500/20",
    },
    {
      icon: <Award className="w-5 h-5" />,
      label: "Profile Score",
      value: `${profileCompleteness}%`,
      description: profileCompleteness >= 80 ? "Strong profile!" : "Keep improving",
      color: "text-blue-400",
      bgColor: "bg-blue-500/20",
    },
    {
      icon: <Zap className="w-5 h-5" />,
      label: "Activity Level",
      value: totalApplications >= 5 ? "High" : totalApplications >= 2 ? "Medium" : "Low",
      description: "Based on recent activity",
      color: "text-purple-400",
      bgColor: "bg-purple-500/20",
    },
  ];

  return (
    <div className="glass rounded-2xl p-6 border border-white/10">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-teal-400" />
        <h2 className="text-xl font-semibold text-white">Your Insights</h2>
      </div>
      <div className="space-y-3">
        {insights.map((insight, index) => (
          <div
            key={index}
            className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${insight.bgColor} flex items-center justify-center ${insight.color}`}>
                {insight.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-slate-300">{insight.label}</span>
                  <span className={`text-lg font-bold ${insight.color}`}>{insight.value}</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{insight.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
