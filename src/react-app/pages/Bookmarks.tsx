import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import AppLayout from "@/react-app/components/AppLayout";
import { Bookmark, MapPin, Trash2, Eye } from "lucide-react";
import EmptyState from "@/react-app/components/EmptyState";

interface BookmarkWithListing {
  id: number;
  listing_id: number;
  created_at: string;
  title: string;
  listing_type: string;
  location: string | null;
  is_remote: number;
  company_name: string;
}

export default function Bookmarks() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState<BookmarkWithListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchBookmarks();
    }
  }, [user, isPending, navigate]);

  const fetchBookmarks = async () => {
    try {
      const response = await fetch("/api/bookmarks");
      const data = await response.json();
      setBookmarks(data);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (listingId: number) => {
    try {
      const response = await fetch(`/api/bookmarks/${listingId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchBookmarks();
      }
    } catch (error) {
      console.error("Error removing bookmark:", error);
    }
  };

  if (isPending || !user) {
    return null;
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Saved Opportunities</h1>
          <p className="text-slate-300">Your bookmarked internships and jobs</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-teal-400 border-t-transparent rounded-full" />
          </div>
        ) : bookmarks.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No bookmarks yet"
            description="Save opportunities to view them later"
            actionLabel="Browse Opportunities"
            onAction={() => navigate("/listings")}
          />
        ) : (
          <div className="space-y-4">
            {bookmarks.map((bookmark) => (
              <div
                key={bookmark.id}
                className="glass rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-1">{bookmark.title}</h3>
                    <p className="text-slate-300 mb-3">{bookmark.company_name}</p>

                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {bookmark.is_remote ? "Remote" : bookmark.location || "Not specified"}
                      </div>
                      <span className="px-2 py-1 rounded bg-blue-500/20 text-blue-300">
                        {bookmark.listing_type}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/listings/${bookmark.listing_id}`)}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleRemove(bookmark.listing_id)}
                      className="p-2 rounded-lg bg-white/10 hover:bg-red-500/20 text-white hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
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
