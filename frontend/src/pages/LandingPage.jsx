import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Layers, Wand2, Share2, ArrowRight, Zap, Globe, Smartphone, ChevronRight, Menu, X } from "lucide-react";
import { Button } from "../components/ui/button";

const LandingPage = () => {
  const [isHovering, setIsHovering] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
  const handleLogin = () => {
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const features = [
    {
      icon: <Sparkles className="w-6 h-6" strokeWidth={2} />,
      title: "AI App Builder",
      description: "Describe your app in words. Watch AI build it for you.",
      gradient: "from-neon-purple to-neon-cyan"
    },
    {
      icon: <Wand2 className="w-6 h-6" strokeWidth={2} />,
      title: "AI Visual Design",
      description: "Generate stunning icons, backgrounds, and UI with AI.",
      gradient: "from-neon-cyan to-neon-blue"
    },
    {
      icon: <Layers className="w-6 h-6" strokeWidth={2} />,
      title: "Template Library",
      description: "Start from beautiful templates. Customize everything.",
      gradient: "from-neon-blue to-neon-cyan"
    },
    {
      icon: <Share2 className="w-6 h-6" strokeWidth={2} />,
      title: "One-Click Export",
      description: "Export as web app or download the code. It's yours.",
      gradient: "from-neon-cyan to-neon-green"
    }
  ];

  const stats = [
    { value: "10K+", label: "Apps Created" },
    { value: "50K+", label: "Users" },
    { value: "99%", label: "Satisfaction" }
  ];

  return (
    <div className="min-h-screen mesh-gradient overflow-hidden">
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />
      
      {/* Navigation */}
      <nav className="glass fixed top-0 left-0 right-0 z-50 safe-area-top">
        <div className="container-responsive py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center shadow-glow-purple">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <span className="font-heading text-xl sm:text-2xl font-bold text-white">AppNest</span>
          </div>
          
          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-white/70 hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="text-white/70 hover:text-white transition-colors">How it Works</a>
          </div>
          
          <Button
            onClick={handleLogin}
            data-testid="nav-login-btn"
            className="hidden sm:flex btn-neon text-white"
          >
            Get Started
          </Button>
          
          {/* Mobile menu button */}
          <button 
            className="md:hidden glass p-2 rounded-xl"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        
        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden glass-card mx-4 mb-4 p-4 rounded-2xl"
          >
            <div className="flex flex-col gap-4">
              <a href="#features" className="text-white/70 hover:text-white transition-colors py-2">Features</a>
              <a href="#how-it-works" className="text-white/70 hover:text-white transition-colors py-2">How it Works</a>
              <Button onClick={handleLogin} className="btn-neon text-white w-full">
                Get Started
              </Button>
            </div>
          </motion.div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-24 sm:pt-32 pb-16 sm:pb-20 px-4 sm:px-6 relative">
        <div className="container-responsive">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left: Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm font-medium mb-6"
              >
                <Zap className="w-4 h-4 text-neon-yellow" />
                <span className="text-white/80">AI-Powered App Builder</span>
              </motion.div>
              
              <h1 className="font-heading text-responsive-3xl font-bold text-white leading-tight mb-6">
                Build apps with
                <span className="neon-text block sm:inline"> AI magic</span>
              </h1>
              
              <p className="text-responsive-base text-white/60 mb-8 max-w-lg mx-auto lg:mx-0">
                Describe your dream app. Watch it come to life. No coding required. 
                Perfect for creators of all ages.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button
                  onClick={handleLogin}
                  data-testid="hero-get-started-btn"
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                  className="btn-neon text-white text-lg py-6 px-8"
                >
                  Start Building Free
                  <motion.span
                    animate={{ x: isHovering ? 4 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </motion.span>
                </Button>
                
                <Button
                  variant="outline"
                  data-testid="hero-see-examples-btn"
                  className="btn-glass text-white text-lg py-6 px-8"
                >
                  See Examples
                </Button>
              </div>
              
              {/* Stats */}
              <div className="flex justify-center lg:justify-start gap-8 mt-12">
                {stats.map((stat, i) => (
                  <motion.div 
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="text-center"
                  >
                    <p className="text-2xl sm:text-3xl font-bold neon-text">{stat.value}</p>
                    <p className="text-sm text-white/50">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right: Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative">
                {/* Floating orbs */}
                <motion.div
                  animate={{ y: [0, -15, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-8 -left-8 w-24 h-24 rounded-2xl bg-gradient-to-br from-neon-purple to-neon-cyan opacity-80 blur-sm"
                />
                <motion.div
                  animate={{ y: [0, 15, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute -bottom-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br from-neon-blue to-neon-cyan opacity-80 blur-sm"
                />
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute top-1/4 -right-12 w-16 h-16 rounded-lg bg-gradient-to-br from-neon-green to-neon-cyan opacity-80 blur-sm rotate-12"
                />

                {/* Main card */}
                <div className="glass-card rounded-3xl overflow-hidden relative z-10 p-1">
                  <img
                    src="https://images.unsplash.com/photo-1551650975-87deedd944c3?w=600&h=400&fit=crop"
                    alt="AppNest Preview"
                    className="w-full h-auto rounded-2xl"
                  />
                  <div className="absolute bottom-6 left-6 right-6 glass rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center shadow-glow-purple">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-white">Your app is ready!</p>
                        <p className="text-sm text-white/60">Generated in 30 seconds</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Decorative gradient blur */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-purple/20 rounded-full blur-[120px] pointer-events-none" />
      </section>

      {/* Features Section */}
      <section id="features" className="section-padding px-4 sm:px-6 relative">
        <div className="container-responsive">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="font-heading text-responsive-2xl font-bold text-white mb-4">
              Everything you need to build
            </h2>
            <p className="text-responsive-base text-white/60 max-w-2xl mx-auto">
              From idea to app in minutes. Our AI handles the complex stuff while you focus on creativity.
            </p>
          </motion.div>

          <div className="feature-grid">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`feature-card-${index}`}
                className="glass-card-hover rounded-2xl card-padding group"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:shadow-glow-purple transition-shadow duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="font-heading text-lg sm:text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-white/60 text-sm sm:text-base">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="section-padding px-4 sm:px-6 relative">
        <div className="container-responsive">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="font-heading text-responsive-2xl font-bold text-white mb-4">
              How it works
            </h2>
            <p className="text-responsive-base text-white/60">Three simple steps to your dream app</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                step: "1",
                title: "Describe",
                description: "Tell us what app you want to build. Be as creative as you like!",
                icon: <Globe className="w-6 h-6" />,
                gradient: "from-neon-purple to-neon-cyan"
              },
              {
                step: "2",
                title: "Generate",
                description: "Our AI creates screens, designs, and even app icons for you.",
                icon: <Sparkles className="w-6 h-6" />,
                gradient: "from-neon-cyan to-neon-blue"
              },
              {
                step: "3",
                title: "Export",
                description: "Download your app or share it with a link. It's that easy!",
                icon: <Smartphone className="w-6 h-6" />,
                gradient: "from-neon-blue to-neon-cyan"
              }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`step-${item.step}`}
                className="glass-card rounded-2xl card-padding text-center relative"
              >
                {index < 2 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <ChevronRight className="w-8 h-8 text-white/20" />
                  </div>
                )}
                
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.gradient} mx-auto mb-4 flex items-center justify-center shadow-glow-purple`}>
                  {item.icon}
                </div>
                <div className="absolute top-4 right-4 w-8 h-8 rounded-full glass flex items-center justify-center">
                  <span className="font-heading font-bold text-white">{item.step}</span>
                </div>
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-white/60">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding px-4 sm:px-6 relative">
        <div className="container-responsive">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-3xl card-padding text-center relative overflow-hidden"
          >
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-r from-neon-purple/20 via-neon-cyan/20 to-neon-blue/20" />
            
            <div className="relative z-10">
              <h2 className="font-heading text-responsive-2xl font-bold text-white mb-4 sm:mb-6">
                Ready to build your app?
              </h2>
              <p className="text-white/70 text-responsive-base mb-6 sm:mb-8 max-w-xl mx-auto">
                Join thousands of creators building apps without code.
              </p>
              <Button
                onClick={handleLogin}
                data-testid="cta-start-btn"
                className="btn-neon text-white text-lg py-6 px-10"
              >
                Start Building — It's Free
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 sm:py-12 px-4 sm:px-6 glass safe-area-bottom">
        <div className="container-responsive flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading text-lg sm:text-xl font-bold text-white">AppNest</span>
          </div>
          <p className="text-white/40 text-sm">© 2025 AppNest. Built with AI magic.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
