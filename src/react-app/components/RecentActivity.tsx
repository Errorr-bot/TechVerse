import { Clock, Code2, Users, FileText, Bookmark } from "lucide-react";

interface Activity {
  id: number;
  activity_type: string;
  activity_data: string;
  created_at: string;
}

interface RecentActivityProps {
  activities: Activity[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case "application":
        return <FileText className="w-4 h-4" />;
      case "project":
        return <Code2 className="w-4 h-4" />;
      case "bookmark":
        return <Bookmark className="w-4 h-4" />;
      case "community":
        return <Users className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "application":
        return "bg-blue-500/20 text-blue-300";
      case "project":
        return "bg-teal-500/20 text-teal-300";
      case "bookmark":
        return "bg-purple-500/20 text-purple-300";
      case "community":
        return "bg-orange-500/20 text-orange-300";
      default:
        return "bg-slate-500/20 text-slate-300";
    }
  };

  const formatActivityText = (type: string, data: string) => {
    try {
      const parsedData = JSON.parse(data);
      switch (type) {
        case "application":
          return `Applied to ${parsedData.listing_title}`;
        case "project":
          return `Added project: ${parsedData.title}`;
        case "bookmark":
          return `Saved ${parsedData.listing_title}`;
        case "community":
          return `Joined ${parsedData.community_name}`;
        default:
          return data;
      }
    } catch {
      return data;
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  if (activities.length === 0) {
    return (
      <div className="glass rounded-2xl p-8 border border-white/10">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
        <div className="text-center py-8">
          <Clock className="w-12 h-12 mx-auto mb-3 text-slate-400" />
          <p className="text-slate-400">No recent activity</p>
          <p className="text-sm text-slate-500 mt-1">
            Start applying to jobs or building projects
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 border border-white/10">
      <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${getActivityColor(
                activity.activity_type
              )}`}
            >
              {getActivityIcon(activity.activity_type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white">
                {formatActivityText(activity.activity_type, activity.activity_data)}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {getTimeAgo(activity.created_at)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
