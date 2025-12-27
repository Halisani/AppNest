import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, Smartphone, Clock, User } from "lucide-react";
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
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-purple border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="card-hard text-center max-w-md">
          <div className="w-20 h-20 bg-pastel-pink rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-brand-pink" />
          </div>
          <h2 className="font-fredoka text-2xl font-bold text-ink mb-2">{error}</h2>
          <p className="text-ink/60 mb-6">This project may have been removed or made private.</p>
          <Button
            onClick={() => navigate("/")}
            data-testid="go-home-btn"
            className="bg-brand-purple text-white border-2 border-ink rounded-full px-6 py-3 font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
          >
            Go to AppNest
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white border-b-2 border-ink px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              data-testid="back-btn"
              className="border-2 border-ink rounded-lg"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-fredoka text-2xl font-bold text-ink">{project?.name}</h1>
              <p className="text-sm text-ink/60">Shared App Preview</p>
            </div>
          </div>
          <Button
            onClick={() => navigate("/")}
            data-testid="create-own-btn"
            className="bg-brand-purple text-white border-2 border-ink rounded-full px-6 py-2 font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Create Your Own
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left - Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="card-hard">
              <h2 className="font-fredoka text-3xl font-bold text-ink mb-4">{project?.name}</h2>
              <p className="text-ink/70 mb-6">{project?.description}</p>
              
              <div className="flex items-center gap-4 text-sm text-ink/50">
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
            <div className="card-hard">
              <h3 className="font-fredoka text-xl font-bold text-ink mb-4">App Screens</h3>
              <div className="space-y-2">
                {project?.screens?.map((screen, index) => (
                  <div
                    key={screen.id}
                    className="flex items-center gap-3 p-3 bg-pastel-purple rounded-lg border-2 border-ink"
                  >
                    <div className="w-8 h-8 bg-brand-purple rounded-lg flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-bold text-ink">{screen.name}</p>
                      <p className="text-xs text-ink/60">{screen.components?.length || 0} components</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="card-hard bg-gradient-to-r from-brand-purple to-brand-pink text-white">
              <h3 className="font-fredoka text-xl font-bold mb-2">Want to build your own?</h3>
              <p className="text-white/80 mb-4">Create amazing apps with AI in minutes!</p>
              <Button
                onClick={() => navigate("/")}
                data-testid="cta-create-btn"
                className="bg-white text-ink border-2 border-ink rounded-full px-6 py-2 font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
              >
                Get Started Free
              </Button>
            </div>
          </motion.div>

          {/* Right - Phone Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center"
          >
            <div className="phone-mockup w-[320px]">
              <div 
                className="phone-screen p-4"
                style={{ backgroundColor: project?.theme?.backgroundColor || "#FDFBF7" }}
              >
                {/* Notch */}
                <div className="w-24 h-6 bg-ink rounded-full mx-auto mb-4"></div>
                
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
                  <div className="flex flex-col items-center justify-center h-full text-center py-20">
                    <Smartphone className="w-12 h-12 text-ink/20 mb-4" />
                    <p className="text-ink/40 text-sm">App Preview</p>
                  </div>
                )}
                
                {/* Bottom nav */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1 bg-ink/20 rounded-full"></div>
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
          className="text-xl font-fredoka font-bold"
          style={{ color: theme?.textColor || "#18181B" }}
        >
          {comp.props?.label}
        </h2>
      );
    case "text":
      return (
        <p 
          className="text-sm"
          style={{ color: theme?.textColor || "#18181B" }}
        >
          {comp.props?.content}
        </p>
      );
    case "button":
      return (
        <button 
          className="w-full py-2 px-4 rounded-lg font-bold text-white border-2 border-ink shadow-hard-sm"
          style={{ backgroundColor: comp.props?.color || theme?.primaryColor || "#6366F1" }}
        >
          {comp.props?.label}
        </button>
      );
    case "card":
      return (
        <div className="p-3 bg-white rounded-lg border-2 border-ink shadow-hard-sm">
          <h3 className="font-bold text-sm">{comp.props?.title}</h3>
          <p className="text-xs text-gray-500">{comp.props?.content}</p>
        </div>
      );
    default:
      return null;
  }
};

export default SharedProject;
