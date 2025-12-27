import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Sparkles, Layers, Users, Image, Settings, LogOut, Folder, Clock, ChevronRight, Menu, X, Zap, TrendingUp, Video } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import ThemeSwitcher from "../components/ThemeSwitcher";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API}/projects`, {
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const createProject = async () => {
    if (!newProjectName.trim()) {
      toast.error("Please enter a project name");
      return;
    }
    
    setIsCreating(true);
    try {
      const response = await fetch(`${API}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: newProjectName,
          description: newProjectDesc || "My new app project"
        })
      });
      
      if (response.ok) {
        const project = await response.json();
        toast.success("Project created!");
        setDialogOpen(false);
        setNewProjectName("");
        setNewProjectDesc("");
        navigate(`/builder/${project.project_id}`);
      }
    } catch (error) {
      toast.error("Failed to create project");
    } finally {
      setIsCreating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include"
      });
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navItems = [
    { icon: <Folder className="w-5 h-5" />, label: "My Apps", path: "/dashboard", active: true },
    { icon: <Layers className="w-5 h-5" />, label: "Templates", path: "/templates" },
    { icon: <Users className="w-5 h-5" />, label: "Community", path: "/community" },
    { icon: <Image className="w-5 h-5" />, label: "AI Images", path: "/image-generator" },
    { icon: <Video className="w-5 h-5" />, label: "AI Video", path: "/video-generator", isNew: true },
  ];

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-4 sm:p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center shadow-glow-purple">
            <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <span className="font-heading text-xl sm:text-2xl font-bold text-white">AppNest</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => { navigate(item.path); setSidebarOpen(false); }}
            data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all tap-target ${
              item.active 
                ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple" 
                : "text-white/70 hover:text-white hover:bg-white/5"
            }`}
          >
            {item.icon}
            {item.label}
            {item.isNew && (
              <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold">
                NEW
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* User section */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <img
            src={user?.picture || `https://ui-avatars.com/api/?name=${user?.name}&background=6d28d9&color=fff`}
            alt={user?.name}
            className="w-10 h-10 rounded-full ring-2 ring-neon-purple/50"
          />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-white truncate text-sm sm:text-base">{user?.name}</p>
            <p className="text-xs sm:text-sm text-white/50 truncate">{user?.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <ThemeSwitcher />
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/profile")}
            data-testid="profile-btn"
            className="flex-1 btn-glass text-white text-sm"
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            data-testid="logout-btn"
            className="flex-1 btn-glass text-white hover:text-red-400 hover:border-red-400/50 text-sm"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen mesh-gradient">
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />
      
      {/* Mobile menu button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 glass p-3 rounded-xl tap-target"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        data-testid="mobile-sidebar-btn"
      >
        {sidebarOpen ? <X className="w-6 h-6 text-white" /> : <Menu className="w-6 h-6 text-white" />}
      </button>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`glass-card fixed left-0 top-0 bottom-0 w-64 flex flex-col z-50 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo */}
        <div className="p-4 sm:p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center shadow-glow-purple">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <span className="font-heading text-xl sm:text-2xl font-bold text-white">AppNest</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => { navigate(item.path); setSidebarOpen(false); }}
              data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all tap-target ${
                item.active 
                  ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple" 
                  : "text-white/70 hover:text-white hover:bg-white/5"
              }`}
            >
              {item.icon}
              {item.label}
              {item.isNew && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold">
                  NEW
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={user?.picture || `https://ui-avatars.com/api/?name=${user?.name}&background=6d28d9&color=fff`}
              alt={user?.name}
              className="w-10 h-10 rounded-full ring-2 ring-neon-purple/50"
            />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-white truncate text-sm sm:text-base">{user?.name}</p>
              <p className="text-xs sm:text-sm text-white/50 truncate">{user?.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <ThemeSwitcher />
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/profile")}
              data-testid="profile-btn"
              className="flex-1 btn-glass text-white text-sm"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              data-testid="logout-btn"
              className="flex-1 btn-glass text-white hover:text-red-400 hover:border-red-400/50 text-sm"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:ml-64 p-4 sm:p-6 lg:p-8 pt-20 lg:pt-8 relative">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-white">My Apps</h1>
            <p className="text-white/50 mt-1 text-sm sm:text-base">Create, edit, and manage your app projects</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                data-testid="create-app-btn"
                className="btn-neon text-white w-full sm:w-auto"
              >
                <Plus className="w-5 h-5 mr-2" />
                New App
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10 max-w-md mx-4 sm:mx-auto">
              <DialogHeader>
                <DialogTitle className="font-heading text-xl sm:text-2xl text-white">Create New App</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-bold text-white/80 mb-2">App Name</label>
                  <Input
                    placeholder="My Awesome App"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    data-testid="new-project-name"
                    className="input-glass"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-white/80 mb-2">Description</label>
                  <Input
                    placeholder="What does your app do?"
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    data-testid="new-project-desc"
                    className="input-glass"
                  />
                </div>
                <Button
                  onClick={createProject}
                  disabled={isCreating}
                  data-testid="confirm-create-btn"
                  className="w-full btn-neon text-white"
                >
                  {isCreating ? "Creating..." : "Create App"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
          <motion.button
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/builder")}
            data-testid="quick-ai-builder"
            className="glass-card-hover p-4 sm:p-6 rounded-2xl flex items-center gap-4 text-left tap-target"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center shadow-glow-purple flex-shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white">AI Builder</p>
              <p className="text-sm text-white/50">Describe & generate</p>
            </div>
            <ChevronRight className="w-5 h-5 text-white/30 ml-auto flex-shrink-0" />
          </motion.button>

          <motion.button
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/templates")}
            data-testid="quick-templates"
            className="glass-card-hover p-4 sm:p-6 rounded-2xl flex items-center gap-4 text-left tap-target"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-blue to-neon-cyan flex items-center justify-center shadow-glow-blue flex-shrink-0">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white">Templates</p>
              <p className="text-sm text-white/50">Start from a base</p>
            </div>
            <ChevronRight className="w-5 h-5 text-white/30 ml-auto flex-shrink-0" />
          </motion.button>

          <motion.button
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/image-generator")}
            data-testid="quick-ai-images"
            className="glass-card-hover p-4 sm:p-6 rounded-2xl flex items-center gap-4 text-left tap-target"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-glow-cyan flex-shrink-0">
              <Image className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white">AI Images</p>
              <p className="text-sm text-white/50">Generate visuals</p>
            </div>
            <ChevronRight className="w-5 h-5 text-white/30 ml-auto flex-shrink-0" />
          </motion.button>

          <motion.button
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/video-generator")}
            data-testid="quick-ai-video"
            className="glass-card-hover p-4 sm:p-6 rounded-2xl flex items-center gap-4 text-left tap-target relative overflow-hidden"
          >
            <div className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold">
              NEW
            </div>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 via-purple-500 to-cyan-500 flex items-center justify-center shadow-glow-purple flex-shrink-0">
              <Video className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white">AI Video</p>
              <p className="text-sm text-white/50">Image to video</p>
            </div>
            <ChevronRight className="w-5 h-5 text-white/30 ml-auto flex-shrink-0" />
          </motion.button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-6 sm:mb-8">
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 flex items-center justify-center mx-auto mb-2">
              <Folder className="w-5 h-5 sm:w-6 sm:h-6 text-neon-purple" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white">{projects.length}</p>
            <p className="text-xs sm:text-sm text-white/50">Projects</p>
          </div>
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-neon-blue/20 to-neon-cyan/20 flex items-center justify-center mx-auto mb-2">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-neon-blue" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white">0</p>
            <p className="text-xs sm:text-sm text-white/50">Generated</p>
          </div>
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-neon-green/20 to-neon-cyan/20 flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-neon-green" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white">0</p>
            <p className="text-xs sm:text-sm text-white/50">Shared</p>
          </div>
        </div>

        {/* Projects grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="spinner-neon h-12 w-12"></div>
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl text-center py-12 sm:py-16 px-4"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 mx-auto mb-6 flex items-center justify-center">
              <Folder className="w-10 h-10 text-neon-purple" />
            </div>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-white mb-2">No apps yet</h3>
            <p className="text-white/50 mb-6 text-sm sm:text-base">Create your first app and bring your ideas to life!</p>
            <Button
              onClick={() => setDialogOpen(true)}
              data-testid="empty-create-btn"
              className="btn-neon text-white"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Your First App
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={project.project_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => navigate(`/builder/${project.project_id}`)}
                data-testid={`project-card-${project.project_id}`}
                className="glass-card-hover rounded-2xl cursor-pointer overflow-hidden"
              >
                <div className="h-32 sm:h-40 bg-gradient-to-br from-neon-purple/20 via-neon-cyan/10 to-transparent flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-neon-purple/40" />
                </div>
                <div className="p-4 sm:p-6">
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-white mb-1 truncate">{project.name}</h3>
                  <p className="text-white/50 text-sm mb-3 line-clamp-2">{project.description}</p>
                  <div className="flex items-center gap-2 text-white/30 text-xs sm:text-sm">
                    <Clock className="w-4 h-4" />
                    {new Date(project.updated_at).toLocaleDateString()}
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

export default Dashboard;
