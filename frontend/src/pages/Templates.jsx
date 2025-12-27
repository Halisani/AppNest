import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Sparkles, Layers, ArrowLeft, ShoppingCart, Users, CheckSquare, 
  Heart, Filter, Star, ChevronRight, Menu, X 
} from "lucide-react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const categoryIcons = {
  ecommerce: <ShoppingCart className="w-5 h-5" />,
  social: <Users className="w-5 h-5" />,
  productivity: <CheckSquare className="w-5 h-5" />,
  health: <Heart className="w-5 h-5" />
};

const categoryGradients = {
  ecommerce: "from-neon-purple to-neon-pink",
  social: "from-neon-pink to-neon-blue",
  productivity: "from-neon-blue to-neon-cyan",
  health: "from-neon-cyan to-neon-green"
};

const Templates = ({ user }) => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isUsing, setIsUsing] = useState(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch(`${API}/templates`, {
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseTemplate = async (templateId) => {
    setIsUsing(templateId);
    try {
      const response = await fetch(`${API}/templates/${templateId}/use`, {
        method: "POST",
        credentials: "include"
      });
      
      if (response.ok) {
        const project = await response.json();
        toast.success("Project created from template!");
        navigate(`/builder/${project.project_id}`);
      }
    } catch (error) {
      toast.error("Failed to use template");
    } finally {
      setIsUsing(null);
    }
  };

  const categories = ["all", ...new Set(templates.map(t => t.category))];
  const filteredTemplates = selectedCategory === "all" 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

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
              <h1 className="font-heading text-xl sm:text-2xl font-bold text-white">Templates</h1>
              <p className="text-xs sm:text-sm text-white/50 hidden sm:block">Start with a pre-built design</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="sm:hidden btn-glass p-2"
            >
              <Filter className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center shadow-glow-purple">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading text-lg sm:text-xl font-bold text-white hidden sm:block">AppNest</span>
          </div>
        </div>
      </header>

      <main className="container-responsive pt-24 sm:pt-28 pb-8 relative">
        {/* Category filter - Desktop */}
        <div className="hidden sm:flex items-center gap-3 mb-8 overflow-x-auto pb-2 hide-scrollbar">
          <Filter className="w-5 h-5 text-white/30 flex-shrink-0" />
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              data-testid={`filter-${category}`}
              className={`px-4 py-2 rounded-xl font-medium transition-all capitalize whitespace-nowrap tap-target ${
                selectedCategory === category
                  ? "bg-gradient-to-r from-neon-purple to-neon-pink text-white shadow-glow-purple"
                  : "glass text-white/70 hover:text-white"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        
        {/* Category filter - Mobile */}
        {mobileFilterOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="sm:hidden glass-card p-4 rounded-2xl mb-6"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-medium text-white">Filter by category</span>
              <button onClick={() => setMobileFilterOpen(false)} className="text-white/50">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => { setSelectedCategory(category); setMobileFilterOpen(false); }}
                  className={`px-4 py-2 rounded-xl font-medium transition-all capitalize tap-target ${
                    selectedCategory === category
                      ? "bg-gradient-to-r from-neon-purple to-neon-pink text-white"
                      : "glass text-white/70"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Templates grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="spinner-neon h-12 w-12"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredTemplates.map((template, index) => (
              <motion.div
                key={template.template_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                data-testid={`template-card-${template.template_id}`}
                className="glass-card overflow-hidden rounded-2xl group"
              >
                {/* Preview image */}
                <div className="relative h-40 sm:h-48 overflow-hidden">
                  <img
                    src={template.preview_image}
                    alt={template.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent" />
                  <div className={`absolute top-4 left-4 bg-gradient-to-r ${categoryGradients[template.category]} text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1`}>
                    {categoryIcons[template.category]}
                    <span className="hidden sm:inline">{template.category}</span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4 sm:p-6">
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-white mb-2">{template.name}</h3>
                  <p className="text-white/50 text-sm mb-4 line-clamp-2">{template.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-white/30 text-sm">
                      <Star className="w-4 h-4 fill-neon-yellow text-neon-yellow" />
                      <span>{template.popularity} uses</span>
                    </div>
                    <Button
                      onClick={() => handleUseTemplate(template.template_id)}
                      disabled={isUsing === template.template_id}
                      data-testid={`use-template-${template.template_id}`}
                      className="btn-neon text-white text-sm px-4 py-2"
                    >
                      {isUsing === template.template_id ? (
                        <span className="flex items-center">
                          <div className="spinner-neon h-4 w-4 mr-2 border-2"></div>
                          Creating...
                        </span>
                      ) : (
                        <span className="flex items-center">
                          Use
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </span>
                      )}
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {filteredTemplates.length === 0 && !isLoading && (
          <div className="glass-card text-center py-12 sm:py-16 rounded-2xl">
            <Layers className="w-16 h-16 text-white/10 mx-auto mb-4" />
            <h3 className="font-heading text-xl font-bold text-white mb-2">No templates found</h3>
            <p className="text-white/50">Try selecting a different category</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Templates;
