import { useAuth } from "@getmocha/users-service/react";
import { useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import AppLayout from "@/react-app/components/AppLayout";
import {
  MapPin,
  DollarSign,
  Briefcase,
  CheckCircle2,
  Globe,
  ArrowLeft,
  Send,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";

interface ListingDetail {
  id: number;
  title: string;
  description: string | null;
  listing_type: string;
  location: string | null;
  is_remote: number;
  tech_stack: string | null;
  experience_level: string | null;
  stipend_min: number | null;
  stipend_max: number | null;
  application_deadline: string | null;
  company_name: string;
  logo_url: string | null;
  company_description: string | null;
  website_url: string | null;
  company_verified: number;
}

export default function ListingDetail() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user && id) {
      fetchListing();
      checkBookmarkStatus();
      checkApplicationStatus();
    }
  }, [user, isPending, navigate, id]);

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/listings/${id}`);
      const data = await response.json();
      setListing(data);
    } catch (error) {
      console.error("Error fetching listing:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkBookmarkStatus = async () => {
    try {
      const response = await fetch("/api/bookmarks");
      const bookmarks = await response.json();
      setIsBookmarked(bookmarks.some((b: any) => b.listing_id === parseInt(id!)));
    } catch (error) {
      console.error("Error checking bookmark:", error);
    }
  };

  const checkApplicationStatus = async () => {
    try {
      const response = await fetch("/api/applications");
      const applications = await response.json();
      setHasApplied(applications.some((a: any) => a.listing_id === parseInt(id!)));
    } catch (error) {
      console.error("Error checking application:", error);
    }
  };

  const handleBookmark = async () => {
    try {
      if (isBookmarked) {
        await fetch(`/api/bookmarks/${id}`, { method: "DELETE" });
        setIsBookmarked(false);
      } else {
        await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listing_id: parseInt(id!) }),
        });
        setIsBookmarked(true);
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_id: parseInt(id!),
          cover_letter: coverLetter,
        }),
      });

      if (response.ok) {
        setHasApplied(true);
        setShowApplyModal(false);
        setCoverLetter("");
      }
    } catch (error) {
      console.error("Error applying:", error);
    }
  };

  if (isPending || !user || isLoading) {
    return null;
  }

  if (!listing) {
    return (
      <AppLayout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-white mb-2">Listing not found</h2>
          <button
            onClick={() => navigate("/listings")}
            className="text-teal-400 hover:underline"
          >
            Back to listings
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl">
        <button
          onClick={() => navigate("/listings")}
          className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to listings
        </button>

        <div className="glass rounded-2xl p-8 border border-white/10">
          <div className="flex gap-6 mb-6">
            {listing.logo_url ? (
              <img
                src={listing.logo_url}
                alt={listing.company_name}
                className="w-20 h-20 rounded-xl object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-gradient-primary flex items-center justify-center">
                <Briefcase className="w-10 h-10 text-white" />
              </div>
            )}

            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-2">{listing.title}</h1>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl text-slate-300 font-medium">{listing.company_name}</span>
                {listing.company_verified === 1 && (
                  <CheckCircle2 className="w-5 h-5 text-teal-400" />
                )}
              </div>

              <div className="flex flex-wrap gap-3 text-slate-300">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {listing.is_remote ? "Remote" : listing.location || "Not specified"}
                </div>
                {(listing.stipend_min || listing.stipend_max) && (
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    {listing.stipend_min && listing.stipend_max
                      ? `$${listing.stipend_min.toLocaleString()} - $${listing.stipend_max.toLocaleString()}`
                      : listing.stipend_min
                      ? `From $${listing.stipend_min.toLocaleString()}`
                      : `Up to $${listing.stipend_max?.toLocaleString()}`}
                  </div>
                )}
                {listing.website_url && (
                  <a
                    href={listing.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-teal-400 transition-colors"
                  >
                    <Globe className="w-4 h-4" />
                    Website
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3 mb-8">
            {hasApplied ? (
              <button
                disabled
                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-green-500/20 text-green-300 font-semibold cursor-not-allowed"
              >
                <CheckCircle2 className="w-5 h-5" />
                Applied
              </button>
            ) : (
              <button
                onClick={() => setShowApplyModal(true)}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl gradient-primary text-white font-semibold hover:scale-105 transition-all duration-300"
              >
                <Send className="w-5 h-5" />
                Apply Now
              </button>
            )}
            <button
              onClick={handleBookmark}
              className={`px-6 py-4 rounded-xl font-semibold transition-all duration-300 ${
                isBookmarked
                  ? "bg-teal-500/20 text-teal-300"
                  : "bg-white/10 hover:bg-white/20 text-white"
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-5 h-5" />
              ) : (
                <Bookmark className="w-5 h-5" />
              )}
            </button>
          </div>

          {listing.description && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-3">About the Role</h2>
              <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                {listing.description}
              </p>
            </div>
          )}

          {listing.company_description && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-3">About {listing.company_name}</h2>
              <p className="text-slate-300 leading-relaxed">{listing.company_description}</p>
            </div>
          )}

          {listing.tech_stack && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-3">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {listing.tech_stack.split(",").map((tech, i) => (
                  <span
                    key={i}
                    className="px-4 py-2 rounded-full bg-teal-500/20 text-teal-300 font-medium"
                  >
                    {tech.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {listing.experience_level && (
            <div className="flex items-center gap-2">
              <span className="text-slate-300">Experience Level:</span>
              <span className="px-4 py-2 rounded-full bg-blue-500/20 text-blue-300 font-medium">
                {listing.experience_level}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowApplyModal(false)}
          />
          <div className="relative glass rounded-2xl p-8 border border-white/10 max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-white mb-6">Apply for {listing.title}</h2>
            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Cover Letter (Optional)
                </label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 resize-none"
                  placeholder="Tell the company why you're a great fit for this role..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl gradient-primary text-white font-semibold hover:scale-105 transition-all duration-300"
                >
                  Submit Application
                </button>
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
