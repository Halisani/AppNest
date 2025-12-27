import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Sparkles, ArrowLeft, User, Mail, Calendar, LogOut, 
  Settings, Shield, Bell, Palette, Zap, TrendingUp, Folder
} from "lucide-react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Profile = ({ user }) => {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include"
      });
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Failed to logout");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const settingsSections = [
    {
      icon: <Palette className="w-5 h-5" />,
      title: "Appearance",
      description: "Theme and display settings",
      gradient: "from-neon-purple to-neon-cyan"
    },
    {
      icon: <Bell className="w-5 h-5" />,
      title: "Notifications",
      description: "Email and push notifications",
      gradient: "from-neon-cyan to-neon-blue"
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Privacy",
      description: "Data and security settings",
      gradient: "from-neon-blue to-neon-cyan"
    },
  ];

  return (
    <div className="min-h-screen mesh-gradient">
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />
      
      {/* Header */}
      <header className="glass fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 py-4 safe-area-top">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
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
              <h1 className="font-heading text-xl sm:text-2xl font-bold text-white">Profile</h1>
              <p className="text-xs sm:text-sm text-white/50 hidden sm:block">Manage your account</p>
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-8 relative">
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4 sm:p-6 rounded-2xl mb-6 sm:mb-8"
        >
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <div className="relative">
              <img
                src={user?.picture || `https://ui-avatars.com/api/?name=${user?.name}&background=a855f7&color=fff&size=128`}
                alt={user?.name}
                data-testid="profile-avatar"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl ring-4 ring-neon-purple/30 shadow-glow-purple"
              />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gradient-to-br from-neon-green to-neon-cyan rounded-full flex items-center justify-center shadow-lg">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">{user?.name}</h2>
              <div className="flex flex-col sm:flex-row flex-wrap items-center gap-2 sm:gap-4 text-white/50 text-sm">
                <span className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {user?.email}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Joined {new Date(user?.created_at || Date.now()).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4 mb-6 sm:mb-8"
        >
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 flex items-center justify-center mx-auto mb-2">
              <Folder className="w-5 h-5 sm:w-6 sm:h-6 text-neon-purple" />
            </div>
            <p className="text-xl sm:text-2xl font-bold neon-text">0</p>
            <p className="text-xs sm:text-sm text-white/50">Apps Created</p>
          </div>
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-neon-cyan/20 to-neon-blue/20 flex items-center justify-center mx-auto mb-2">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-neon-cyan" />
            </div>
            <p className="text-xl sm:text-2xl font-bold neon-text">0</p>
            <p className="text-xs sm:text-sm text-white/50">Images Gen</p>
          </div>
          <div className="glass-card p-4 sm:p-6 rounded-2xl text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-neon-blue/20 to-neon-cyan/20 flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-neon-cyan" />
            </div>
            <p className="text-xl sm:text-2xl font-bold neon-text">0</p>
            <p className="text-xs sm:text-sm text-white/50">Apps Shared</p>
          </div>
        </motion.div>

        {/* Settings sections */}
        <div className="space-y-4 mb-6 sm:mb-8">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-neon-purple" />
            Settings
          </h3>
          {settingsSections.map((section, index) => (
            <motion.button
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              data-testid={`settings-${section.title.toLowerCase()}`}
              className="w-full glass-card-hover p-4 sm:p-5 rounded-2xl flex items-center gap-4 text-left tap-target"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${section.gradient} flex items-center justify-center flex-shrink-0 shadow-glow-purple`}>
                {section.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-white">{section.title}</p>
                <p className="text-sm text-white/50 truncate">{section.description}</p>
              </div>
              <ArrowLeft className="w-5 h-5 text-white/30 rotate-180 flex-shrink-0" />
            </motion.button>
          ))}
        </div>

        {/* Logout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            onClick={handleLogout}
            disabled={isLoggingOut}
            data-testid="logout-btn"
            variant="outline"
            className="w-full glass border-red-500/50 text-red-400 rounded-xl py-4 font-bold hover:bg-red-500/10 hover:border-red-400 transition-all tap-target"
          >
            <LogOut className="w-5 h-5 mr-2" />
            {isLoggingOut ? "Logging out..." : "Log Out"}
          </Button>
        </motion.div>
      </main>
    </div>
  );
};

export default Profile;
