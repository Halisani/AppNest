import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, Users, Clock, Eye, Heart, Search } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Community = ({ user }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCommunityProjects();
  }, []);

  const fetchCommunityProjects = async () => {
    try {
      const response = await fetch(`${API}/community`, {
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (error) {
      console.error("Failed to fetch community projects:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white border-b-2 border-ink px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/dashboard")}
              data-testid="back-btn"
              className="border-2 border-ink rounded-lg"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-fredoka text-2xl font-bold text-ink">Community</h1>
              <p className="text-sm text-ink/60">Explore apps made by others</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-brand-purple rounded-xl border-2 border-ink shadow-hard-sm flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-fredoka text-xl font-bold text-ink">AppNest</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
          <Input
            placeholder="Search community apps..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="search-input"
            className="pl-12 border-2 border-ink rounded-xl py-3"
          />
        </div>

        {/* Hero banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-hard bg-gradient-to-r from-brand-purple to-brand-pink text-white mb-8"
        >
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center">
              <Users className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="font-fredoka text-3xl font-bold mb-2">Community Showcase</h2>
              <p className="text-white/80">Get inspired by apps created by fellow builders</p>
            </div>
          </div>
        </motion.div>

        {/* Projects grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-purple border-t-transparent"></div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="card-hard text-center py-16">
            <Users className="w-16 h-16 text-ink/20 mx-auto mb-4" />
            <h3 className="font-fredoka text-xl font-bold text-ink mb-2">
              {searchTerm ? "No apps found" : "No public apps yet"}
            </h3>
            <p className="text-ink/60 mb-6">
              {searchTerm 
                ? "Try a different search term" 
                : "Be the first to share your creation!"}
            </p>
            <Button
              onClick={() => navigate("/builder")}
              data-testid="create-first-btn"
              className="bg-brand-purple text-white border-2 border-ink rounded-full px-6 py-3 font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
            >
              Create & Share
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.project_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                data-testid={`community-card-${project.project_id}`}
                className="card-interactive group"
              >
                {/* Preview */}
                <div className="h-40 bg-gradient-to-br from-brand-purple/20 via-brand-pink/20 to-brand-yellow/20 rounded-lg mb-4 flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                  <Sparkles className="w-12 h-12 text-brand-purple/40" />
                </div>

                {/* Info */}
                <h3 className="font-fredoka text-xl font-bold text-ink mb-1">{project.name}</h3>
                <p className="text-ink/60 text-sm mb-4 line-clamp-2">{project.description}</p>
                
                <div className="flex items-center justify-between text-sm text-ink/50">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(project.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <Button
                    onClick={() => navigate(`/shared/${project.share_link}`)}
                    variant="ghost"
                    size="sm"
                    data-testid={`view-${project.project_id}`}
                    className="text-brand-purple hover:bg-brand-purple/10"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Community;
