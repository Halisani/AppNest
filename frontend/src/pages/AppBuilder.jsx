import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Sparkles, ArrowLeft, Save, Share2, Download, Play, 
  Type, Square, Image, LayoutList, Menu, Settings,
  Smartphone, Trash2, Plus, Wand2, Loader2, X, Palette
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const componentTypes = [
  { type: "header", icon: <Type className="w-5 h-5" />, label: "Header" },
  { type: "text", icon: <Type className="w-4 h-4" />, label: "Text" },
  { type: "button", icon: <Square className="w-5 h-5" />, label: "Button" },
  { type: "image", icon: <Image className="w-5 h-5" />, label: "Image" },
  { type: "list", icon: <LayoutList className="w-5 h-5" />, label: "List" },
  { type: "card", icon: <Square className="w-5 h-5" />, label: "Card" },
  { type: "nav", icon: <Menu className="w-5 h-5" />, label: "Navigation" },
];

const AppBuilder = ({ user }) => {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [selectedScreen, setSelectedScreen] = useState(0);
  const [previewMode, setPreviewMode] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (projectId) {
      fetchProject();
    } else {
      setProject({
        name: "New App",
        description: "My new app",
        screens: [{
          id: "screen_1",
          name: "Home",
          type: "home",
          components: []
        }],
        theme: {
          primaryColor: "#6d28d9",
          backgroundColor: "#030305",
          textColor: "#ffffff",
          accentColor: "#0e7490"
        }
      });
      setIsLoading(false);
    }
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`${API}/projects/${projectId}`, {
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      } else {
        toast.error("Project not found");
        navigate("/dashboard");
      }
    } catch (error) {
      toast.error("Failed to load project");
    } finally {
      setIsLoading(false);
    }
  };

  const saveProject = async () => {
    setIsSaving(true);
    try {
      const endpoint = projectId 
        ? `${API}/projects/${projectId}`
        : `${API}/projects`;
      
      const method = projectId ? "PUT" : "POST";
      
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(project)
      });
      
      if (response.ok) {
        const data = await response.json();
        if (!projectId) {
          navigate(`/builder/${data.project_id}`, { replace: true });
        }
        toast.success("Project saved!");
      }
    } catch (error) {
      toast.error("Failed to save project");
    } finally {
      setIsSaving(false);
    }
  };

  const generateWithAI = async () => {
    if (!aiPrompt.trim()) {
      toast.error("Please describe your app");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch(`${API}/ai/generate-app`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ prompt: aiPrompt })
      });

      if (response.ok) {
        const generatedApp = await response.json();
        setProject({
          ...project,
          name: generatedApp.name || project.name,
          description: generatedApp.description || project.description,
          screens: generatedApp.screens || project.screens,
          theme: generatedApp.theme || project.theme
        });
        toast.success("App generated! Review and customize.");
      } else {
        throw new Error("Generation failed");
      }
    } catch (error) {
      toast.error("Failed to generate app. Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const shareProject = async () => {
    try {
      const response = await fetch(`${API}/projects/${projectId}/share`, {
        method: "POST",
        credentials: "include"
      });
      
      if (response.ok) {
        const data = await response.json();
        const fullLink = `${window.location.origin}/shared/${data.share_link}`;
        setShareLink(fullLink);
        toast.success("Share link created!");
      }
    } catch (error) {
      toast.error("Failed to create share link");
    }
  };

  const exportProject = async () => {
    try {
      const response = await fetch(`${API}/projects/${projectId}/export`, {
        method: "POST",
        credentials: "include"
      });
      
      if (response.ok) {
        const data = await response.json();
        const JSZip = (await import("jszip")).default;
        const { saveAs } = await import("file-saver");
        
        const zip = new JSZip();
        Object.entries(data.files).forEach(([filename, content]) => {
          zip.file(filename, content);
        });
        
        const blob = await zip.generateAsync({ type: "blob" });
        saveAs(blob, `${data.project_name.replace(/\s+/g, "-").toLowerCase()}.zip`);
        toast.success("Project exported!");
      }
    } catch (error) {
      toast.error("Failed to export project");
    }
  };

  const addComponent = (type) => {
    const newComponent = {
      id: `comp_${Date.now()}`,
      type,
      props: getDefaultProps(type)
    };
    
    const updatedScreens = [...project.screens];
    updatedScreens[selectedScreen].components.push(newComponent);
    setProject({ ...project, screens: updatedScreens });
  };

  const getDefaultProps = (type) => {
    switch (type) {
      case "header": return { label: "Header Text", size: "large" };
      case "text": return { content: "Add your text here" };
      case "button": return { label: "Button", color: project.theme.primaryColor };
      case "image": return { src: "", alt: "Image" };
      case "list": return { items: ["Item 1", "Item 2", "Item 3"] };
      case "card": return { title: "Card Title", content: "Card content" };
      case "nav": return { items: [{ label: "Home", icon: "home" }] };
      default: return {};
    }
  };

  const removeComponent = (compIndex) => {
    const updatedScreens = [...project.screens];
    updatedScreens[selectedScreen].components.splice(compIndex, 1);
    setProject({ ...project, screens: updatedScreens });
  };

  const addScreen = () => {
    const newScreen = {
      id: `screen_${Date.now()}`,
      name: `Screen ${project.screens.length + 1}`,
      type: "custom",
      components: []
    };
    setProject({ ...project, screens: [...project.screens, newScreen] });
    setSelectedScreen(project.screens.length);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen mesh-gradient flex items-center justify-center">
        <div className="spinner-neon h-12 w-12"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen mesh-gradient flex flex-col">
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />
      
      {/* Top toolbar */}
      <header className="glass fixed top-0 left-0 right-0 z-40 px-4 py-3 flex items-center justify-between safe-area-top">
        <div className="flex items-center gap-2 sm:gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard")}
            data-testid="back-btn"
            className="btn-glass p-2 sm:px-4"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Input
            value={project.name}
            onChange={(e) => setProject({ ...project, name: e.target.value })}
            data-testid="project-name-input"
            className="font-heading text-lg sm:text-xl font-bold bg-transparent border-none text-white p-0 h-auto focus:ring-0 w-32 sm:w-auto"
          />
        </div>
        
        <div className="flex items-center gap-2">
          {/* Mobile menu */}
          <button
            className="lg:hidden btn-glass p-2"
            onClick={() => setShowSidebar(!showSidebar)}
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <button
            className="lg:hidden btn-glass p-2"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Palette className="w-5 h-5" />
          </button>
          
          <Button
            variant="outline"
            onClick={() => setPreviewMode(!previewMode)}
            data-testid="preview-btn"
            className="hidden sm:flex btn-glass text-white"
          >
            <Play className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Preview</span>
          </Button>
          
          {projectId && (
            <>
              <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={shareProject}
                    data-testid="share-btn"
                    className="hidden md:flex btn-glass text-white"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-card border-white/10 max-w-md mx-4">
                  <DialogHeader>
                    <DialogTitle className="font-heading text-white">Share Your App</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      value={shareLink}
                      readOnly
                      data-testid="share-link-input"
                      className="input-glass"
                    />
                    <Button
                      onClick={() => {
                        navigator.clipboard.writeText(shareLink);
                        toast.success("Link copied!");
                      }}
                      className="w-full btn-neon text-white"
                    >
                      Copy Link
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button
                variant="outline"
                onClick={exportProject}
                data-testid="export-btn"
                className="hidden md:flex btn-glass text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </>
          )}
          
          <Button
            onClick={saveProject}
            disabled={isSaving}
            data-testid="save-btn"
            className="btn-neon text-white"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 sm:mr-2" />}
            <span className="hidden sm:inline">Save</span>
          </Button>
        </div>
      </header>

      <div className="flex-1 flex pt-16 relative">
        {/* Left sidebar - AI & Components */}
        <aside className={`glass-card fixed lg:relative top-16 bottom-0 left-0 w-72 flex-shrink-0 p-4 overflow-y-auto z-30 transform transition-transform duration-300 ${showSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <button 
            className="lg:hidden absolute top-4 right-4 text-white/50 hover:text-white"
            onClick={() => setShowSidebar(false)}
          >
            <X className="w-5 h-5" />
          </button>
          
          <Tabs defaultValue="ai" className="w-full">
            <TabsList className="w-full glass rounded-xl mb-4 p-1">
              <TabsTrigger value="ai" className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-neon-purple data-[state=active]:to-neon-cyan rounded-lg" data-testid="tab-ai">
                <Wand2 className="w-4 h-4 mr-2" />
                AI
              </TabsTrigger>
              <TabsTrigger value="components" className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-neon-purple data-[state=active]:to-neon-cyan rounded-lg" data-testid="tab-components">
                <Plus className="w-4 h-4 mr-2" />
                Add
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="ai" className="space-y-4">
              <div className="glass-card p-4 rounded-2xl">
                <h3 className="font-heading font-bold text-white mb-2 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-neon-purple" />
                  AI App Builder
                </h3>
                <p className="text-sm text-white/50 mb-4">
                  Describe your app and AI will generate screens for you.
                </p>
                <Textarea
                  placeholder="I want a to-do app with colorful tasks..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  data-testid="ai-prompt-input"
                  className="input-glass min-h-[100px] mb-3"
                />
                <Button
                  onClick={generateWithAI}
                  disabled={isGenerating}
                  data-testid="generate-btn"
                  className="w-full btn-neon text-white"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate App
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="components" className="space-y-2">
              <p className="text-sm text-white/50 mb-3">Click to add components</p>
              <div className="grid grid-cols-2 gap-2">
                {componentTypes.map((comp) => (
                  <button
                    key={comp.type}
                    onClick={() => addComponent(comp.type)}
                    data-testid={`add-${comp.type}-btn`}
                    className="glass-card-hover flex flex-col items-center justify-center p-4 rounded-xl tap-target"
                  >
                    <div className="text-neon-purple">{comp.icon}</div>
                    <span className="text-xs mt-1 font-medium text-white/70">{comp.label}</span>
                  </button>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Center - Canvas */}
        <main className="flex-1 p-4 sm:p-8 flex flex-col items-center justify-start overflow-y-auto">
          {/* Screen tabs */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto max-w-full pb-2 hide-scrollbar">
            {project.screens.map((screen, index) => (
              <button
                key={screen.id}
                onClick={() => setSelectedScreen(index)}
                data-testid={`screen-tab-${index}`}
                className={`px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap tap-target ${
                  selectedScreen === index 
                    ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple" 
                    : "glass text-white/70 hover:text-white"
                }`}
              >
                {screen.name}
              </button>
            ))}
            <button
              onClick={addScreen}
              data-testid="add-screen-btn"
              className="p-2 rounded-xl glass text-white/30 hover:text-white transition-colors tap-target"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {/* Phone mockup */}
          <div className="phone-mockup w-[280px] sm:w-[320px] mx-auto">
            <div className="phone-screen p-4" style={{ backgroundColor: project.theme.backgroundColor }}>
              {/* Notch */}
              <div className="w-20 h-5 bg-black rounded-full mx-auto mb-4"></div>
              
              {/* Components */}
              {project.screens[selectedScreen]?.components.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-16 sm:py-20">
                  <Smartphone className="w-12 h-12 text-white/10 mb-4" />
                  <p className="text-white/30 text-sm px-4">
                    Add components or use AI to generate
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {project.screens[selectedScreen]?.components.map((comp, index) => (
                    <motion.div
                      key={comp.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group relative"
                    >
                      {renderComponent(comp, project.theme)}
                      <button
                        onClick={() => removeComponent(index)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-lg"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
              
              {/* Bottom nav indicator */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full"></div>
            </div>
          </div>
        </main>

        {/* Right sidebar - Properties */}
        <aside className={`glass-card fixed lg:relative top-16 bottom-0 right-0 w-64 flex-shrink-0 p-4 overflow-y-auto z-30 transform transition-transform duration-300 ${showSettings ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
          <button 
            className="lg:hidden absolute top-4 right-4 text-white/50 hover:text-white"
            onClick={() => setShowSettings(false)}
          >
            <X className="w-5 h-5" />
          </button>
          
          <h3 className="font-heading font-bold text-white mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-neon-purple" />
            Theme Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-white/70 block mb-2">Primary Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={project.theme.primaryColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, primaryColor: e.target.value }
                  })}
                  data-testid="primary-color-input"
                  className="w-10 h-10 rounded-xl cursor-pointer bg-transparent"
                />
                <Input
                  value={project.theme.primaryColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, primaryColor: e.target.value }
                  })}
                  className="flex-1 input-glass text-sm"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-white/70 block mb-2">Background</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={project.theme.backgroundColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, backgroundColor: e.target.value }
                  })}
                  data-testid="bg-color-input"
                  className="w-10 h-10 rounded-xl cursor-pointer bg-transparent"
                />
                <Input
                  value={project.theme.backgroundColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, backgroundColor: e.target.value }
                  })}
                  className="flex-1 input-glass text-sm"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-white/70 block mb-2">Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={project.theme.accentColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, accentColor: e.target.value }
                  })}
                  data-testid="accent-color-input"
                  className="w-10 h-10 rounded-xl cursor-pointer bg-transparent"
                />
                <Input
                  value={project.theme.accentColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, accentColor: e.target.value }
                  })}
                  className="flex-1 input-glass text-sm"
                />
              </div>
            </div>
          </div>
        </aside>
      </div>
      
      {/* Mobile overlay */}
      {(showSidebar || showSettings) && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-20"
          onClick={() => { setShowSidebar(false); setShowSettings(false); }}
        />
      )}
    </div>
  );
};

const renderComponent = (comp, theme) => {
  switch (comp.type) {
    case "header":
      return (
        <h2 
          className="text-xl font-heading font-bold"
          style={{ color: theme.textColor }}
        >
          {comp.props.label}
        </h2>
      );
    case "text":
      return (
        <p 
          className="text-sm"
          style={{ color: theme.textColor, opacity: 0.7 }}
        >
          {comp.props.content}
        </p>
      );
    case "button":
      return (
        <button 
          className="w-full py-3 px-4 rounded-xl font-bold text-white transition-all hover:scale-[1.02]"
          style={{ 
            background: `linear-gradient(135deg, ${comp.props.color || theme.primaryColor}, ${theme.accentColor})`,
            boxShadow: `0 0 20px ${comp.props.color || theme.primaryColor}40`
          }}
        >
          {comp.props.label}
        </button>
      );
    case "image":
      return (
        <div className="w-full h-24 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
          <Image className="w-8 h-8" style={{ color: theme.primaryColor, opacity: 0.5 }} />
        </div>
      );
    case "card":
      return (
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <h3 className="font-bold text-sm" style={{ color: theme.textColor }}>{comp.props.title}</h3>
          <p className="text-xs" style={{ color: theme.textColor, opacity: 0.5 }}>{comp.props.content}</p>
        </div>
      );
    case "list":
      return (
        <div className="space-y-2">
          {comp.props.items?.map((item, i) => (
            <div key={i} className="p-3 rounded-xl text-sm" style={{ background: 'rgba(255,255,255,0.05)', color: theme.textColor }}>
              {item}
            </div>
          ))}
        </div>
      );
    case "nav":
      return (
        <div className="flex justify-around p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
          {comp.props.items?.map((item, i) => (
            <div key={i} className="text-center">
              <Menu className="w-5 h-5 mx-auto" style={{ color: theme.primaryColor }} />
              <span className="text-xs" style={{ color: theme.textColor, opacity: 0.7 }}>{item.label}</span>
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
};

export default AppBuilder;
