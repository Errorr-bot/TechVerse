import { useNavigate } from "react-router";
import { MapPin, Briefcase, TrendingUp } from "lucide-react";

interface Listing {
  id: number;
  title: string;
  company_name: string;
  location: string | null;
  is_remote: number;
  listing_type: string;
}

interface RecommendedListingsProps {
  listings: Listing[];
}

export default function RecommendedListings({ listings }: RecommendedListingsProps) {
  const navigate = useNavigate();

  if (listings.length === 0) {
    return null;
  }

  return (
    <div className="glass rounded-2xl p-6 border border-white/10">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-teal-400" />
        <h2 className="text-xl font-semibold text-white">Recommended for You</h2>
      </div>
      <div className="space-y-3">
        {listings.slice(0, 3).map((listing) => (
          <div
            key={listing.id}
            onClick={() => navigate(`/listings/${listing.id}`)}
            className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer transition-all duration-300 group"
          >
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold group-hover:text-teal-300 transition-colors truncate">
                  {listing.title}
                </h3>
                <p className="text-sm text-slate-300 truncate">{listing.company_name}</p>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                  <MapPin className="w-3 h-3" />
                  <span>{listing.is_remote ? "Remote" : listing.location || "Not specified"}</span>
                  <span>•</span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                    {listing.listing_type}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => navigate("/listings")}
        className="w-full mt-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors"
      >
        View All Opportunities
      </button>
    </div>
  );
}
