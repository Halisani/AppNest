import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, ArrowLeft, Upload, Play, Pause, Download, Share2, 
  Wand2, Clock, Zap, Globe, Film, Image, ChevronRight, 
  Camera, Video, Layers, Star, Check, Crown, RefreshCw,
  MousePointer, Type, Palette, Volume2, Settings
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const VideoGenerator = ({ user }) => {
  const navigate = useNavigate();
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [activeTab, setActiveTab] = useState("create");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Demo credits
  const [credits, setCredits] = useState({ used: 2, total: 5, resetTime: "12h 34m" });

  const features = [
    { icon: <Globe className="w-5 h-5" />, title: "Browser-Based", desc: "No downloads or installations" },
    { icon: <Clock className="w-5 h-5" />, title: "Fast Generation", desc: "Under 2 minutes" },
    { icon: <Film className="w-5 h-5" />, title: "Cinematic Quality", desc: "Realistic physics & motion" },
    { icon: <Zap className="w-5 h-5" />, title: "Free Daily Credits", desc: "5 free videos per day" },
  ];

  const promptSuggestions = [
    "Camera slowly zooms in while subject looks at viewer",
    "Gentle breeze moves hair and clothes, subtle head turn",
    "Cinematic dolly shot with shallow depth of field",
    "Subject walks forward confidently, professional lighting",
    "Slow motion with particle effects and lens flare",
    "360° rotating camera around the subject"
  ];

  const handleImageUpload = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Image must be under 10MB");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(file);
        setImagePreview(reader.result);
        toast.success("Image uploaded successfully!");
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(file);
        setImagePreview(reader.result);
        toast.success("Image uploaded successfully!");
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const generateVideo = async () => {
    if (!uploadedImage) {
      toast.error("Please upload an image first");
      return;
    }
    if (!prompt.trim()) {
      toast.error("Please describe the motion you want");
      return;
    }
    if (credits.used >= credits.total) {
      setShowUpgradeModal(true);
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);

    // Simulate video generation progress
    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 500);

    // Simulate generation time (demo)
    setTimeout(() => {
      clearInterval(interval);
      setGenerationProgress(100);
      setIsGenerating(false);
      setGeneratedVideo("demo");
      setCredits(prev => ({ ...prev, used: prev.used + 1 }));
      toast.success("Video generated successfully!");
    }, 4000);
  };

  const resetGenerator = () => {
    setUploadedImage(null);
    setImagePreview(null);
    setPrompt("");
    setGeneratedVideo(null);
    setGenerationProgress(0);
  };

  return (
    <div className="min-h-screen mesh-gradient">
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-pattern pointer-events-none" />
      
      {/* Header */}
      <header className="glass fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 py-4 safe-area-top">
        <div className="container-responsive flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/dashboard")}
              className="btn-glass p-2 sm:px-4"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 via-purple-500 to-cyan-500 flex items-center justify-center shadow-glow-purple animate-pulse-glow">
                <Video className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-heading text-xl sm:text-2xl font-bold text-white">AI Video Studio</h1>
                <p className="text-xs text-white/50 hidden sm:block">Transform images into cinematic videos</p>
              </div>
            </div>
          </div>
          
          {/* Credits display */}
          <div className="flex items-center gap-3">
            <div className="glass px-4 py-2 rounded-xl flex items-center gap-2">
              <Zap className="w-4 h-4 text-neon-yellow" />
              <span className="text-sm font-bold text-white">{credits.total - credits.used}</span>
              <span className="text-xs text-white/50">credits</span>
            </div>
            <Button
              onClick={() => setShowUpgradeModal(true)}
              className="hidden sm:flex btn-neon text-white text-sm"
            >
              <Crown className="w-4 h-4 mr-2" />
              Upgrade
            </Button>
          </div>
        </div>
      </header>

      <main className="container-responsive pt-24 sm:pt-28 pb-8 relative">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 sm:mb-12"
        >
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-neon-cyan" />
            <span className="text-sm text-white/70">Powered by Advanced AI</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Turn Still Images Into
            <span className="block neon-text">Cinematic Videos</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-sm sm:text-base">
            Upload any image, describe the motion you want, and watch AI bring it to life 
            with realistic physics and cinematic quality in under 2 minutes.
          </p>
        </motion.div>

        {/* Feature Pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass px-4 py-2 rounded-full flex items-center gap-2"
            >
              <div className="text-neon-cyan">{feature.icon}</div>
              <span className="text-sm text-white font-medium">{feature.title}</span>
            </motion.div>
          ))}
        </div>

        {/* Main Generator Interface */}
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left Panel - Upload & Settings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Upload Area */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Image className="w-5 h-5 text-neon-purple" />
                Upload Your Image
              </h3>
              
              {!imagePreview ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  className="relative border-2 border-dashed border-white/10 rounded-2xl p-8 text-center hover:border-neon-cyan/50 transition-colors cursor-pointer group"
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 flex items-center justify-center mx-auto mb-4 group-hover:from-neon-purple/30 group-hover:to-neon-cyan/30 transition-colors"
                  >
                    <Upload className="w-8 h-8 text-neon-purple" />
                  </motion.div>
                  <p className="text-white font-medium mb-2">Drag & drop your image here</p>
                  <p className="text-white/50 text-sm">or click to browse • PNG, JPG up to 10MB</p>
                  
                  {/* Visual hints */}
                  <div className="flex justify-center gap-4 mt-6">
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-2">
                        <Camera className="w-6 h-6 text-white/30" />
                      </div>
                      <span className="text-xs text-white/30">Photos</span>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-2">
                        <Palette className="w-6 h-6 text-white/30" />
                      </div>
                      <span className="text-xs text-white/30">AI Art</span>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-2">
                        <Layers className="w-6 h-6 text-white/30" />
                      </div>
                      <span className="text-xs text-white/30">Designs</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden">
                  <img 
                    src={imagePreview} 
                    alt="Uploaded" 
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 to-transparent" />
                  <button
                    onClick={resetGenerator}
                    className="absolute top-4 right-4 glass p-2 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <RefreshCw className="w-5 h-5 text-white" />
                  </button>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <span className="text-sm text-white/70">
                      {uploadedImage?.name}
                    </span>
                    <div className="flex items-center gap-1 text-neon-green">
                      <Check className="w-4 h-4" />
                      <span className="text-sm">Ready</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Motion Prompt */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-neon-cyan" />
                Describe the Motion
              </h3>
              
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: Camera slowly pushes in while subject gently turns head, soft breeze moves hair, cinematic lighting with lens flare..."
                className="input-glass min-h-[120px] mb-4"
              />
              
              {/* Prompt suggestions */}
              <div className="space-y-2">
                <p className="text-xs text-white/50 mb-2">Quick suggestions:</p>
                <div className="flex flex-wrap gap-2">
                  {promptSuggestions.slice(0, 3).map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => setPrompt(suggestion)}
                      className="text-xs glass px-3 py-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      {suggestion.slice(0, 35)}...
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Duration & Settings */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-neon-purple" />
                Video Settings
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-white/70 mb-2 block">Duration: {duration} seconds</label>
                  <input
                    type="range"
                    min="5"
                    max="10"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-r [&::-webkit-slider-thumb]:from-neon-purple [&::-webkit-slider-thumb]:to-neon-cyan"
                  />
                  <div className="flex justify-between text-xs text-white/40 mt-1">
                    <span>5s</span>
                    <span>10s</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="glass p-3 rounded-xl">
                    <p className="text-xs text-white/50 mb-1">Quality</p>
                    <p className="text-sm text-white font-medium">1080p HD</p>
                  </div>
                  <div className="glass p-3 rounded-xl">
                    <p className="text-xs text-white/50 mb-1">Frame Rate</p>
                    <p className="text-sm text-white font-medium">24 FPS</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={generateVideo}
              disabled={isGenerating || !uploadedImage}
              className="w-full btn-neon text-white py-6 text-lg font-bold"
            >
              {isGenerating ? (
                <span className="flex items-center gap-3">
                  <div className="spinner-neon h-5 w-5 border-2"></div>
                  Generating... {Math.round(generationProgress)}%
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Generate Video
                  <span className="text-sm opacity-70">({credits.total - credits.used} credits left)</span>
                </span>
              )}
            </Button>
          </motion.div>

          {/* Right Panel - Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Video Preview */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Film className="w-5 h-5 text-neon-cyan" />
                Preview
              </h3>
              
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-dark-800">
                {!imagePreview && !generatedVideo ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                      animate={{ 
                        scale: [1, 1.1, 1],
                        opacity: [0.3, 0.5, 0.3]
                      }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="w-24 h-24 rounded-full bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 flex items-center justify-center mb-4"
                    >
                      <Video className="w-12 h-12 text-white/20" />
                    </motion.div>
                    <p className="text-white/30 text-sm">Your video will appear here</p>
                  </div>
                ) : generatedVideo ? (
                  <div className="relative w-full h-full">
                    {/* Simulated video player with animated preview */}
                    <div className="absolute inset-0">
                      <img 
                        src={imagePreview} 
                        alt="Video preview" 
                        className="w-full h-full object-cover"
                      />
                      {/* Animated overlay to simulate video */}
                      <motion.div
                        animate={{ 
                          background: [
                            "linear-gradient(45deg, rgba(109,40,217,0.1) 0%, transparent 50%)",
                            "linear-gradient(90deg, rgba(14,116,144,0.1) 0%, transparent 50%)",
                            "linear-gradient(135deg, rgba(109,40,217,0.1) 0%, transparent 50%)",
                          ]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="absolute inset-0"
                      />
                      {/* Play button overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
                        >
                          <Play className="w-8 h-8 text-white ml-1" />
                        </motion.button>
                      </div>
                    </div>
                    
                    {/* Video controls */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                      <div className="flex items-center gap-3">
                        <button className="text-white hover:text-neon-cyan transition-colors">
                          <Play className="w-5 h-5" />
                        </button>
                        <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                          <motion.div
                            animate={{ width: ["0%", "100%"] }}
                            transition={{ duration: duration, repeat: Infinity }}
                            className="h-full bg-gradient-to-r from-neon-purple to-neon-cyan"
                          />
                        </div>
                        <span className="text-xs text-white/70">0:{duration.toString().padStart(2, '0')}</span>
                        <button className="text-white hover:text-neon-cyan transition-colors">
                          <Volume2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    
                    {/* Success badge */}
                    <div className="absolute top-4 left-4 glass px-3 py-1.5 rounded-full flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
                      <span className="text-xs text-white font-medium">Generated</span>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full h-full">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full h-full object-cover opacity-50"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <Image className="w-12 h-12 text-white/30 mx-auto mb-2" />
                        <p className="text-white/50 text-sm">Image ready for transformation</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Generation progress overlay */}
                {isGenerating && (
                  <div className="absolute inset-0 bg-dark-900/90 flex flex-col items-center justify-center">
                    <div className="relative w-32 h-32 mb-6">
                      <svg className="w-full h-full -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="rgba(255,255,255,0.1)"
                          strokeWidth="8"
                          fill="none"
                        />
                        <motion.circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="url(#gradient)"
                          strokeWidth="8"
                          fill="none"
                          strokeLinecap="round"
                          strokeDasharray={351.86}
                          animate={{ strokeDashoffset: 351.86 - (351.86 * generationProgress / 100) }}
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#6d28d9" />
                            <stop offset="100%" stopColor="#0e7490" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-white">{Math.round(generationProgress)}%</span>
                      </div>
                    </div>
                    <p className="text-white font-medium mb-2">Creating your video...</p>
                    <p className="text-white/50 text-sm">Applying realistic motion & physics</p>
                  </div>
                )}
              </div>
              
              {/* Action buttons */}
              {generatedVideo && (
                <div className="flex gap-3 mt-4">
                  <Button className="flex-1 btn-glass text-white">
                    <Download className="w-4 h-4 mr-2" />
                    Download MP4
                  </Button>
                  <Button className="flex-1 btn-neon text-white">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              )}
            </div>

            {/* Transformation Showcase */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4">
                The Magic of AI Video
              </h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-transparent flex items-center justify-center mx-auto mb-2">
                    <Image className="w-8 h-8 text-neon-purple" />
                  </div>
                  <p className="text-xs text-white/70">Upload Image</p>
                </div>
                <div className="text-center relative">
                  <motion.div
                    animate={{ x: [-5, 5, -5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute top-1/2 left-0 right-0 -translate-y-1/2"
                  >
                    <ChevronRight className="w-6 h-6 text-neon-cyan mx-auto" />
                  </motion.div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-cyan/20 to-transparent flex items-center justify-center mx-auto mb-2">
                    <Wand2 className="w-8 h-8 text-neon-cyan" />
                  </div>
                  <p className="text-xs text-white/70">AI Magic</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-green/20 to-transparent flex items-center justify-center mx-auto mb-2">
                    <Video className="w-8 h-8 text-neon-green" />
                  </div>
                  <p className="text-xs text-white/70">Get Video</p>
                </div>
              </div>
            </div>

            {/* Social Media Optimized */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-neon-yellow" />
                Optimized for Social Media
              </h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {["TikTok", "Instagram", "YouTube", "Twitter"].map((platform) => (
                  <div key={platform} className="glass p-3 rounded-xl text-center">
                    <p className="text-sm text-white font-medium">{platform}</p>
                    <p className="text-xs text-white/50">Ready</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 text-center"
        >
          <div className="glass-card rounded-2xl p-8 max-w-2xl mx-auto">
            <h3 className="font-heading text-2xl font-bold text-white mb-4">
              Ready to Create Amazing Videos?
            </h3>
            <p className="text-white/60 mb-6">
              Start with 5 free credits daily. Upgrade for unlimited access and premium features.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => setShowUpgradeModal(true)} className="btn-neon text-white px-8">
                <Crown className="w-5 h-5 mr-2" />
                Upgrade to Pro
              </Button>
              <Button variant="outline" className="btn-glass text-white px-8">
                View Pricing
              </Button>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Upgrade Modal */}
      <AnimatePresence>
        {showUpgradeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowUpgradeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card rounded-2xl p-6 sm:p-8 max-w-md w-full"
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-yellow to-orange-500 flex items-center justify-center mx-auto mb-4">
                  <Crown className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-heading text-2xl font-bold text-white mb-2">Upgrade to Pro</h3>
                <p className="text-white/60">Unlock unlimited video generation</p>
              </div>
              
              <div className="space-y-3 mb-6">
                {[
                  "Unlimited video generations",
                  "Up to 30 second videos",
                  "4K resolution export",
                  "Priority processing",
                  "No watermark",
                  "Commercial license"
                ].map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-neon-green/20 flex items-center justify-center">
                      <Check className="w-3 h-3 text-neon-green" />
                    </div>
                    <span className="text-white/80 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="glass p-4 rounded-xl mb-6 text-center">
                <p className="text-white/50 text-sm">Starting at</p>
                <p className="text-3xl font-bold text-white">$19<span className="text-lg text-white/50">/month</span></p>
              </div>
              
              <Button className="w-full btn-neon text-white py-4">
                Start Free Trial
              </Button>
              <p className="text-center text-xs text-white/40 mt-4">
                Credits reset in {credits.resetTime}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VideoGenerator;
