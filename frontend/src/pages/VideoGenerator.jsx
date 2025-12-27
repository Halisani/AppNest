import { useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, ArrowLeft, Upload, Play, Download, 
  Wand2, Clock, Zap, Globe, Film, Image, 
  Camera, Video, Star, Check, Crown, RefreshCw,
  Palette, Settings, AlertCircle
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { useCredits } from "../context/CreditsContext";
import CreditsDisplay from "../components/CreditsDisplay";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const VideoGenerator = ({ user }) => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const { refreshCredits } = useCredits();
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState(12); // Max duration for best quality
  const [size, setSize] = useState("1792x1024"); // Cinematic widescreen
  const [model, setModel] = useState("sora-2"); // Best model
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStatus, setGenerationStatus] = useState("");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const features = [
    { icon: <Globe className="w-5 h-5" />, title: "Browser-Based", desc: "No downloads needed" },
    { icon: <Clock className="w-5 h-5" />, title: "Fast Generation", desc: "2-5 minutes" },
    { icon: <Film className="w-5 h-5" />, title: "Sora 2 Quality", desc: "Industry-leading AI" },
    { icon: <Zap className="w-5 h-5" />, title: "1000 Free Credits", desc: "Generous free tier" },
  ];

  const sizeOptions = [
    { value: "1792x1024", label: "Cinematic (16:9)", desc: "Best for YouTube/films" },
    { value: "1280x720", label: "HD Standard", desc: "Fast generation" },
    { value: "1024x1024", label: "Square", desc: "Instagram posts" },
    { value: "1024x1792", label: "Portrait (9:16)", desc: "TikTok/Reels" },
  ];

  const durationOptions = [
    { value: 4, label: "4 seconds", desc: "Quick clips" },
    { value: 8, label: "8 seconds", desc: "Standard length" },
    { value: 12, label: "12 seconds", desc: "Maximum quality" },
  ];

  const promptSuggestions = [
    "Camera slowly zooms in while subject looks at viewer with cinematic lighting",
    "Gentle breeze moves elements naturally, subtle camera movement, professional film quality",
    "Cinematic dolly shot with shallow depth of field and lens flare effects",
    "Dynamic motion with realistic physics, smooth camera tracking, 4K quality",
    "Slow motion with particle effects, volumetric lighting, and professional color grading",
    "Epic reveal shot with dramatic lighting and atmospheric effects"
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
        // Extract base64 data (remove data:image/xxx;base64, prefix)
        const base64Data = reader.result.split(',')[1];
        setImageBase64(base64Data);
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
        const base64Data = reader.result.split(',')[1];
        setImageBase64(base64Data);
        toast.success("Image uploaded successfully!");
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const generateVideo = async () => {
    if (!prompt.trim()) {
      toast.error("Please describe the video you want to create");
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    setGenerationStatus("Initializing Sora 2...");
    setGeneratedVideo(null);
    setVideoUrl(null);

    // Progress simulation (actual generation happens server-side)
    const progressInterval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 95) return prev;
        const increment = Math.random() * 8;
        return Math.min(prev + increment, 95);
      });
    }, 3000);

    const statusMessages = [
      "Initializing Sora 2...",
      "Analyzing prompt for cinematic quality...",
      "Generating motion paths...",
      "Rendering video frames...",
      "Applying realistic physics...",
      "Finalizing cinematic output..."
    ];

    let statusIndex = 0;
    const statusInterval = setInterval(() => {
      statusIndex = (statusIndex + 1) % statusMessages.length;
      setGenerationStatus(statusMessages[statusIndex]);
    }, 15000);

    try {
      const response = await fetch(`${API}/ai/generate-video`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt,
          image_base64: imageBase64 || null,
          duration: duration,
          size: size,
          model: model
        }),
      });

      clearInterval(progressInterval);
      clearInterval(statusInterval);

      // Try to parse response - handle both JSON and non-JSON responses
      let data;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = { detail: text || "Server error" };
      }

      if (!response.ok) {
        // Handle specific error codes
        if (response.status === 402) {
          toast.error("⚠️ Insufficient balance for video generation. Please add credits to your Emergent account.", {
            duration: 8000,
          });
          setGenerationProgress(0);
          setGenerationStatus("Insufficient balance");
          setIsGenerating(false);
          refreshCredits();
          return;
        } else if (response.status === 429) {
          toast.error("Rate limit exceeded. Please try again in a few minutes.");
          setGenerationProgress(0);
          setGenerationStatus("");
          setIsGenerating(false);
          return;
        }
        
        const errorMsg = data.detail || "Video generation failed";
        if (errorMsg.includes("insufficient") || errorMsg.includes("balance") || errorMsg.includes("Budget")) {
          toast.error("⚠️ Service temporarily unavailable. Please try again later.");
        } else {
          toast.error(errorMsg);
        }
        setGenerationProgress(0);
        setGenerationStatus("");
        setIsGenerating(false);
        return;
      }
      
      if (data.success && data.video_base64) {
        setGenerationProgress(100);
        setGenerationStatus("Video ready!");
        
        // Create blob URL from base64
        const videoBlob = base64ToBlob(data.video_base64, "video/mp4");
        const url = URL.createObjectURL(videoBlob);
        setVideoUrl(url);
        setGeneratedVideo(data);
        refreshCredits();
        
        toast.success("🎬 Video generated successfully with Sora 2!");
      } else {
        throw new Error(data.detail || "No video data received");
      }
    } catch (error) {
      clearInterval(progressInterval);
      clearInterval(statusInterval);
      setGenerationProgress(0);
      setGenerationStatus("");
      console.error("Video generation error:", error);
      
      // Show user-friendly error message
      const errorMsg = error.message || "Failed to generate video";
      if (errorMsg.includes("insufficient") || errorMsg.includes("balance")) {
        toast.error("⚠️ Insufficient balance. Please add credits to your Emergent account.");
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // Convert base64 to Blob
  const base64ToBlob = (base64, mimeType) => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  const downloadVideo = () => {
    if (videoUrl) {
      const a = document.createElement('a');
      a.href = videoUrl;
      a.download = `sora2_video_${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Video downloading...");
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const resetGenerator = () => {
    setUploadedImage(null);
    setImagePreview(null);
    setImageBase64(null);
    setPrompt("");
    setGeneratedVideo(null);
    setVideoUrl(null);
    setGenerationProgress(0);
    setGenerationStatus("");
    setIsPlaying(false);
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
                <h1 className="font-heading text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  AI Video Studio
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold">
                    SORA 2
                  </span>
                </h1>
                <p className="text-xs text-white/50 hidden sm:block">Powered by OpenAI Sora 2 • {CREDIT_COSTS.video_generation} credits per video</p>
              </div>
            </div>
          </div>
          
          {/* Credits display */}
          <div className="flex items-center gap-3">
            <CreditsDisplay />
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
            <span className="text-sm text-white/70">Powered by OpenAI Sora 2</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Create Cinematic Videos
            <span className="block neon-text">With AI Magic</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-sm sm:text-base">
            Transform your ideas into stunning videos with realistic motion, cinematic lighting, 
            and professional quality. Up to 12 seconds of pure AI-generated cinematic content.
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
          {/* Left Panel - Settings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Optional Image Upload */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Image className="w-5 h-5 text-neon-purple" />
                Reference Image (Optional)
              </h3>
              <p className="text-sm text-white/50 mb-4">Upload an image to guide the video style</p>
              
              {!imagePreview ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  className="relative border-2 border-dashed border-white/10 rounded-2xl p-6 text-center hover:border-neon-cyan/50 transition-colors cursor-pointer group"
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
                    className="w-14 h-14 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 flex items-center justify-center mx-auto mb-3"
                  >
                    <Upload className="w-7 h-7 text-neon-purple" />
                  </motion.div>
                  <p className="text-white font-medium mb-1">Drag & drop or click</p>
                  <p className="text-white/50 text-xs">PNG, JPG up to 10MB</p>
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden">
                  <img 
                    src={imagePreview} 
                    alt="Uploaded" 
                    className="w-full h-40 object-cover"
                  />
                  <button
                    onClick={() => { setUploadedImage(null); setImagePreview(null); setImageBase64(null); }}
                    className="absolute top-2 right-2 glass p-2 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}
            </div>

            {/* Prompt */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-neon-cyan" />
                Describe Your Video
              </h3>
              
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the scene, motion, camera movement, lighting... Example: A majestic eagle soaring through misty mountains at golden hour, cinematic camera tracking, volumetric fog, 4K quality"
                className="input-glass min-h-[120px] mb-4"
              />
              
              <div className="space-y-2">
                <p className="text-xs text-white/50 mb-2">Quick suggestions:</p>
                <div className="flex flex-wrap gap-2">
                  {promptSuggestions.slice(0, 3).map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => setPrompt(suggestion)}
                      className="text-xs glass px-3 py-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      {suggestion.slice(0, 40)}...
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Video Settings */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-neon-purple" />
                Video Settings
              </h3>
              
              <div className="space-y-5">
                {/* Duration */}
                <div>
                  <label className="text-sm text-white/70 mb-3 block">Duration</label>
                  <div className="grid grid-cols-3 gap-2">
                    {durationOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setDuration(opt.value)}
                        className={`p-3 rounded-xl text-center transition-all ${
                          duration === opt.value
                            ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple"
                            : "glass text-white/70 hover:text-white"
                        }`}
                      >
                        <p className="font-bold text-sm">{opt.label}</p>
                        <p className="text-xs opacity-70">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size/Aspect Ratio */}
                <div>
                  <label className="text-sm text-white/70 mb-3 block">Aspect Ratio</label>
                  <div className="grid grid-cols-2 gap-2">
                    {sizeOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setSize(opt.value)}
                        className={`p-3 rounded-xl text-left transition-all ${
                          size === opt.value
                            ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple"
                            : "glass text-white/70 hover:text-white"
                        }`}
                      >
                        <p className="font-bold text-sm">{opt.label}</p>
                        <p className="text-xs opacity-70">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Model Selection */}
                <div>
                  <label className="text-sm text-white/70 mb-3 block">Quality Model</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setModel("sora-2")}
                      className={`p-3 rounded-xl text-left transition-all ${
                        model === "sora-2"
                          ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple"
                          : "glass text-white/70 hover:text-white"
                      }`}
                    >
                      <p className="font-bold text-sm">Sora 2</p>
                      <p className="text-xs opacity-70">Fast & quality</p>
                    </button>
                    <button
                      onClick={() => setModel("sora-2-pro")}
                      className={`p-3 rounded-xl text-left transition-all relative ${
                        model === "sora-2-pro"
                          ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple"
                          : "glass text-white/70 hover:text-white"
                      }`}
                    >
                      <span className="absolute -top-1 -right-1 text-[8px] px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold">
                        PRO
                      </span>
                      <p className="font-bold text-sm">Sora 2 Pro</p>
                      <p className="text-xs opacity-70">Maximum quality</p>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={generateVideo}
              disabled={isGenerating || !prompt.trim()}
              className="w-full btn-neon text-white py-6 text-lg font-bold"
            >
              {isGenerating ? (
                <span className="flex items-center gap-3">
                  <div className="spinner-neon h-5 w-5 border-2"></div>
                  {generationStatus || "Generating..."}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Generate Video with Sora 2
                </span>
              )}
            </Button>

            {isGenerating && (
              <div className="glass p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-neon-yellow" />
                  <span className="text-sm text-white/70">Generation takes 2-5 minutes</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-neon-purple to-neon-cyan"
                    initial={{ width: 0 }}
                    animate={{ width: `${generationProgress}%` }}
                  />
                </div>
                <p className="text-xs text-white/50 mt-2 text-center">{Math.round(generationProgress)}% complete</p>
              </div>
            )}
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
                Video Preview
              </h3>
              
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-dark-800">
                {!videoUrl && !isGenerating ? (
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
                    <p className="text-white/20 text-xs mt-1">Powered by Sora 2</p>
                  </div>
                ) : videoUrl ? (
                  <div className="relative w-full h-full">
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      className="w-full h-full object-contain bg-black"
                      loop
                      playsInline
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    />
                    
                    {/* Play/Pause overlay */}
                    <div 
                      className="absolute inset-0 flex items-center justify-center cursor-pointer"
                      onClick={togglePlayPause}
                    >
                      <AnimatePresence>
                        {!isPlaying && (
                          <motion.button
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                          >
                            <Play className="w-8 h-8 text-white ml-1" />
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    {/* Video info badge */}
                    <div className="absolute top-4 left-4 glass px-3 py-1.5 rounded-full flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
                      <span className="text-xs text-white font-medium">Sora 2 • {duration}s • {size}</span>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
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
                    <p className="text-white font-medium mb-2">{generationStatus}</p>
                    <p className="text-white/50 text-sm">Using Sora 2 {model === "sora-2-pro" ? "Pro" : ""}</p>
                  </div>
                )}
              </div>
              
              {/* Action buttons */}
              {videoUrl && (
                <div className="flex gap-3 mt-4">
                  <Button onClick={downloadVideo} className="flex-1 btn-glass text-white">
                    <Download className="w-4 h-4 mr-2" />
                    Download MP4
                  </Button>
                  <Button onClick={resetGenerator} className="flex-1 btn-neon text-white">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Create New
                  </Button>
                </div>
              )}
            </div>

            {/* Sora 2 Info */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-neon-yellow" />
                About Sora 2
              </h3>
              <p className="text-white/60 text-sm mb-4">
                Sora 2 is OpenAI state-of-the-art video generation model, capable of creating 
                realistic and imaginative scenes from text descriptions with industry-leading quality.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="glass p-3 rounded-xl">
                  <p className="text-xs text-white/50 mb-1">Resolution</p>
                  <p className="text-sm text-white font-medium">Up to 1792x1024</p>
                </div>
                <div className="glass p-3 rounded-xl">
                  <p className="text-xs text-white/50 mb-1">Duration</p>
                  <p className="text-sm text-white font-medium">Up to 12 seconds</p>
                </div>
                <div className="glass p-3 rounded-xl">
                  <p className="text-xs text-white/50 mb-1">Quality</p>
                  <p className="text-sm text-white font-medium">Cinematic 4K</p>
                </div>
                <div className="glass p-3 rounded-xl">
                  <p className="text-xs text-white/50 mb-1">Physics</p>
                  <p className="text-sm text-white font-medium">Realistic</p>
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-white mb-4">
                Perfect For
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {["TikTok", "Instagram", "YouTube", "Twitter"].map((platform) => (
                  <div key={platform} className="glass p-3 rounded-xl text-center">
                    <p className="text-sm text-white font-medium">{platform}</p>
                    <p className="text-xs text-neon-green">Ready</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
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
                <p className="text-white/60">Unlock unlimited Sora 2 Pro video generation</p>
              </div>
              
              <div className="space-y-3 mb-6">
                {[
                  "Unlimited video generations",
                  "Sora 2 Pro model access",
                  "Extended 20+ second videos",
                  "4K resolution export",
                  "Priority processing",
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
                <p className="text-3xl font-bold text-white">$29<span className="text-lg text-white/50">/month</span></p>
              </div>
              
              <Button className="w-full btn-neon text-white py-4" onClick={() => setShowUpgradeModal(false)}>
                Start Free Trial
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VideoGenerator;
