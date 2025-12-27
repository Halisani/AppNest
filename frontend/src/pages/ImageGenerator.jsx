import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Sparkles, ArrowLeft, Wand2, Image, Upload, Download, 
  Loader2, RefreshCw, Palette, X 
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const styleOptions = [
  { value: "modern", label: "Modern", color: "bg-brand-purple" },
  { value: "playful", label: "Playful", color: "bg-brand-pink" },
  { value: "minimal", label: "Minimal", color: "bg-brand-green" },
  { value: "vibrant", label: "Vibrant", color: "bg-brand-yellow" },
  { value: "professional", label: "Professional", color: "bg-brand-blue" },
];

const ImageGenerator = ({ user }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("modern");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [mode, setMode] = useState("generate"); // generate or edit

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

      if (response.ok) {
        const data = await response.json();
        setGeneratedImage(`data:${data.mime_type};base64,${data.full_image}`);
        toast.success("Image generated!");
      } else {
        throw new Error("Generation failed");
      }
    } catch (error) {
      toast.error("Failed to generate image. Try again.");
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

  const clearAll = () => {
    setGeneratedImage(null);
    setUploadedImage(null);
    setPrompt("");
    setMode("generate");
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white border-b-2 border-ink px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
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
              <h1 className="font-fredoka text-2xl font-bold text-ink">AI Image Generator</h1>
              <p className="text-sm text-ink/60">Create stunning visuals with AI</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-brand-pink rounded-xl border-2 border-ink shadow-hard-sm flex items-center justify-center">
              <Image className="w-5 h-5 text-white" />
            </div>
            <span className="font-fredoka text-xl font-bold text-ink">AppNest</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left - Input */}
          <div className="space-y-6">
            {/* Mode tabs */}
            <div className="flex gap-2">
              <button
                onClick={() => { setMode("generate"); setUploadedImage(null); }}
                data-testid="mode-generate"
                className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${
                  mode === "generate" 
                    ? "bg-brand-purple text-white border-ink shadow-hard-sm" 
                    : "bg-white text-ink border-ink hover:bg-gray-50"
                }`}
              >
                <Wand2 className="w-5 h-5 inline mr-2" />
                Generate New
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                data-testid="mode-edit"
                className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${
                  mode === "edit" 
                    ? "bg-brand-pink text-white border-ink shadow-hard-sm" 
                    : "bg-white text-ink border-ink hover:bg-gray-50"
                }`}
              >
                <Upload className="w-5 h-5 inline mr-2" />
                Edit Image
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
                <div className="card-hard p-2">
                  <img
                    src={`data:image/png;base64,${uploadedImage}`}
                    alt="Uploaded"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => { setUploadedImage(null); setMode("generate"); }}
                    className="absolute top-4 right-4 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-ink/60 mt-2 text-center">
                  Describe how you want to transform this image
                </p>
              </motion.div>
            )}

            {/* Prompt input */}
            <div className="card-hard">
              <label className="block font-bold text-ink mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-purple" />
                Describe your image
              </label>
              <Textarea
                placeholder={mode === "edit" 
                  ? "Turn this into a watercolor painting..." 
                  : "A modern app icon with a colorful rocket..."}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                data-testid="image-prompt"
                className="border-2 border-ink rounded-lg min-h-[120px] mb-4"
              />

              {/* Style selector (only for generate mode) */}
              {mode === "generate" && (
                <div className="mb-4">
                  <label className="block font-bold text-ink mb-3 flex items-center gap-2">
                    <Palette className="w-5 h-5 text-brand-pink" />
                    Style
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {styleOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setStyle(option.value)}
                        data-testid={`style-${option.value}`}
                        className={`px-4 py-2 rounded-full font-medium border-2 transition-all ${
                          style === option.value
                            ? `${option.color} text-white border-ink shadow-hard-sm`
                            : "bg-white text-ink border-ink hover:bg-gray-50"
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
                className="w-full bg-brand-purple text-white border-2 border-ink rounded-xl py-4 font-bold hover:-translate-y-1 hover:shadow-hard transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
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
            <div className="card-hard bg-pastel-yellow">
              <h3 className="font-bold text-ink mb-2">Tips for great results:</h3>
              <ul className="text-sm text-ink/70 space-y-1">
                <li>• Be specific about colors and styles</li>
                <li>• Mention the intended use (app icon, background, etc.)</li>
                <li>• Include mood words (vibrant, calm, professional)</li>
              </ul>
            </div>
          </div>

          {/* Right - Result */}
          <div>
            <div className="card-hard min-h-[400px] flex flex-col">
              {isGenerating ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="w-20 h-20 bg-pastel-purple rounded-2xl flex items-center justify-center mb-4">
                    <Loader2 className="w-10 h-10 text-brand-purple animate-spin" />
                  </div>
                  <p className="font-bold text-ink mb-2">Creating your image...</p>
                  <p className="text-sm text-ink/60">This may take a moment</p>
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
                      className="w-full h-auto rounded-lg border-2 border-ink"
                    />
                  </motion.div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={downloadImage}
                      data-testid="download-image-btn"
                      className="flex-1 bg-brand-green text-ink border-2 border-ink rounded-xl font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      onClick={generateImage}
                      variant="outline"
                      data-testid="regenerate-btn"
                      className="flex-1 border-2 border-ink rounded-xl font-bold hover:-translate-y-1 hover:shadow-hard transition-all"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Regenerate
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-24 h-24 bg-pastel-pink rounded-2xl flex items-center justify-center mb-4">
                    <Image className="w-12 h-12 text-brand-pink" />
                  </div>
                  <h3 className="font-fredoka text-xl font-bold text-ink mb-2">
                    Your image will appear here
                  </h3>
                  <p className="text-ink/60 text-sm max-w-xs">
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
