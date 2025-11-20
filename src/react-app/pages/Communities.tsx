import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import AppLayout from "@/react-app/components/AppLayout";
import { Users, UserPlus, Search } from "lucide-react";
import type { Community } from "@/shared/types";
import EmptyState from "@/react-app/components/EmptyState";

export default function Communities() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [filteredCommunities, setFilteredCommunities] = useState<Community[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchCommunities();
    }
  }, [user, isPending, navigate]);

  const fetchCommunities = async () => {
    try {
      const response = await fetch("/api/communities");
      const data = await response.json();
      setCommunities(data);
      setFilteredCommunities(data);
    } catch (error) {
      console.error("Error fetching communities:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredCommunities(communities);
      return;
    }

    const lowercaseQuery = query.toLowerCase();
    const filtered = communities.filter(
      (community) =>
        community.name.toLowerCase().includes(lowercaseQuery) ||
        community.description?.toLowerCase().includes(lowercaseQuery) ||
        community.category?.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredCommunities(filtered);
  };

  const handleViewCommunity = (communityId: number) => {
    navigate(`/communities/${communityId}`);
  };

  if (isPending || !user) {
    return null;
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Communities</h1>
          <p className="text-slate-300">Connect with peers who share your interests</p>
        </div>

        {communities.length > 0 && (
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search communities..."
              className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-colors"
            />
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-teal-400 border-t-transparent rounded-full" />
          </div>
        ) : communities.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No communities yet"
            description="Communities will be available soon!"
          />
        ) : filteredCommunities.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No communities found"
            description="Try adjusting your search"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCommunities.map((community) => (
              <div
                key={community.id}
                className="glass rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300"
              >
                {community.icon_url ? (
                  <img
                    src={community.icon_url}
                    alt={community.name}
                    className="w-16 h-16 rounded-xl mb-4"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-gradient-primary flex items-center justify-center mb-4">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                )}

                <h3 className="text-xl font-semibold text-white mb-2">{community.name}</h3>
                {community.description && (
                  <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                    {community.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    {community.member_count.toLocaleString()} members
                  </span>
                  <button
                    onClick={() => handleViewCommunity(community.id)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-white font-medium hover:scale-105 transition-all duration-300"
                  >
                    <UserPlus className="w-4 h-4" />
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
