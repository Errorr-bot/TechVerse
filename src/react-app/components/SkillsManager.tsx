import { useState, useEffect } from "react";
import { Plus, X, Award } from "lucide-react";

interface Skill {
  id: number;
  skill_name: string;
  proficiency_level: string | null;
}

interface SkillsManagerProps {
  profileId: number;
}

export default function SkillsManager({ profileId }: SkillsManagerProps) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [proficiency, setProficiency] = useState<string>("intermediate");

  useEffect(() => {
    fetchSkills();
  }, [profileId]);

  const fetchSkills = async () => {
    try {
      const response = await fetch("/api/skills");
      const data = await response.json();
      setSkills(data);
    } catch (error) {
      console.error("Error fetching skills:", error);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newSkill.trim()) return;

    try {
      const response = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skill_name: newSkill,
          proficiency_level: proficiency,
        }),
      });

      if (response.ok) {
        await fetchSkills();
        setNewSkill("");
        setProficiency("intermediate");
        setIsAdding(false);
      }
    } catch (error) {
      console.error("Error adding skill:", error);
    }
  };

  const handleDeleteSkill = async (id: number) => {
    try {
      const response = await fetch(`/api/skills/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchSkills();
      }
    } catch (error) {
      console.error("Error deleting skill:", error);
    }
  };

  const getProficiencyColor = (level: string | null) => {
    switch (level) {
      case "beginner":
        return "bg-blue-500/20 text-blue-300";
      case "intermediate":
        return "bg-teal-500/20 text-teal-300";
      case "advanced":
        return "bg-purple-500/20 text-purple-300";
      case "expert":
        return "bg-orange-500/20 text-orange-300";
      default:
        return "bg-slate-500/20 text-slate-300";
    }
  };

  return (
    <div className="glass rounded-2xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Award className="w-6 h-6 text-teal-400" />
          <h2 className="text-2xl font-bold text-white">Skills</h2>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Skill
          </button>
        )}
      </div>

      {isAdding && (
        <form onSubmit={handleAddSkill} className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Skill Name
              </label>
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="e.g., React, Python, Machine Learning"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Proficiency Level
              </label>
              <div className="grid grid-cols-4 gap-2">
                {["beginner", "intermediate", "advanced", "expert"].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setProficiency(level)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      proficiency === level
                        ? "bg-teal-500 text-white"
                        : "bg-white/10 text-slate-300 hover:bg-white/20"
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 rounded-lg gradient-primary text-white font-medium hover:scale-105 transition-all duration-300"
              >
                Add Skill
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setNewSkill("");
                  setProficiency("intermediate");
                }}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {skills.length === 0 && !isAdding ? (
        <div className="text-center py-8 text-slate-400">
          <p>No skills added yet. Add your first skill to showcase your expertise!</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className={`group relative flex items-center gap-2 px-4 py-2 rounded-full font-medium ${getProficiencyColor(
                skill.proficiency_level
              )}`}
            >
              <span>{skill.skill_name}</span>
              <button
                onClick={() => handleDeleteSkill(skill.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
