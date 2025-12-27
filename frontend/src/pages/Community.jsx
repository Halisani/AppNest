import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, Users, Clock, Eye, Search, TrendingUp } from "lucide-react";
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
    <div className="min-h-screen mesh-gradient">
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />
      
      {/* Header */}
      <header className="glass fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 py-4 safe-area-top">
        <div className="container-responsive flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/dashboard")}
              data-testid="back-btn"
              className="btn-glass p-2 sm:px-4"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-heading text-xl sm:text-2xl font-bold text-white">Community</h1>
              <p className="text-xs sm:text-sm text-white/50 hidden sm:block">Explore apps made by others</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center shadow-glow-purple">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-white hidden sm:block">AppNest</span>
          </div>
        </div>
      </header>

      <main className="container-responsive pt-24 sm:pt-28 pb-8 relative">
        {/* Search */}
        <div className="relative mb-6 sm:mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
          <Input
            placeholder="Search community apps..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="search-input"
            className="pl-12 input-glass text-white"
          />
        </div>

        {/* Hero banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-6 sm:p-8 mb-6 sm:mb-8 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-neon-purple/20 via-neon-cyan/20 to-neon-blue/20" />
          <div className="relative flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center shadow-glow-purple flex-shrink-0">
              <Users className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
            <div className="text-center sm:text-left">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">Community Showcase</h2>
              <p className="text-white/60 text-sm sm:text-base">Get inspired by apps created by fellow builders</p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6 sm:mb-8">
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <TrendingUp className="w-6 h-6 text-neon-purple mx-auto mb-2" />
            <p className="text-xl sm:text-2xl font-bold text-white">{projects.length}</p>
            <p className="text-xs sm:text-sm text-white/50">Public Apps</p>
          </div>
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <Users className="w-6 h-6 text-neon-cyan mx-auto mb-2" />
            <p className="text-xl sm:text-2xl font-bold text-white">0</p>
            <p className="text-xs sm:text-sm text-white/50">Creators</p>
          </div>
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <Eye className="w-6 h-6 text-neon-cyan mx-auto mb-2" />
            <p className="text-xl sm:text-2xl font-bold text-white">0</p>
            <p className="text-xs sm:text-sm text-white/50">Views</p>
          </div>
        </div>

        {/* Projects grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="spinner-neon h-12 w-12"></div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="glass-card text-center py-12 sm:py-16 rounded-2xl">
            <Users className="w-16 h-16 text-white/10 mx-auto mb-4" />
            <h3 className="font-heading text-xl font-bold text-white mb-2">
              {searchTerm ? "No apps found" : "No public apps yet"}
            </h3>
            <p className="text-white/50 mb-6 text-sm sm:text-base px-4">
              {searchTerm 
                ? "Try a different search term" 
                : "Be the first to share your creation!"}
            </p>
            <Button
              onClick={() => navigate("/builder")}
              data-testid="create-first-btn"
              className="btn-neon text-white"
            >
              Create & Share
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.project_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                data-testid={`community-card-${project.project_id}`}
                className="glass-card-hover rounded-2xl overflow-hidden group cursor-pointer"
                onClick={() => navigate(`/shared/${project.share_link}`)}
              >
                {/* Preview */}
                <div className="h-36 sm:h-40 bg-gradient-to-br from-neon-purple/20 via-neon-cyan/10 to-transparent flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-neon-purple/30 group-hover:text-neon-purple/50 transition-colors" />
                </div>

                {/* Info */}
                <div className="p-4 sm:p-6">
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-white mb-1 truncate">{project.name}</h3>
                  <p className="text-white/50 text-sm mb-4 line-clamp-2">{project.description}</p>
                  
                  <div className="flex items-center justify-between text-sm text-white/30">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(project.created_at).toLocaleDateString()}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      data-testid={`view-${project.project_id}`}
                      className="text-neon-purple hover:bg-neon-purple/10 p-2"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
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
