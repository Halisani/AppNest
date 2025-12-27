import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Sparkles, ArrowLeft, Save, Share2, Download, Play, 
  Type, Square, Image, LayoutList, Menu, Settings,
  Smartphone, Trash2, Plus, Wand2, Loader2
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

  useEffect(() => {
    if (projectId) {
      fetchProject();
    } else {
      // New project - initialize empty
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
          primaryColor: "#6366F1",
          backgroundColor: "#FDFBF7",
          textColor: "#18181B",
          accentColor: "#FDE047"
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
        // Create and download zip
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
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-purple border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Top toolbar */}
      <header className="bg-white border-b-2 border-ink px-4 py-3 flex items-center justify-between">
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
            <Input
              value={project.name}
              onChange={(e) => setProject({ ...project, name: e.target.value })}
              data-testid="project-name-input"
              className="font-fredoka text-xl font-bold border-none p-0 h-auto focus:ring-0"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPreviewMode(!previewMode)}
            data-testid="preview-btn"
            className="border-2 border-ink rounded-lg"
          >
            <Play className="w-4 h-4 mr-2" />
            Preview
          </Button>
          
          {projectId && (
            <>
              <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={shareProject}
                    data-testid="share-btn"
                    className="border-2 border-ink rounded-lg"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </DialogTrigger>
                <DialogContent className="border-2 border-ink rounded-xl">
                  <DialogHeader>
                    <DialogTitle className="font-fredoka">Share Your App</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      value={shareLink}
                      readOnly
                      data-testid="share-link-input"
                      className="border-2 border-ink"
                    />
                    <Button
                      onClick={() => {
                        navigator.clipboard.writeText(shareLink);
                        toast.success("Link copied!");
                      }}
                      className="w-full bg-brand-purple text-white border-2 border-ink"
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
                className="border-2 border-ink rounded-lg"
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
            className="bg-brand-purple text-white border-2 border-ink rounded-lg"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save
          </Button>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left sidebar - AI & Components */}
        <aside className="w-72 bg-white border-r-2 border-ink p-4 overflow-y-auto">
          <Tabs defaultValue="ai" className="w-full">
            <TabsList className="w-full border-2 border-ink rounded-lg mb-4">
              <TabsTrigger value="ai" className="flex-1" data-testid="tab-ai">
                <Wand2 className="w-4 h-4 mr-2" />
                AI Build
              </TabsTrigger>
              <TabsTrigger value="components" className="flex-1" data-testid="tab-components">
                <Plus className="w-4 h-4 mr-2" />
                Add
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="ai" className="space-y-4">
              <div className="card-hard bg-pastel-purple">
                <h3 className="font-fredoka font-bold text-ink mb-2 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-purple" />
                  AI App Builder
                </h3>
                <p className="text-sm text-ink/70 mb-4">
                  Describe your app and AI will generate screens for you.
                </p>
                <Textarea
                  placeholder="I want a to-do app with colorful tasks and reminders..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  data-testid="ai-prompt-input"
                  className="border-2 border-ink rounded-lg mb-3 min-h-[100px]"
                />
                <Button
                  onClick={generateWithAI}
                  disabled={isGenerating}
                  data-testid="generate-btn"
                  className="w-full bg-brand-purple text-white border-2 border-ink rounded-lg font-bold"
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
              <p className="text-sm text-ink/70 mb-3">Drag or click to add components</p>
              <div className="grid grid-cols-2 gap-2">
                {componentTypes.map((comp) => (
                  <button
                    key={comp.type}
                    onClick={() => addComponent(comp.type)}
                    data-testid={`add-${comp.type}-btn`}
                    className="component-item"
                  >
                    {comp.icon}
                    <span className="text-xs mt-1 font-medium">{comp.label}</span>
                  </button>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Center - Canvas */}
        <main className="flex-1 p-8 flex flex-col items-center justify-center bg-gray-50">
          {/* Screen tabs */}
          <div className="flex items-center gap-2 mb-6">
            {project.screens.map((screen, index) => (
              <button
                key={screen.id}
                onClick={() => setSelectedScreen(index)}
                data-testid={`screen-tab-${index}`}
                className={`px-4 py-2 rounded-lg font-medium border-2 transition-all ${
                  selectedScreen === index 
                    ? "bg-brand-purple text-white border-ink shadow-hard-sm" 
                    : "bg-white text-ink border-ink hover:bg-gray-50"
                }`}
              >
                {screen.name}
              </button>
            ))}
            <button
              onClick={addScreen}
              data-testid="add-screen-btn"
              className="p-2 rounded-lg border-2 border-dashed border-ink/30 text-ink/50 hover:border-ink hover:text-ink transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {/* Phone mockup */}
          <div className="phone-mockup w-[320px]">
            <div className="phone-screen p-4" style={{ backgroundColor: project.theme.backgroundColor }}>
              {/* Notch */}
              <div className="w-24 h-6 bg-ink rounded-full mx-auto mb-4"></div>
              
              {/* Components */}
              {project.screens[selectedScreen]?.components.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
                  <Smartphone className="w-12 h-12 text-ink/20 mb-4" />
                  <p className="text-ink/40 text-sm">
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
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
              
              {/* Bottom nav indicator */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1 bg-ink/20 rounded-full"></div>
            </div>
          </div>
        </main>

        {/* Right sidebar - Properties */}
        <aside className="w-64 bg-white border-l-2 border-ink p-4">
          <h3 className="font-fredoka font-bold text-ink mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Theme Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-ink block mb-2">Primary Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={project.theme.primaryColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, primaryColor: e.target.value }
                  })}
                  data-testid="primary-color-input"
                  className="w-10 h-10 rounded-lg border-2 border-ink cursor-pointer"
                />
                <Input
                  value={project.theme.primaryColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, primaryColor: e.target.value }
                  })}
                  className="flex-1 border-2 border-ink"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-ink block mb-2">Background</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={project.theme.backgroundColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, backgroundColor: e.target.value }
                  })}
                  data-testid="bg-color-input"
                  className="w-10 h-10 rounded-lg border-2 border-ink cursor-pointer"
                />
                <Input
                  value={project.theme.backgroundColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, backgroundColor: e.target.value }
                  })}
                  className="flex-1 border-2 border-ink"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-ink block mb-2">Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={project.theme.accentColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, accentColor: e.target.value }
                  })}
                  data-testid="accent-color-input"
                  className="w-10 h-10 rounded-lg border-2 border-ink cursor-pointer"
                />
                <Input
                  value={project.theme.accentColor}
                  onChange={(e) => setProject({
                    ...project,
                    theme: { ...project.theme, accentColor: e.target.value }
                  })}
                  className="flex-1 border-2 border-ink"
                />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

const renderComponent = (comp, theme) => {
  switch (comp.type) {
    case "header":
      return (
        <h2 
          className="text-xl font-fredoka font-bold"
          style={{ color: theme.textColor }}
        >
          {comp.props.label}
        </h2>
      );
    case "text":
      return (
        <p 
          className="text-sm"
          style={{ color: theme.textColor }}
        >
          {comp.props.content}
        </p>
      );
    case "button":
      return (
        <button 
          className="w-full py-2 px-4 rounded-lg font-bold text-white border-2 border-ink shadow-hard-sm"
          style={{ backgroundColor: comp.props.color || theme.primaryColor }}
        >
          {comp.props.label}
        </button>
      );
    case "image":
      return (
        <div className="w-full h-24 bg-gray-200 rounded-lg flex items-center justify-center border-2 border-ink">
          <Image className="w-8 h-8 text-gray-400" />
        </div>
      );
    case "card":
      return (
        <div className="p-3 bg-white rounded-lg border-2 border-ink shadow-hard-sm">
          <h3 className="font-bold text-sm" style={{ color: theme.textColor }}>{comp.props.title}</h3>
          <p className="text-xs text-gray-500">{comp.props.content}</p>
        </div>
      );
    case "list":
      return (
        <div className="space-y-2">
          {comp.props.items?.map((item, i) => (
            <div key={i} className="p-2 bg-white rounded-lg border-2 border-ink text-sm">
              {item}
            </div>
          ))}
        </div>
      );
    case "nav":
      return (
        <div className="flex justify-around p-2 bg-white rounded-lg border-2 border-ink">
          {comp.props.items?.map((item, i) => (
            <div key={i} className="text-center">
              <Menu className="w-5 h-5 mx-auto" style={{ color: theme.primaryColor }} />
              <span className="text-xs">{item.label}</span>
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
};

export default AppBuilder;
