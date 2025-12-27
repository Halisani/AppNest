import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Sparkles, ArrowLeft, Wand2, Image, Upload, Download, 
  Loader2, RefreshCw, Palette, X, Zap
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { useCredits, CREDIT_COSTS } from "../context/CreditsContext";
import CreditsDisplay from "../components/CreditsDisplay";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const styleOptions = [
  { value: "modern", label: "Modern", gradient: "from-neon-purple to-neon-cyan" },
  { value: "playful", label: "Playful", gradient: "from-neon-cyan to-neon-blue" },
  { value: "minimal", label: "Minimal", gradient: "from-neon-blue to-neon-cyan" },
  { value: "vibrant", label: "Vibrant", gradient: "from-neon-cyan to-neon-green" },
  { value: "professional", label: "Pro", gradient: "from-neon-green to-neon-yellow" },
];

const ImageGenerator = ({ user }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { credits, useCredits: deductCredits, hasEnoughCredits } = useCredits();
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("modern");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [mode, setMode] = useState("generate");

  const generateImage = async () => {
    if (!prompt.trim()) {
      toast.error("Please describe your image");
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const endpoint = mode === "edit" ? `${API}/ai/edit-image` : `${API}/ai/generate-image`;
      const body = mode === "edit" 
        ? { prompt, image_base64: uploadedImage }
        : { prompt, style };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body)
      });

      // Try to parse response as JSON
      let data;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(text || "Server error");
      }

      if (response.ok && data.full_image) {
        setGeneratedImage(`data:${data.mime_type};base64,${data.full_image}`);
        toast.success("Image generated!");
        refreshCredits();
      } else {
        throw new Error(data.detail || "Generation failed");
      }
    } catch (error) {
      console.error("Image generation error:", error);
      const errorMsg = error.message || "Failed to generate image";
      if (errorMsg.includes("Budget") || errorMsg.includes("budget")) {
        toast.error("Service temporarily unavailable. Please try again later.");
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1];
        setUploadedImage(base64);
        setMode("edit");
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadImage = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = 'appnest-generated-image.png';
      link.click();
      toast.success("Image downloaded!");
    }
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
              data-testid="back-btn"
              className="btn-glass p-2 sm:px-4"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-heading text-xl sm:text-2xl font-bold text-white">AI Image Generator</h1>
              <p className="text-xs sm:text-sm text-white/50 hidden sm:block">{CREDIT_COSTS.image_generation} credits per image</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CreditsDisplay />
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-glow-cyan">
              <Image className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </header>

      <main className="container-responsive pt-24 sm:pt-28 pb-8 relative">
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left - Input */}
          <div className="space-y-4 sm:space-y-6">
            {/* Mode tabs */}
            <div className="flex gap-2">
              <button
                onClick={() => { setMode("generate"); setUploadedImage(null); }}
                data-testid="mode-generate"
                className={`flex-1 py-3 rounded-xl font-bold transition-all tap-target ${
                  mode === "generate" 
                    ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple" 
                    : "glass text-white/70 hover:text-white"
                }`}
              >
                <Wand2 className="w-5 h-5 inline mr-2" />
                <span className="hidden sm:inline">Generate</span> New
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                data-testid="mode-edit"
                className={`flex-1 py-3 rounded-xl font-bold transition-all tap-target ${
                  mode === "edit" 
                    ? "bg-gradient-to-r from-neon-cyan to-neon-blue text-white shadow-glow-cyan" 
                    : "glass text-white/70 hover:text-white"
                }`}
              >
                <Upload className="w-5 h-5 inline mr-2" />
                <span className="hidden sm:inline">Edit</span> Image
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* Uploaded image preview */}
            {uploadedImage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative"
              >
                <div className="glass-card p-2 rounded-2xl">
                  <img
                    src={`data:image/png;base64,${uploadedImage}`}
                    alt="Uploaded"
                    className="w-full h-40 sm:h-48 object-cover rounded-xl"
                  />
                  <button
                    onClick={() => { setUploadedImage(null); setMode("generate"); }}
                    className="absolute top-4 right-4 w-8 h-8 bg-red-500/80 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-white/50 mt-2 text-center">
                  Describe how you want to transform this image
                </p>
              </motion.div>
            )}

            {/* Prompt input */}
            <div className="glass-card p-4 sm:p-6 rounded-2xl">
              <label className="block font-bold text-white mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-neon-purple" />
                Describe your image
              </label>
              <Textarea
                placeholder={mode === "edit" 
                  ? "Turn this into a watercolor painting..." 
                  : "A modern app icon with a colorful rocket..."}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                data-testid="image-prompt"
                className="input-glass min-h-[100px] sm:min-h-[120px] mb-4"
              />

              {/* Style selector (only for generate mode) */}
              {mode === "generate" && (
                <div className="mb-4">
                  <label className="block font-bold text-white mb-3 flex items-center gap-2">
                    <Palette className="w-5 h-5 text-neon-cyan" />
                    Style
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {styleOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setStyle(option.value)}
                        data-testid={`style-${option.value}`}
                        className={`px-3 sm:px-4 py-2 rounded-xl font-medium transition-all tap-target text-sm sm:text-base ${
                          style === option.value
                            ? `bg-gradient-to-r ${option.gradient} text-white shadow-glow-purple`
                            : "glass text-white/70 hover:text-white"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <Button
                onClick={generateImage}
                disabled={isGenerating || !prompt.trim()}
                data-testid="generate-image-btn"
                className="w-full btn-neon text-white py-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5 mr-2" />
                    Generate Image
                  </>
                )}
              </Button>
            </div>

            {/* Tips */}
            <div className="glass-card p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-neon-purple/10 to-neon-cyan/10">
              <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-neon-yellow" />
                Tips for great results
              </h3>
              <ul className="text-sm text-white/60 space-y-1">
                <li>• Be specific about colors and styles</li>
                <li>• Mention the intended use (app icon, background)</li>
                <li>• Include mood words (vibrant, calm, professional)</li>
              </ul>
            </div>
          </div>

          {/* Right - Result */}
          <div>
            <div className="glass-card min-h-[350px] sm:min-h-[400px] flex flex-col p-4 sm:p-6 rounded-2xl">
              {isGenerating ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 flex items-center justify-center">
                      <Loader2 className="w-10 h-10 text-neon-purple animate-spin" />
                    </div>
                    <div className="pulse-ring border-2 border-neon-purple rounded-full" />
                  </div>
                  <p className="font-bold text-white mt-6 mb-2">Creating your image...</p>
                  <p className="text-sm text-white/50">This may take a moment</p>
                </div>
              ) : generatedImage ? (
                <>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex-1"
                  >
                    <img
                      src={generatedImage}
                      alt="Generated"
                      data-testid="generated-image"
                      className="w-full h-auto rounded-xl shadow-lg"
                    />
                  </motion.div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={downloadImage}
                      data-testid="download-image-btn"
                      className="flex-1 bg-gradient-to-r from-neon-green to-neon-cyan text-white font-bold rounded-xl hover:shadow-glow-cyan transition-shadow"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      onClick={generateImage}
                      variant="outline"
                      data-testid="regenerate-btn"
                      className="flex-1 btn-glass text-white"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Regenerate
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-neon-cyan/20 to-neon-purple/20 flex items-center justify-center mb-4">
                    <Image className="w-12 h-12 text-neon-cyan/50" />
                  </div>
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-white mb-2">
                    Your image will appear here
                  </h3>
                  <p className="text-white/50 text-sm max-w-xs">
                    Describe what you want to create and click Generate
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ImageGenerator;
