import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, Smartphone, Clock, User, Layers } from "lucide-react";
import { Button } from "../components/ui/button";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SharedProject = () => {
  const { shareLink } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSharedProject();
  }, [shareLink]);

  const fetchSharedProject = async () => {
    try {
      const response = await fetch(`${API}/shared/${shareLink}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      } else {
        setError("Project not found or no longer shared");
      }
    } catch (err) {
      setError("Failed to load project");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen mesh-gradient flex items-center justify-center">
        <div className="spinner-neon h-12 w-12"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen mesh-gradient flex items-center justify-center px-4">
        <div className="glass-card text-center max-w-md p-6 sm:p-8 rounded-2xl">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-cyan/20 to-neon-purple/20 mx-auto mb-4 flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-neon-cyan/50" />
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-white mb-2">{error}</h2>
          <p className="text-white/50 mb-6 text-sm sm:text-base">This project may have been removed or made private.</p>
          <Button
            onClick={() => navigate("/")}
            data-testid="go-home-btn"
            className="btn-neon text-white"
          >
            Go to AppNest
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen mesh-gradient">
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />
      
      {/* Header */}
      <header className="glass fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 py-4 safe-area-top">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              data-testid="back-btn"
              className="btn-glass p-2 sm:px-4"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-heading text-lg sm:text-2xl font-bold text-white truncate max-w-[150px] sm:max-w-none">{project?.name}</h1>
              <p className="text-xs sm:text-sm text-white/50 hidden sm:block">Shared App Preview</p>
            </div>
          </div>
          <Button
            onClick={() => navigate("/")}
            data-testid="create-own-btn"
            className="btn-neon text-white text-sm sm:text-base"
          >
            <Sparkles className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Create Your Own</span>
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-8 relative">
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left - Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 sm:space-y-6"
          >
            <div className="glass-card p-4 sm:p-6 rounded-2xl">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-4">{project?.name}</h2>
              <p className="text-white/60 mb-6 text-sm sm:text-base">{project?.description}</p>
              
              <div className="flex items-center gap-4 text-sm text-white/40">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {new Date(project?.created_at).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <Smartphone className="w-4 h-4" />
                  {project?.screens?.length || 0} screens
                </span>
              </div>
            </div>

            {/* Screens list */}
            <div className="glass-card p-4 sm:p-6 rounded-2xl">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-neon-purple" />
                App Screens
              </h3>
              <div className="space-y-2">
                {project?.screens?.map((screen, index) => (
                  <div
                    key={screen.id}
                    className="flex items-center gap-3 p-3 glass rounded-xl"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm sm:text-base">{screen.name}</p>
                      <p className="text-xs text-white/40">{screen.components?.length || 0} components</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="glass-card p-4 sm:p-6 rounded-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-neon-purple/20 via-neon-cyan/20 to-neon-blue/20" />
              <div className="relative">
                <h3 className="font-heading text-lg sm:text-xl font-bold text-white mb-2">Want to build your own?</h3>
                <p className="text-white/60 mb-4 text-sm sm:text-base">Create amazing apps with AI in minutes!</p>
                <Button
                  onClick={() => navigate("/")}
                  data-testid="cta-create-btn"
                  className="btn-neon text-white"
                >
                  Get Started Free
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Right - Phone Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center"
          >
            <div className="phone-mockup w-[280px] sm:w-[320px]">
              <div 
                className="phone-screen p-4"
                style={{ backgroundColor: project?.theme?.backgroundColor || "#0a0a0f" }}
              >
                {/* Notch */}
                <div className="w-20 h-5 bg-black rounded-full mx-auto mb-4"></div>
                
                {/* Preview first screen */}
                {project?.screens?.[0]?.components?.length > 0 ? (
                  <div className="space-y-3">
                    {project.screens[0].components.map((comp) => (
                      <div key={comp.id}>
                        {renderPreviewComponent(comp, project.theme)}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center py-16 sm:py-20">
                    <Smartphone className="w-12 h-12 text-white/10 mb-4" />
                    <p className="text-white/30 text-sm">App Preview</p>
                  </div>
                )}
                
                {/* Bottom nav */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full"></div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

const renderPreviewComponent = (comp, theme) => {
  switch (comp.type) {
    case "header":
      return (
        <h2 
          className="text-xl font-heading font-bold"
          style={{ color: theme?.textColor || "#ffffff" }}
        >
          {comp.props?.label}
        </h2>
      );
    case "text":
      return (
        <p 
          className="text-sm"
          style={{ color: theme?.textColor || "#ffffff", opacity: 0.7 }}
        >
          {comp.props?.content}
        </p>
      );
    case "button":
      return (
        <button 
          className="w-full py-3 px-4 rounded-xl font-bold text-white"
          style={{ 
            background: `linear-gradient(135deg, ${comp.props?.color || theme?.primaryColor || "#a855f7"}, ${theme?.accentColor || "#ec4899"})`,
            boxShadow: `0 0 20px ${comp.props?.color || theme?.primaryColor || "#a855f7"}40`
          }}
        >
          {comp.props?.label}
        </button>
      );
    case "card":
      return (
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <h3 className="font-bold text-sm" style={{ color: theme?.textColor || "#ffffff" }}>{comp.props?.title}</h3>
          <p className="text-xs" style={{ color: theme?.textColor || "#ffffff", opacity: 0.5 }}>{comp.props?.content}</p>
        </div>
      );
    default:
      return null;
  }
};

export default SharedProject;
