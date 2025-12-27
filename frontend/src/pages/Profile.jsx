import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Sparkles, ArrowLeft, User, Mail, Calendar, LogOut, 
  Settings, Shield, Bell, Palette 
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
      color: "bg-brand-purple"
    },
    {
      icon: <Bell className="w-5 h-5" />,
      title: "Notifications",
      description: "Email and push notifications",
      color: "bg-brand-pink"
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Privacy",
      description: "Data and security settings",
      color: "bg-brand-green"
    },
  ];

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white border-b-2 border-ink px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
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
              <h1 className="font-fredoka text-2xl font-bold text-ink">Profile</h1>
              <p className="text-sm text-ink/60">Manage your account</p>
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

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-hard mb-8"
        >
          <div className="flex items-center gap-6">
            <div className="relative">
              <img
                src={user?.picture || `https://ui-avatars.com/api/?name=${user?.name}&background=6366F1&color=fff&size=128`}
                alt={user?.name}
                data-testid="profile-avatar"
                className="w-24 h-24 rounded-2xl border-4 border-ink shadow-hard"
              />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-brand-green rounded-full border-2 border-ink flex items-center justify-center">
                <User className="w-4 h-4 text-ink" />
              </div>
            </div>
            <div className="flex-1">
              <h2 className="font-fredoka text-3xl font-bold text-ink mb-2">{user?.name}</h2>
              <div className="flex flex-wrap items-center gap-4 text-ink/60">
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

        {/* Settings sections */}
        <div className="space-y-4 mb-8">
          <h3 className="font-fredoka text-xl font-bold text-ink flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Settings
          </h3>
          {settingsSections.map((section, index) => (
            <motion.button
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              data-testid={`settings-${section.title.toLowerCase()}`}
              className="w-full card-interactive flex items-center gap-4 text-left"
            >
              <div className={`w-12 h-12 ${section.color} rounded-xl flex items-center justify-center text-white`}>
                {section.icon}
              </div>
              <div className="flex-1">
                <p className="font-bold text-ink">{section.title}</p>
                <p className="text-sm text-ink/60">{section.description}</p>
              </div>
              <ArrowLeft className="w-5 h-5 text-ink/40 rotate-180" />
            </motion.button>
          ))}
        </div>

        {/* Account stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-hard bg-pastel-purple mb-8"
        >
          <h3 className="font-fredoka text-xl font-bold text-ink mb-4">Your Activity</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="font-fredoka text-3xl font-bold text-brand-purple">0</p>
              <p className="text-sm text-ink/60">Apps Created</p>
            </div>
            <div className="text-center">
              <p className="font-fredoka text-3xl font-bold text-brand-pink">0</p>
              <p className="text-sm text-ink/60">Images Generated</p>
            </div>
            <div className="text-center">
              <p className="font-fredoka text-3xl font-bold text-brand-green">0</p>
              <p className="text-sm text-ink/60">Apps Shared</p>
            </div>
          </div>
        </motion.div>

        {/* Logout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            onClick={handleLogout}
            disabled={isLoggingOut}
            data-testid="logout-btn"
            variant="outline"
            className="w-full border-2 border-red-500 text-red-500 rounded-xl py-4 font-bold hover:bg-red-50 transition-all"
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
