import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Layers, Wand2, Share2, ArrowRight, ChevronRight } from "lucide-react";
import { Button } from "../components/ui/button";

const LandingPage = () => {
  const [isHovering, setIsHovering] = useState(false);

  // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
  const handleLogin = () => {
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const features = [
    {
      icon: <Sparkles className="w-8 h-8" strokeWidth={2.5} />,
      title: "AI App Builder",
      description: "Describe your app in words. Watch AI build it for you.",
      color: "bg-brand-purple",
      bgColor: "bg-pastel-purple"
    },
    {
      icon: <Wand2 className="w-8 h-8" strokeWidth={2.5} />,
      title: "AI Visual Design",
      description: "Generate stunning icons, backgrounds, and UI with AI.",
      color: "bg-brand-pink",
      bgColor: "bg-pastel-pink"
    },
    {
      icon: <Layers className="w-8 h-8" strokeWidth={2.5} />,
      title: "Template Library",
      description: "Start from beautiful templates. Customize everything.",
      color: "bg-brand-green",
      bgColor: "bg-pastel-green"
    },
    {
      icon: <Share2 className="w-8 h-8" strokeWidth={2.5} />,
      title: "One-Click Export",
      description: "Export as web app or download the code. It's yours.",
      color: "bg-brand-yellow",
      bgColor: "bg-pastel-yellow"
    }
  ];

  return (
    <div className="min-h-screen bg-cream">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-cream/80 backdrop-blur-md border-b-2 border-ink">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-brand-purple rounded-xl border-2 border-ink shadow-hard-sm flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-fredoka text-2xl font-bold text-ink">AppNest</span>
          </div>
          <Button
            onClick={handleLogin}
            data-testid="nav-login-btn"
            className="bg-brand-purple text-white border-2 border-ink rounded-full px-6 py-2 font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
          >
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 bg-brand-yellow border-2 border-ink rounded-full px-4 py-1 text-sm font-bold mb-6 shadow-hard-sm">
                <Sparkles className="w-4 h-4" />
                AI-Powered App Builder
              </span>
              <h1 className="font-fredoka text-5xl md:text-7xl font-bold text-ink leading-tight mb-6">
                Build apps with
                <span className="gradient-text"> AI magic</span>
              </h1>
              <p className="text-lg text-ink/70 mb-8 max-w-lg font-outfit">
                Describe your dream app. Watch it come to life. No coding required. 
                Perfect for creators of all ages.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  onClick={handleLogin}
                  data-testid="hero-get-started-btn"
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                  className="bg-brand-purple text-white border-2 border-ink rounded-full px-8 py-4 text-lg font-bold hover:-translate-y-1 hover:shadow-hard transition-all flex items-center gap-2"
                >
                  Start Building Free
                  <motion.span
                    animate={{ x: isHovering ? 4 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </motion.span>
                </Button>
                <Button
                  variant="outline"
                  data-testid="hero-see-examples-btn"
                  className="bg-white text-ink border-2 border-ink rounded-full px-8 py-4 text-lg font-bold hover:bg-brand-yellow hover:-translate-y-1 hover:shadow-hard transition-all"
                >
                  See Examples
                </Button>
              </div>
            </motion.div>

            {/* Right: Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative">
                {/* Floating shapes */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-8 -left-8 w-24 h-24 bg-brand-yellow border-2 border-ink rounded-2xl shadow-hard z-10"
                />
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute -bottom-6 -right-6 w-20 h-20 bg-brand-pink border-2 border-ink rounded-full shadow-hard z-10"
                />
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute top-1/4 -right-12 w-16 h-16 bg-brand-green border-2 border-ink rounded-lg shadow-hard z-10 rotate-12"
                />

                {/* Main image card */}
                <div className="card-hard relative z-20 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1722528490197-fcad1006e762?w=600"
                    alt="AppNest Preview"
                    className="w-full h-auto rounded-lg"
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm border-2 border-ink rounded-xl p-4 shadow-hard-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-brand-purple rounded-lg flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-ink">Your app is ready!</p>
                        <p className="text-sm text-ink/70">Generated in 30 seconds</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white border-y-2 border-ink">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-fredoka text-4xl md:text-5xl font-bold text-ink mb-4">
              Everything you need to build
            </h2>
            <p className="text-lg text-ink/70 max-w-2xl mx-auto">
              From idea to app in minutes. Our AI handles the complex stuff while you focus on creativity.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`feature-card-${index}`}
                className="card-interactive group"
              >
                <div className={`w-14 h-14 ${feature.bgColor} rounded-xl border-2 border-ink shadow-hard-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <div className={`${feature.color} text-white rounded-lg p-2`}>
                    {feature.icon}
                  </div>
                </div>
                <h3 className="font-fredoka text-xl font-bold text-ink mb-2">{feature.title}</h3>
                <p className="text-ink/70">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-fredoka text-4xl md:text-5xl font-bold text-ink mb-4">
              How it works
            </h2>
            <p className="text-lg text-ink/70">Three simple steps to your dream app</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Describe",
                description: "Tell us what app you want to build. Be as creative as you like!",
                color: "bg-brand-purple"
              },
              {
                step: "2",
                title: "Generate",
                description: "Our AI creates screens, designs, and even app icons for you.",
                color: "bg-brand-pink"
              },
              {
                step: "3",
                title: "Export",
                description: "Download your app or share it with a link. It's that easy!",
                color: "bg-brand-green"
              }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`step-${item.step}`}
                className="relative"
              >
                {index < 2 && (
                  <div className="hidden md:block absolute top-16 left-full w-full">
                    <ChevronRight className="w-8 h-8 text-ink/30 -ml-4" />
                  </div>
                )}
                <div className="card-hard text-center">
                  <div className={`w-16 h-16 ${item.color} rounded-full border-2 border-ink shadow-hard mx-auto mb-4 flex items-center justify-center`}>
                    <span className="font-fredoka text-2xl font-bold text-white">{item.step}</span>
                  </div>
                  <h3 className="font-fredoka text-2xl font-bold text-ink mb-2">{item.title}</h3>
                  <p className="text-ink/70">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-brand-purple border-y-2 border-ink">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-fredoka text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to build your app?
            </h2>
            <p className="text-white/80 text-lg mb-8">
              Join thousands of creators building apps without code.
            </p>
            <Button
              onClick={handleLogin}
              data-testid="cta-start-btn"
              className="bg-white text-ink border-2 border-ink rounded-full px-10 py-4 text-lg font-bold hover:bg-brand-yellow hover:-translate-y-1 hover:shadow-hard transition-all"
            >
              Start Building — It's Free
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-cream border-t-2 border-ink">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-purple rounded-lg border-2 border-ink shadow-hard-sm flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-fredoka text-xl font-bold text-ink">AppNest</span>
          </div>
          <p className="text-ink/60">© 2025 AppNest. Built with AI magic.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
