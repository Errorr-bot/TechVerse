import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import AppLayout from "@/react-app/components/AppLayout";
import { FileText, Clock, CheckCircle2, XCircle, Eye } from "lucide-react";
import EmptyState from "@/react-app/components/EmptyState";

interface ApplicationWithListing {
  id: number;
  listing_id: number;
  status: string;
  cover_letter: string | null;
  created_at: string;
  listing_title: string;
  listing_type: string;
  company_name: string;
}

export default function Applications() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<ApplicationWithListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchApplications();
    }
  }, [user, isPending, navigate]);

  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/applications");
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-400" />;
      case "accepted":
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-300";
      case "accepted":
        return "bg-green-500/20 text-green-300";
      case "rejected":
        return "bg-red-500/20 text-red-300";
      default:
        return "bg-slate-500/20 text-slate-300";
    }
  };

  if (isPending || !user) {
    return null;
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Applications</h1>
          <p className="text-slate-300">Track your internship and job applications</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-teal-400 border-t-transparent rounded-full" />
          </div>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No applications yet"
            description="Start applying to internships and jobs"
            actionLabel="Browse Opportunities"
            onAction={() => navigate("/listings")}
          />
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <div
                key={application.id}
                className="glass rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-1">
                      {application.listing_title}
                    </h3>
                    <p className="text-slate-300">{application.company_name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(application.status)}
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          application.status
                        )}`}
                      >
                        {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                      </span>
                    </div>
                    <button
                      onClick={() => navigate(`/listings/${application.listing_id}`)}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-slate-400">
                  <span>Applied {new Date(application.created_at).toLocaleDateString()}</span>
                  <span>•</span>
                  <span className="px-2 py-1 rounded bg-blue-500/20 text-blue-300">
                    {application.listing_type}
                  </span>
                </div>

                {application.cover_letter && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-sm font-medium text-slate-300 mb-2">Cover Letter</p>
                    <p className="text-sm text-slate-400 line-clamp-3">
                      {application.cover_letter}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
