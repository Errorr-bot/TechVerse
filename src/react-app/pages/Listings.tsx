import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import AppLayout from "@/react-app/components/AppLayout";
import { MapPin, DollarSign, Briefcase, CheckCircle2, ExternalLink, Search, Filter, X } from "lucide-react";

interface ListingWithCompany {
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
  company_name: string;
  logo_url: string | null;
  company_verified: number;
  created_at: string;
}

export default function Listings() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<ListingWithCompany[]>([]);
  const [filteredListings, setFilteredListings] = useState<ListingWithCompany[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    remote: false,
    internship: false,
    fullTime: false,
  });

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchListings();
    }
  }, [user, isPending, navigate]);

  const fetchListings = async () => {
    try {
      const response = await fetch("/api/listings");
      const data = await response.json();
      setListings(data);
      setFilteredListings(data);
    } catch (error) {
      console.error("Error fetching listings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let results = [...listings];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      results = results.filter(
        (listing) =>
          listing.title.toLowerCase().includes(query) ||
          listing.company_name.toLowerCase().includes(query) ||
          listing.tech_stack?.toLowerCase().includes(query)
      );
    }

    // Apply category filters
    if (filters.remote) {
      results = results.filter((listing) => listing.is_remote === 1);
    }
    if (filters.internship) {
      results = results.filter((listing) => listing.listing_type.toLowerCase().includes("intern"));
    }
    if (filters.fullTime) {
      results = results.filter((listing) => listing.listing_type.toLowerCase().includes("full"));
    }

    setFilteredListings(results);
  }, [searchQuery, filters, listings]);

  const clearFilters = () => {
    setSearchQuery("");
    setFilters({ remote: false, internship: false, fullTime: false });
  };

  const hasActiveFilters = searchQuery || filters.remote || filters.internship || filters.fullTime;

  if (isPending || !user) {
    return null;
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Internships & Jobs</h1>
          <p className="text-slate-300">Discover opportunities that match your skills</p>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, company, or technology..."
              className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-slate-300">
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            <button
              onClick={() => setFilters({ ...filters, remote: !filters.remote })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                filters.remote
                  ? "bg-teal-500/20 text-teal-300 border border-teal-500/50"
                  : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10"
              }`}
            >
              Remote
            </button>
            <button
              onClick={() => setFilters({ ...filters, internship: !filters.internship })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                filters.internship
                  ? "bg-blue-500/20 text-blue-300 border border-blue-500/50"
                  : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10"
              }`}
            >
              Internship
            </button>
            <button
              onClick={() => setFilters({ ...filters, fullTime: !filters.fullTime })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                filters.fullTime
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/50"
                  : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10"
              }`}
            >
              Full-time
            </button>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-4 py-2 rounded-lg bg-red-500/20 text-red-300 border border-red-500/50 text-sm font-medium hover:bg-red-500/30 transition-colors"
              >
                <X className="w-4 h-4" />
                Clear All
              </button>
            )}
            <span className="ml-auto text-sm text-slate-400">
              {filteredListings.length} {filteredListings.length === 1 ? "opportunity" : "opportunities"}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-teal-400 border-t-transparent rounded-full" />
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="glass rounded-2xl p-12 border border-white/10 text-center">
            <Briefcase className="w-16 h-16 mx-auto mb-4 text-slate-400" />
            <h3 className="text-xl font-semibold text-white mb-2">
              {hasActiveFilters ? "No matching listings" : "No listings available"}
            </h3>
            <p className="text-slate-400 mb-4">
              {hasActiveFilters
                ? "Try adjusting your search or filters"
                : "Check back soon for new opportunities!"}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredListings.map((listing) => (
              <div
                key={listing.id}
                onClick={() => navigate(`/listings/${listing.id}`)}
                className="glass rounded-2xl p-6 border border-white/10 hover:bg-white/10 hover-glow transition-all duration-300 cursor-pointer group"
              >
                <div className="flex gap-6">
                  {/* Company Logo */}
                  <div className="flex-shrink-0">
                    {listing.logo_url ? (
                      <img
                        src={listing.logo_url}
                        alt={listing.company_name}
                        className="w-16 h-16 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-gradient-primary flex items-center justify-center">
                        <Briefcase className="w-8 h-8 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-semibold text-white group-hover:text-teal-300 transition-colors mb-1">
                          {listing.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-300 font-medium">{listing.company_name}</span>
                          {listing.company_verified === 1 && (
                            <CheckCircle2 className="w-4 h-4 text-teal-400" />
                          )}
                        </div>
                      </div>
                      <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-teal-400 transition-colors" />
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300 mb-4">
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
                      {listing.experience_level && (
                        <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-medium">
                          {listing.experience_level}
                        </span>
                      )}
                    </div>

                    {listing.tech_stack && (
                      <div className="flex flex-wrap gap-2">
                        {listing.tech_stack.split(",").slice(0, 5).map((tech, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-medium"
                          >
                            {tech.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
