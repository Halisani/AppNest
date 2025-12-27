import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragOverlay
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  Sparkles, ArrowLeft, Save, Share2, Download, Play, 
  Type, Square, Image, LayoutList, Menu, Settings,
  Smartphone, Trash2, Plus, Wand2, Loader2, X, Palette,
  GripVertical, Edit3, Check
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { toast } from "sonner";
import ThemeSwitcher from "../components/ThemeSwitcher";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const componentTypes = [
  { type: "header", icon: <Type className="w-5 h-5" />, label: "Header", defaultProps: { label: "Header Text", size: "large" } },
  { type: "text", icon: <Type className="w-4 h-4" />, label: "Text", defaultProps: { content: "Add your text here" } },
  { type: "button", icon: <Square className="w-5 h-5" />, label: "Button", defaultProps: { label: "Button", color: "#6d28d9" } },
  { type: "image", icon: <Image className="w-5 h-5" />, label: "Image", defaultProps: { src: "", alt: "Image" } },
  { type: "list", icon: <LayoutList className="w-5 h-5" />, label: "List", defaultProps: { items: ["Item 1", "Item 2", "Item 3"] } },
  { type: "card", icon: <Square className="w-5 h-5" />, label: "Card", defaultProps: { title: "Card Title", content: "Card content goes here" } },
  { type: "nav", icon: <Menu className="w-5 h-5" />, label: "Nav", defaultProps: { items: [{ label: "Home", icon: "home" }, { label: "Profile", icon: "user" }] } },
];

// Sortable Component Item
const SortableComponent = ({ comp, index, theme, onRemove, onEdit, isSelected, onSelect }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: comp.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative ${isSelected ? 'ring-2 ring-neon-cyan rounded-lg' : ''}`}
      onClick={() => onSelect(comp.id)}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute -left-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing p-1 rounded bg-white/10"
      >
        <GripVertical className="w-4 h-4 text-white/50" />
      </div>
      
      {/* Component */}
      {renderComponent(comp, theme)}
      
      {/* Actions */}
      <div className="absolute -top-2 -right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(comp); }}
          className="w-6 h-6 bg-neon-cyan text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
        >
          <Edit3 className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(index); }}
          className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

// Component Editor Panel
const ComponentEditor = ({ component, onUpdate, onClose }) => {
  // Initialize props from component, memoize to avoid re-renders
  const initialProps = component?.props || {};
  const [props, setProps] = useState(initialProps);

  // Update local props when component changes (using key prop reset or direct check)
  const componentId = component?.id;
  const componentProps = component?.props;
  
  // Reset props when component changes
  if (componentId && componentProps && props !== componentProps && JSON.stringify(props) !== JSON.stringify(componentProps)) {
    setProps(componentProps);
  }

  const handleChange = (key, value) => {
    const newProps = { ...props, [key]: value };
    setProps(newProps);
    onUpdate(component.id, newProps);
  };

  if (!component) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="glass-card p-4 rounded-2xl mb-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-heading font-bold text-white text-sm">Edit {component.type}</h4>
        <button onClick={onClose} className="text-white/50 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-3">
        {component.type === 'header' && (
          <div>
            <label className="text-xs text-white/50 mb-1 block">Text</label>
            <Input
              value={props.label || ''}
              onChange={(e) => handleChange('label', e.target.value)}
              className="input-glass text-sm"
              placeholder="Header text"
            />
          </div>
        )}
        
        {component.type === 'text' && (
          <div>
            <label className="text-xs text-white/50 mb-1 block">Content</label>
            <Textarea
              value={props.content || ''}
              onChange={(e) => handleChange('content', e.target.value)}
              className="input-glass text-sm min-h-[80px]"
              placeholder="Text content"
            />
          </div>
        )}
        
        {component.type === 'button' && (
          <>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Label</label>
              <Input
                value={props.label || ''}
                onChange={(e) => handleChange('label', e.target.value)}
                className="input-glass text-sm"
                placeholder="Button label"
              />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={props.color || '#6d28d9'}
                  onChange={(e) => handleChange('color', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer bg-transparent"
                />
                <Input
                  value={props.color || '#6d28d9'}
                  onChange={(e) => handleChange('color', e.target.value)}
                  className="flex-1 input-glass text-sm"
                />
              </div>
            </div>
          </>
        )}
        
        {component.type === 'card' && (
          <>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Title</label>
              <Input
                value={props.title || ''}
                onChange={(e) => handleChange('title', e.target.value)}
                className="input-glass text-sm"
                placeholder="Card title"
              />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Content</label>
              <Textarea
                value={props.content || ''}
                onChange={(e) => handleChange('content', e.target.value)}
                className="input-glass text-sm min-h-[60px]"
                placeholder="Card content"
              />
            </div>
          </>
        )}
        
        {component.type === 'list' && (
          <div>
            <label className="text-xs text-white/50 mb-1 block">Items (one per line)</label>
            <Textarea
              value={(props.items || []).join('\n')}
              onChange={(e) => handleChange('items', e.target.value.split('\n').filter(i => i.trim()))}
              className="input-glass text-sm min-h-[100px]"
              placeholder="Item 1&#10;Item 2&#10;Item 3"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

const AppBuilder = ({ user }) => {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [selectedScreen, setSelectedScreen] = useState(0);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [editingComponent, setEditingComponent] = useState(null);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        const response = await fetch(`${API}/projects/${projectId}`, {
          credentials: "include"
        });
        if (response.ok) {
          const data = await response.json();
          // Ensure project has proper structure with default screens if missing
          const normalizedProject = {
            ...data,
            screens: data.screens && data.screens.length > 0 
              ? data.screens.map(screen => ({
                  ...screen,
                  components: screen.components || []
                }))
              : [{
                  id: "screen_1",
                  name: "Home",
                  type: "home",
                  components: []
                }],
            theme: {
              primaryColor: "#6d28d9",
              backgroundColor: "#030305",
              textColor: "#ffffff",
              accentColor: "#0e7490",
              ...data.theme
            }
          };
          setProject(normalizedProject);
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

    if (projectId) {
      fetchProjectData();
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
  }, [projectId, navigate]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`${API}/projects/${projectId}`, {
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        // Ensure project has proper structure with default screens if missing
        const normalizedProject = {
          ...data,
          screens: data.screens && data.screens.length > 0 
            ? data.screens.map(screen => ({
                ...screen,
                components: screen.components || []
              }))
            : [{
                id: "screen_1",
                name: "Home",
                type: "home",
                components: []
              }],
          theme: {
            primaryColor: "#6d28d9",
            backgroundColor: "#030305",
            textColor: "#ffffff",
            accentColor: "#0e7490",
            ...data.theme
          }
        };
        setProject(normalizedProject);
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
        setProject(prev => ({
          ...prev,
          name: generatedApp.name || prev.name,
          description: generatedApp.description || prev.description,
          screens: generatedApp.screens || prev.screens,
          theme: {
            ...prev.theme,
            primaryColor: generatedApp.theme?.primaryColor || prev.theme.primaryColor,
            accentColor: generatedApp.theme?.accentColor || prev.theme.accentColor,
          }
        }));
        toast.success("App generated! Customize your components.");
        setAiPrompt("");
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
    if (!projectId) {
      toast.error("Please save the project first");
      return;
    }
    try {
      const response = await fetch(`${API}/projects/${projectId}/share`, {
        method: "POST",
        credentials: "include"
      });
      
      if (response.ok) {
        const data = await response.json();
        const fullLink = `${window.location.origin}/shared/${data.share_link}`;
        setShareLink(fullLink);
        setShareDialogOpen(true);
        toast.success("Share link created!");
      }
    } catch (error) {
      toast.error("Failed to create share link");
    }
  };

  const exportProject = async () => {
    if (!projectId) {
      toast.error("Please save the project first");
      return;
    }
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
    const compType = componentTypes.find(c => c.type === type);
    const newComponent = {
      id: `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      props: { ...compType.defaultProps }
    };
    
    setProject(prev => {
      const currentScreens = prev.screens || [{
        id: "screen_1",
        name: "Home",
        type: "home",
        components: []
      }];
      const updatedScreens = [...currentScreens];
      if (!updatedScreens[selectedScreen]) {
        updatedScreens[selectedScreen] = { id: "screen_1", name: "Home", type: "home", components: [] };
      }
      if (!updatedScreens[selectedScreen].components) {
        updatedScreens[selectedScreen].components = [];
      }
      updatedScreens[selectedScreen].components.push(newComponent);
      return { ...prev, screens: updatedScreens };
    });
    
    toast.success(`${compType.label} added!`);
  };

  const removeComponent = useCallback((compIndex) => {
    setProject(prev => {
      const currentScreens = prev.screens || [];
      const updatedScreens = [...currentScreens];
      if (updatedScreens[selectedScreen]?.components) {
        updatedScreens[selectedScreen].components.splice(compIndex, 1);
      }
      return { ...prev, screens: updatedScreens };
    });
    setEditingComponent(null);
    setSelectedComponent(null);
  }, [selectedScreen]);

  const updateComponentProps = useCallback((compId, newProps) => {
    setProject(prev => {
      const currentScreens = prev.screens || [];
      const updatedScreens = [...currentScreens];
      if (updatedScreens[selectedScreen]?.components) {
        const compIndex = updatedScreens[selectedScreen].components.findIndex(c => c.id === compId);
        if (compIndex !== -1) {
          updatedScreens[selectedScreen].components[compIndex].props = newProps;
        }
      }
      return { ...prev, screens: updatedScreens };
    });
  }, [selectedScreen]);

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);
    
    if (active.id !== over?.id) {
      setProject(prev => {
        const currentScreens = prev.screens || [];
        const currentScreen = currentScreens[selectedScreen];
        if (!currentScreen?.components) return prev;
        
        const components = currentScreen.components;
        const oldIndex = components.findIndex(c => c.id === active.id);
        const newIndex = components.findIndex(c => c.id === over.id);
        
        if (oldIndex === -1 || newIndex === -1) return prev;
        
        const updatedScreens = [...currentScreens];
        updatedScreens[selectedScreen].components = arrayMove(components, oldIndex, newIndex);
        
        return { ...prev, screens: updatedScreens };
      });
    }
  };

  const addScreen = () => {
    const currentScreens = project.screens || [];
    const newScreen = {
      id: `screen_${Date.now()}`,
      name: `Screen ${currentScreens.length + 1}`,
      type: "custom",
      components: []
    };
    setProject(prev => ({ 
      ...prev, 
      screens: [...(prev.screens || []), newScreen] 
    }));
    setSelectedScreen(currentScreens.length);
  };

  const updateTheme = (key, value) => {
    setProject(prev => ({
      ...prev,
      theme: { ...prev.theme, [key]: value }
    }));
  };

  if (isLoading || !project) {
    return (
      <div className="min-h-screen mesh-gradient flex items-center justify-center">
        <div className="spinner-neon h-12 w-12"></div>
      </div>
    );
  }

  // Ensure screens exist with safety fallback
  const screens = project.screens || [{
    id: "screen_1",
    name: "Home",
    type: "home",
    components: []
  }];
  const currentScreen = screens[selectedScreen] || screens[0];
  const currentScreenComponents = currentScreen?.components || [];
  const activeComponent = activeId ? currentScreenComponents.find(c => c.id === activeId) : null;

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
            onChange={(e) => setProject(prev => ({ ...prev, name: e.target.value }))}
            data-testid="project-name-input"
            className="font-heading text-lg sm:text-xl font-bold bg-transparent border-none text-white p-0 h-auto focus:ring-0 w-32 sm:w-auto"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <ThemeSwitcher className="hidden sm:flex" />
          
          <button className="lg:hidden btn-glass p-2" onClick={() => setShowSidebar(!showSidebar)}>
            <Menu className="w-5 h-5" />
          </button>
          
          <button className="lg:hidden btn-glass p-2" onClick={() => setShowSettings(!showSettings)}>
            <Palette className="w-5 h-5" />
          </button>
          
          {projectId && (
            <>
              <Button variant="outline" onClick={shareProject} data-testid="share-btn" className="hidden md:flex btn-glass text-white">
                <Share2 className="w-4 h-4 mr-2" />Share
              </Button>
              <Button variant="outline" onClick={exportProject} data-testid="export-btn" className="hidden md:flex btn-glass text-white">
                <Download className="w-4 h-4 mr-2" />Export
              </Button>
            </>
          )}
          
          <Button onClick={saveProject} disabled={isSaving} data-testid="save-btn" className="btn-neon text-white">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 sm:mr-2" />}
            <span className="hidden sm:inline">Save</span>
          </Button>
        </div>
      </header>

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="glass-card border-white/10 max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="font-heading text-white">Share Your App</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input value={shareLink} readOnly data-testid="share-link-input" className="input-glass" />
            <Button
              onClick={() => { navigator.clipboard.writeText(shareLink); toast.success("Link copied!"); }}
              className="w-full btn-neon text-white"
            >
              Copy Link
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1 flex pt-16 relative">
        {/* Left sidebar */}
        <aside className={`glass-card fixed lg:relative top-16 bottom-0 left-0 w-72 flex-shrink-0 p-4 overflow-y-auto z-30 transform transition-transform duration-300 ${showSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <button className="lg:hidden absolute top-4 right-4 text-white/50 hover:text-white" onClick={() => setShowSidebar(false)}>
            <X className="w-5 h-5" />
          </button>
          
          <Tabs defaultValue="ai" className="w-full">
            <TabsList className="w-full glass rounded-xl mb-4 p-1">
              <TabsTrigger value="ai" className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-neon-purple data-[state=active]:to-neon-cyan rounded-lg text-sm" data-testid="tab-ai">
                <Wand2 className="w-4 h-4 mr-1" />AI
              </TabsTrigger>
              <TabsTrigger value="components" className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-neon-purple data-[state=active]:to-neon-cyan rounded-lg text-sm" data-testid="tab-components">
                <Plus className="w-4 h-4 mr-1" />Add
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="ai" className="space-y-4">
              <div className="glass-card p-4 rounded-2xl">
                <h3 className="font-heading font-bold text-white mb-2 flex items-center gap-2 text-sm">
                  <Sparkles className="w-4 h-4 text-neon-purple" />
                  AI App Builder
                </h3>
                <p className="text-xs text-white/50 mb-3">Describe your app and AI will generate it.</p>
                <Textarea
                  placeholder="I want a to-do app with colorful tasks..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  data-testid="ai-prompt-input"
                  className="input-glass min-h-[80px] mb-3 text-sm"
                />
                <Button onClick={generateWithAI} disabled={isGenerating} data-testid="generate-btn" className="w-full btn-neon text-white text-sm">
                  {isGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating...</> : <><Sparkles className="w-4 h-4 mr-2" />Generate</>}
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="components" className="space-y-2">
              <p className="text-xs text-white/50 mb-3">Click to add, drag to reorder</p>
              <div className="grid grid-cols-2 gap-2">
                {componentTypes.map((comp) => (
                  <button
                    key={comp.type}
                    onClick={() => addComponent(comp.type)}
                    data-testid={`add-${comp.type}-btn`}
                    className="glass-card-hover flex flex-col items-center justify-center p-3 rounded-xl tap-target"
                  >
                    <div className="text-neon-cyan">{comp.icon}</div>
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
            {screens.map((screen, index) => (
              <button
                key={screen.id}
                onClick={() => setSelectedScreen(index)}
                data-testid={`screen-tab-${index}`}
                className={`px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap tap-target text-sm ${
                  selectedScreen === index 
                    ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-cyan" 
                    : "glass text-white/70 hover:text-white"
                }`}
              >
                {screen.name}
              </button>
            ))}
            <button onClick={addScreen} data-testid="add-screen-btn" className="p-2 rounded-xl glass text-white/30 hover:text-white transition-colors tap-target">
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {/* Phone mockup */}
          <div className="phone-mockup w-[280px] sm:w-[320px] mx-auto">
            <div className="phone-screen p-4" style={{ backgroundColor: project.theme?.backgroundColor || '#030305' }}>
              <div className="w-20 h-5 bg-black rounded-full mx-auto mb-4"></div>
              
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={currentScreenComponents.map(c => c.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {currentScreenComponents.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
                      <Smartphone className="w-12 h-12 text-white/10 mb-4" />
                      <p className="text-white/30 text-sm px-4">Add components or use AI to generate</p>
                    </div>
                  ) : (
                    <div className="space-y-3 pl-6">
                      {currentScreenComponents.map((comp, index) => (
                        <SortableComponent
                          key={comp.id}
                          comp={comp}
                          index={index}
                          theme={project.theme}
                          onRemove={removeComponent}
                          onEdit={setEditingComponent}
                          isSelected={selectedComponent === comp.id}
                          onSelect={setSelectedComponent}
                        />
                      ))}
                    </div>
                  )}
                </SortableContext>
                
                <DragOverlay>
                  {activeComponent ? (
                    <div className="opacity-80 scale-105">
                      {renderComponent(activeComponent, project.theme)}
                    </div>
                  ) : null}
                </DragOverlay>
              </DndContext>
              
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full"></div>
            </div>
          </div>
        </main>

        {/* Right sidebar */}
        <aside className={`glass-card fixed lg:relative top-16 bottom-0 right-0 w-64 flex-shrink-0 p-4 overflow-y-auto z-30 transform transition-transform duration-300 ${showSettings ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
          <button className="lg:hidden absolute top-4 right-4 text-white/50 hover:text-white" onClick={() => setShowSettings(false)}>
            <X className="w-5 h-5" />
          </button>
          
          {/* Component Editor */}
          <AnimatePresence>
            {editingComponent && (
              <ComponentEditor
                component={editingComponent}
                onUpdate={updateComponentProps}
                onClose={() => setEditingComponent(null)}
              />
            )}
          </AnimatePresence>
          
          <h3 className="font-heading font-bold text-white mb-4 flex items-center gap-2 text-sm">
            <Settings className="w-4 h-4 text-neon-cyan" />
            Theme Settings
          </h3>
          
          <div className="space-y-4">
            {[
              { key: 'primaryColor', label: 'Primary' },
              { key: 'backgroundColor', label: 'Background' },
              { key: 'accentColor', label: 'Accent' }
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="text-xs font-medium text-white/70 block mb-2">{label}</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={project.theme[key]}
                    onChange={(e) => updateTheme(key, e.target.value)}
                    data-testid={`${key}-input`}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-transparent"
                  />
                  <Input
                    value={project.theme[key]}
                    onChange={(e) => updateTheme(key, e.target.value)}
                    className="flex-1 input-glass text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-white/10">
            <ThemeSwitcher className="w-full justify-center" />
            <p className="text-xs text-white/40 text-center mt-2">App Theme</p>
          </div>
        </aside>
      </div>
      
      {/* Mobile overlay */}
      {(showSidebar || showSettings) && (
        <div className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-20" onClick={() => { setShowSidebar(false); setShowSettings(false); }} />
      )}
    </div>
  );
};

const renderComponent = (comp, theme) => {
  switch (comp.type) {
    case "header":
      return (
        <h2 className="text-lg font-heading font-bold" style={{ color: theme.textColor }}>
          {comp.props.label}
        </h2>
      );
    case "text":
      return (
        <p className="text-sm" style={{ color: theme.textColor, opacity: 0.7 }}>
          {comp.props.content}
        </p>
      );
    case "button":
      return (
        <button 
          className="w-full py-2.5 px-4 rounded-xl font-bold text-white text-sm transition-all"
          style={{ 
            background: `linear-gradient(135deg, ${comp.props.color || theme.primaryColor}, ${theme.accentColor})`,
            boxShadow: `0 0 15px ${comp.props.color || theme.primaryColor}30`
          }}
        >
          {comp.props.label}
        </button>
      );
    case "image":
      return (
        <div className="w-full h-20 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <Image className="w-6 h-6" style={{ color: theme.primaryColor, opacity: 0.4 }} />
        </div>
      );
    case "card":
      return (
        <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="font-bold text-sm" style={{ color: theme.textColor }}>{comp.props.title}</h3>
          <p className="text-xs mt-1" style={{ color: theme.textColor, opacity: 0.5 }}>{comp.props.content}</p>
        </div>
      );
    case "list":
      return (
        <div className="space-y-1.5">
          {comp.props.items?.slice(0, 3).map((item, i) => (
            <div key={i} className="p-2 rounded-lg text-xs" style={{ background: 'rgba(255,255,255,0.03)', color: theme.textColor }}>
              {item}
            </div>
          ))}
        </div>
      );
    case "nav":
      return (
        <div className="flex justify-around p-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
          {comp.props.items?.map((item, i) => (
            <div key={i} className="text-center">
              <Menu className="w-4 h-4 mx-auto" style={{ color: theme.primaryColor }} />
              <span className="text-[10px]" style={{ color: theme.textColor, opacity: 0.7 }}>{item.label}</span>
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
};

export default AppBuilder;
