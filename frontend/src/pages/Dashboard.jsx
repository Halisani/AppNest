import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Sparkles, Layers, Users, Image, Settings, LogOut, Folder, Clock, ChevronRight } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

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
  ];

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r-2 border-ink fixed left-0 top-0 bottom-0 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b-2 border-ink">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-brand-purple rounded-xl border-2 border-ink shadow-hard-sm flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-fredoka text-2xl font-bold text-ink">AppNest</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                item.active 
                  ? "bg-brand-purple text-white shadow-hard-sm border-2 border-ink" 
                  : "text-ink hover:bg-gray-100"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* User section */}
        <div className="p-4 border-t-2 border-ink">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={user?.picture || `https://ui-avatars.com/api/?name=${user?.name}&background=6366F1&color=fff`}
              alt={user?.name}
              className="w-10 h-10 rounded-full border-2 border-ink"
            />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-ink truncate">{user?.name}</p>
              <p className="text-sm text-ink/60 truncate">{user?.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/profile")}
              data-testid="profile-btn"
              className="flex-1 border-2 border-ink"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              data-testid="logout-btn"
              className="flex-1 border-2 border-ink hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-fredoka text-4xl font-bold text-ink">My Apps</h1>
            <p className="text-ink/60 mt-1">Create, edit, and manage your app projects</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                data-testid="create-app-btn"
                className="bg-brand-purple text-white border-2 border-ink rounded-full px-6 py-3 font-bold hover:-translate-y-1 hover:shadow-hard transition-all flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New App
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white border-2 border-ink rounded-xl shadow-hard">
              <DialogHeader>
                <DialogTitle className="font-fredoka text-2xl">Create New App</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">App Name</label>
                  <Input
                    placeholder="My Awesome App"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    data-testid="new-project-name"
                    className="border-2 border-ink rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Description</label>
                  <Input
                    placeholder="What does your app do?"
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    data-testid="new-project-desc"
                    className="border-2 border-ink rounded-lg"
                  />
                </div>
                <Button
                  onClick={createProject}
                  disabled={isCreating}
                  data-testid="confirm-create-btn"
                  className="w-full bg-brand-purple text-white border-2 border-ink rounded-xl py-3 font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
                >
                  {isCreating ? "Creating..." : "Create App"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <motion.button
            whileHover={{ y: -4 }}
            onClick={() => navigate("/builder")}
            data-testid="quick-ai-builder"
            className="card-hard bg-pastel-purple flex items-center gap-4 text-left"
          >
            <div className="w-12 h-12 bg-brand-purple rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-ink">AI Builder</p>
              <p className="text-sm text-ink/60">Describe & generate</p>
            </div>
            <ChevronRight className="w-5 h-5 text-ink/40 ml-auto" />
          </motion.button>

          <motion.button
            whileHover={{ y: -4 }}
            onClick={() => navigate("/templates")}
            data-testid="quick-templates"
            className="card-hard bg-pastel-green flex items-center gap-4 text-left"
          >
            <div className="w-12 h-12 bg-brand-green rounded-xl flex items-center justify-center">
              <Layers className="w-6 h-6 text-ink" />
            </div>
            <div>
              <p className="font-bold text-ink">Templates</p>
              <p className="text-sm text-ink/60">Start from a base</p>
            </div>
            <ChevronRight className="w-5 h-5 text-ink/40 ml-auto" />
          </motion.button>

          <motion.button
            whileHover={{ y: -4 }}
            onClick={() => navigate("/image-generator")}
            data-testid="quick-ai-images"
            className="card-hard bg-pastel-pink flex items-center gap-4 text-left"
          >
            <div className="w-12 h-12 bg-brand-pink rounded-xl flex items-center justify-center">
              <Image className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-ink">AI Images</p>
              <p className="text-sm text-ink/60">Generate visuals</p>
            </div>
            <ChevronRight className="w-5 h-5 text-ink/40 ml-auto" />
          </motion.button>
        </div>

        {/* Projects grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-purple border-t-transparent"></div>
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-hard text-center py-16"
          >
            <div className="w-20 h-20 bg-pastel-purple rounded-full mx-auto mb-6 flex items-center justify-center">
              <Folder className="w-10 h-10 text-brand-purple" />
            </div>
            <h3 className="font-fredoka text-2xl font-bold text-ink mb-2">No apps yet</h3>
            <p className="text-ink/60 mb-6">Create your first app and bring your ideas to life!</p>
            <Button
              onClick={() => setDialogOpen(true)}
              data-testid="empty-create-btn"
              className="bg-brand-purple text-white border-2 border-ink rounded-full px-6 py-3 font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Your First App
            </Button>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={project.project_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => navigate(`/builder/${project.project_id}`)}
                data-testid={`project-card-${project.project_id}`}
                className="card-interactive cursor-pointer"
              >
                <div className="h-32 bg-gradient-to-br from-brand-purple/20 to-brand-pink/20 rounded-lg mb-4 flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-brand-purple/50" />
                </div>
                <h3 className="font-fredoka text-xl font-bold text-ink mb-1">{project.name}</h3>
                <p className="text-ink/60 text-sm mb-3 line-clamp-2">{project.description}</p>
                <div className="flex items-center gap-2 text-ink/40 text-sm">
                  <Clock className="w-4 h-4" />
                  {new Date(project.updated_at).toLocaleDateString()}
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
