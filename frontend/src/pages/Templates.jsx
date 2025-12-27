import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Sparkles, Layers, ArrowLeft, ShoppingCart, Users, CheckSquare, 
  Heart, Filter, Star, ChevronRight 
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

const categoryColors = {
  ecommerce: "bg-brand-purple",
  social: "bg-brand-pink",
  productivity: "bg-brand-green",
  health: "bg-brand-yellow"
};

const Templates = ({ user }) => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isUsing, setIsUsing] = useState(null);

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
              <h1 className="font-fredoka text-2xl font-bold text-ink">Templates</h1>
              <p className="text-sm text-ink/60">Start with a pre-built design</p>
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
        {/* Category filter */}
        <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-2">
          <Filter className="w-5 h-5 text-ink/50 flex-shrink-0" />
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              data-testid={`filter-${category}`}
              className={`px-4 py-2 rounded-full font-medium border-2 transition-all capitalize whitespace-nowrap ${
                selectedCategory === category
                  ? "bg-brand-purple text-white border-ink shadow-hard-sm"
                  : "bg-white text-ink border-ink hover:bg-gray-50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Templates grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-purple border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template, index) => (
              <motion.div
                key={template.template_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                data-testid={`template-card-${template.template_id}`}
                className="card-hard overflow-hidden group"
              >
                {/* Preview image */}
                <div className="relative h-48 -mx-6 -mt-6 mb-4 overflow-hidden">
                  <img
                    src={template.preview_image}
                    alt={template.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className={`absolute top-4 left-4 ${categoryColors[template.category]} text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 border-2 border-ink`}>
                    {categoryIcons[template.category]}
                    {template.category}
                  </div>
                </div>

                {/* Info */}
                <div>
                  <h3 className="font-fredoka text-xl font-bold text-ink mb-2">{template.name}</h3>
                  <p className="text-ink/60 text-sm mb-4 line-clamp-2">{template.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-ink/50 text-sm">
                      <Star className="w-4 h-4 fill-brand-yellow text-brand-yellow" />
                      <span>{template.popularity} uses</span>
                    </div>
                    <Button
                      onClick={() => handleUseTemplate(template.template_id)}
                      disabled={isUsing === template.template_id}
                      data-testid={`use-template-${template.template_id}`}
                      className="bg-brand-purple text-white border-2 border-ink rounded-full px-4 py-2 font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
                    >
                      {isUsing === template.template_id ? (
                        <span className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                          Creating...
                        </span>
                      ) : (
                        <span className="flex items-center">
                          Use Template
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
          <div className="card-hard text-center py-16">
            <Layers className="w-16 h-16 text-ink/20 mx-auto mb-4" />
            <h3 className="font-fredoka text-xl font-bold text-ink mb-2">No templates found</h3>
            <p className="text-ink/60">Try selecting a different category</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Templates;
