import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  UserPlus,
  AlertTriangle,
  CheckCircle,
  ThumbsUp,
  ThumbsDown,
  Mail,
  Shield,
} from "lucide-react";
import API from "../services/api";

function GroupTripPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [members, setMembers] = useState([]);
  const [consensus, setConsensus] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    role: "Member",
    interests: ["Sightseeing", "Food"],
    avoid: "seafood",
  });
  const [toast, setToast] = useState("");

  const loadGroup = async () => {
    try {
      setLoading(true);
      const [tripRes, groupRes] = await Promise.all([
        API.get(`/trips/${tripId}`),
        API.get(`/group/${tripId}`),
      ]);
      setTrip(tripRes.data.trip);
      setMembers(groupRes.data.members || []);
      setConsensus(groupRes.data.consensus || []);
      setConflicts(groupRes.data.conflicts || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroup();
  }, [tripId]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/group/${tripId}/members`, {
        name: newMember.name,
        email: newMember.email,
        role: newMember.role,
        interests: newMember.interests,
        avoid: newMember.avoid.split(",").map((s) => s.trim()),
      });
      setToast(`Invitation sent to ${newMember.name}!`);
      setNewMember({ name: "", email: "", role: "Member", interests: ["Sightseeing", "Food"], avoid: "" });
      setTimeout(() => setToast(""), 3500);
      loadGroup();
    } catch (err) {
      console.error(err);
      alert("Failed to add member");
    }
  };

  if (loading) {
    return <div className="p-16 text-center text-[#777]">Loading group trip details...</div>;
  }

  return (
    <div className="max-w-[1000px] mx-auto space-y-8 pb-16">
      {/* HEADER */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate(`/trips/${tripId}`)}
          className="w-10 h-10 rounded-full bg-white dark:bg-[#14171d] border border-[#eaeaea] dark:border-[#222731] flex items-center justify-center text-[#333] dark:text-white hover:bg-[#fafafa] dark:hover:bg-[#1e232c] transition shadow-xs"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-[28px] font-bold text-[#202020] dark:text-white tracking-[-0.5px]">
            Group Trip Collaboration
          </h1>
          <p className="text-[14px] text-[#777] dark:text-[#94a3b8]">
            {trip?.destination} • Invite friends, merge preferences, and resolve conflicts
          </p>
        </div>
      </div>

      {toast && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-[14px] font-medium rounded-2xl flex items-center gap-2">
          <CheckCircle size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* CONFLICT WARNINGS BANNER */}
      {conflicts.length > 0 && (
        <div className="p-5 rounded-[24px] bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 space-y-2">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-[15px]">
            <AlertTriangle size={18} />
            <span>Group Preference Conflicts Detected</span>
          </div>
          <ul className="space-y-1 pl-6 list-disc text-[13px] text-amber-800 dark:text-amber-300">
            {conflicts.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {/* CONSENSUS PROGRESS METRICS */}
      <div className="bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-8 shadow-xs space-y-6 transition-colors">
        <div>
          <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">
            Group Preference Consensus Summary
          </h3>
          <p className="text-[13px] text-[#777] dark:text-[#94a3b8]">
            Aggregated interest distribution across all traveling members
          </p>
        </div>

        <div className="space-y-4">
          {consensus.map((c) => (
            <div key={c.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-[14px]">
                <span className="font-semibold text-[#333] dark:text-[#cbd5e1]">{c.name}</span>
                <span className="font-bold text-[#ff573d]">{c.percentage}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#f0f0f0] dark:bg-[#1e232c] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#ff573d]"
                  style={{ width: `${c.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MEMBERS LIST & INVITE FORM */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* MEMBERS LIST */}
        <div className="md:col-span-7 bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-6 shadow-xs space-y-4 transition-colors">
          <h3 className="text-[17px] font-bold text-[#202020] dark:text-white">
            Trip Members ({members.length})
          </h3>

          {members.length === 0 ? (
            <p className="text-[14px] text-[#777] dark:text-[#94a3b8] p-6 text-center">
              No additional members invited yet. Invite your friends using the form!
            </p>
          ) : (
            <div className="space-y-3">
              {members.map((m) => (
                <div
                  key={m._id}
                  className="p-4 rounded-2xl border border-[#eee] dark:border-[#222731] bg-[#fafafa] dark:bg-[#181d26] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#202020] dark:bg-white text-white dark:text-[#121212] flex items-center justify-center font-bold text-[14px]">
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-[14px] font-bold text-[#202020] dark:text-white">{m.name}</h4>
                      <p className="text-[12px] text-[#777] dark:text-[#94a3b8]">{m.email}</p>
                    </div>
                  </div>
                  <span className="text-[12px] font-medium px-3 py-1 rounded-full bg-white dark:bg-[#14171d] border border-[#eaeaea] dark:border-[#222731] text-[#333] dark:text-[#cbd5e1]">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* INVITE NEW MEMBER */}
        <div className="md:col-span-5 bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-6 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center gap-2 text-[#202020] dark:text-white font-bold text-[17px]">
            <UserPlus size={20} className="text-[#ff573d]" />
            <span>Invite a Collaborator</span>
          </div>

          <form onSubmit={handleAddMember} className="space-y-3">
            <div>
              <label className="text-[12px] font-semibold text-[#555] dark:text-[#cbd5e1]">Full Name</label>
              <input
                type="text"
                required
                value={newMember.name}
                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                placeholder="e.g. Maya Lin"
                className="w-full h-[44px] px-3.5 rounded-xl border border-[#d5d5d5] dark:border-[#222731] bg-white dark:bg-[#181d26] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1"
              />
            </div>

            <div>
              <label className="text-[12px] font-semibold text-[#555] dark:text-[#cbd5e1]">Email Address</label>
              <input
                type="email"
                required
                value={newMember.email}
                onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                placeholder="maya@example.com"
                className="w-full h-[44px] px-3.5 rounded-xl border border-[#d5d5d5] dark:border-[#222731] bg-white dark:bg-[#181d26] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1"
              />
            </div>

            <div>
              <label className="text-[12px] font-semibold text-[#555] dark:text-[#cbd5e1]">Places/Foods to Avoid</label>
              <input
                type="text"
                value={newMember.avoid}
                onChange={(e) => setNewMember({ ...newMember, avoid: e.target.value })}
                placeholder="e.g. seafood, heights"
                className="w-full h-[44px] px-3.5 rounded-xl border border-[#d5d5d5] dark:border-[#222731] bg-white dark:bg-[#181d26] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1"
              />
            </div>

            <button
              type="submit"
              className="w-full h-[46px] rounded-full bg-[#ff573d] text-white text-[14px] font-medium hover:bg-[#f44d33] transition mt-2 shadow-xs"
            >
              Send Invite
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default GroupTripPage;
