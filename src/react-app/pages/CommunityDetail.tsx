import { useAuth } from "@getmocha/users-service/react";
import { useNavigate, useParams } from "react-router";
import { useEffect, useState, useRef } from "react";
import AppLayout from "@/react-app/components/AppLayout";
import { ArrowLeft, Send, Users } from "lucide-react";

interface Community {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  member_count: number;
}

interface Message {
  id: number;
  profile_id: number;
  message_text: string;
  created_at: string;
  sender_name: string;
  sender_photo: string;
}

export default function CommunityDetail() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [community, setCommunity] = useState<Community | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isMember, setIsMember] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user && id) {
      fetchCommunity();
      checkMembership();
      fetchMessages();
      
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [user, isPending, navigate, id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchCommunity = async () => {
    try {
      const response = await fetch(`/api/communities/${id}`);
      const data = await response.json();
      setCommunity(data);
    } catch (error) {
      console.error("Error fetching community:", error);
    }
  };

  const checkMembership = async () => {
    try {
      const response = await fetch(`/api/communities/${id}/membership`);
      const data = await response.json();
      setIsMember(data.isMember);
    } catch (error) {
      console.error("Error checking membership:", error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(`/api/communities/${id}/messages`);
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleJoin = async () => {
    try {
      const response = await fetch(`/api/communities/${id}/join`, {
        method: "POST",
      });

      if (response.ok) {
        setIsMember(true);
        await fetchCommunity();
      }
    } catch (error) {
      console.error("Error joining community:", error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !isMember) return;

    try {
      const response = await fetch(`/api/communities/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message_text: newMessage }),
      });

      if (response.ok) {
        setNewMessage("");
        await fetchMessages();
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  if (isPending || !user || !community) {
    return null;
  }

  return (
    <AppLayout>
      <div className="space-y-6 max-w-5xl">
        <button
          onClick={() => navigate("/communities")}
          className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to communities
        </button>

        <div className="glass rounded-2xl p-6 border border-white/10">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-2">{community.name}</h1>
              {community.description && (
                <p className="text-slate-300 mb-3">{community.description}</p>
              )}
              <div className="flex items-center gap-4 text-sm text-slate-400">
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  <span>{community.member_count} members</span>
                </div>
                {community.category && (
                  <span className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300">
                    {community.category}
                  </span>
                )}
              </div>
            </div>

            {!isMember && (
              <button
                onClick={handleJoin}
                className="px-6 py-3 rounded-xl gradient-primary text-white font-medium hover:scale-105 transition-all duration-300"
              >
                Join Community
              </button>
            )}
          </div>
        </div>

        {isMember ? (
          <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-white/5">
              <h2 className="text-xl font-semibold text-white">Community Chat</h2>
            </div>

            <div className="h-[500px] overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-transparent to-black/20">
              {messages.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <p>No messages yet. Be the first to start the conversation!</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div key={message.id} className="flex gap-3">
                    <img
                      src={message.sender_photo || "https://via.placeholder.com/40"}
                      alt={message.sender_name}
                      className="w-10 h-10 rounded-full flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="font-semibold text-white">{message.sender_name}</span>
                        <span className="text-xs text-slate-400">
                          {new Date(message.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{message.message_text}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-white/10 bg-white/5">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="px-6 py-3 rounded-xl gradient-primary text-white font-medium hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="glass rounded-2xl p-12 border border-white/10 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-slate-400" />
            <h3 className="text-xl font-semibold text-white mb-2">Join to participate</h3>
            <p className="text-slate-400 mb-6">
              Join this community to chat with other members
            </p>
            <button
              onClick={handleJoin}
              className="px-8 py-3 rounded-xl gradient-primary text-white font-semibold hover:scale-105 transition-all duration-300"
            >
              Join Community
            </button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
