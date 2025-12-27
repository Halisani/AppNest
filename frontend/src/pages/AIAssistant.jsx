import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, ArrowLeft, Send, Upload, Download, 
  FileText, Image as ImageIcon, Globe, Code, Lightbulb,
  BookOpen, PenTool, Search, Trash2, Plus, Menu, X,
  ChevronDown, Copy, Check, Loader2, File, Bot,
  MessageSquare, Zap, Clock, Settings, History
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import CreditsDisplay from "../components/CreditsDisplay";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AIAssistant = ({ user }) => {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportContent, setExportContent] = useState("");
  const [exportTitle, setExportTitle] = useState("NestAI Document");

  const capabilities = [
    { icon: <PenTool className="w-5 h-5" />, title: "Creative Writing", desc: "Stories, books, articles, scripts" },
    { icon: <Code className="w-5 h-5" />, title: "Coding Expert", desc: "Any language, full solutions" },
    { icon: <Lightbulb className="w-5 h-5" />, title: "Complex Reasoning", desc: "Analysis & problem solving" },
    { icon: <FileText className="w-5 h-5" />, title: "Documents", desc: "PDF, Word, Excel export" },
  ];

  const quickPrompts = [
    { icon: <BookOpen className="w-4 h-4" />, text: "Write a chapter for my book about...", category: "writing" },
    { icon: <Code className="w-4 h-4" />, text: "Help me build a React component that...", category: "coding" },
    { icon: <FileText className="w-4 h-4" />, text: "Create a detailed business proposal for...", category: "document" },
    { icon: <Lightbulb className="w-4 h-4" />, text: "Analyze the pros and cons of...", category: "reasoning" },
    { icon: <PenTool className="w-4 h-4" />, text: "Write a compelling story about...", category: "creative" },
    { icon: <Search className="w-4 h-4" />, text: "Research and explain...", category: "research" },
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await fetch(`${API}/assistant/conversations`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      }
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
    }
  };

  const loadConversation = async (convId) => {
    try {
      const response = await fetch(`${API}/assistant/conversation/${convId}`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setConversationId(convId);
        setMessages(data.messages || []);
        setShowSidebar(false);
      }
    } catch (error) {
      toast.error("Failed to load conversation");
    }
  };

  const deleteConversation = async (convId) => {
    try {
      const response = await fetch(`${API}/assistant/conversation/${convId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (response.ok) {
        setConversations(prev => prev.filter(c => c.conversation_id !== convId));
        if (conversationId === convId) {
          startNewConversation();
        }
        toast.success("Conversation deleted");
      }
    } catch (error) {
      toast.error("Failed to delete conversation");
    }
  };

  const startNewConversation = () => {
    setConversationId(null);
    setMessages([]);
    setAttachments([]);
    setShowSidebar(false);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    
    for (const file of files) {
      if (file.size > 25 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 25MB)`);
        continue;
      }

      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(`${API}/assistant/upload`, {
          method: "POST",
          credentials: "include",
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setAttachments(prev => [...prev, {
            name: data.filename,
            type: data.type,
            content: data.content,
            isImage: data.is_image,
            size: data.size
          }]);
          toast.success(`${file.name} uploaded`);
        } else {
          toast.error(`Failed to upload ${file.name}`);
        }
      } catch (error) {
        toast.error(`Error uploading ${file.name}`);
      }
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const sendMessage = async () => {
    if (!message.trim() && attachments.length === 0) return;

    const userMessage = {
      role: "user",
      content: message,
      attachments: attachments.map(a => ({ name: a.name, type: a.type })),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setMessage("");
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch(`${API}/assistant/chat`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: message,
          conversation_id: conversationId,
          history: history,
          attachments: attachments.map(a => ({
            type: a.type,
            name: a.name,
            content: a.content
          })),
          web_search: webSearchEnabled
        }),
      });

      if (response.ok) {
        const data = await response.json();
        
        setMessages(prev => [...prev, {
          role: "assistant",
          content: data.response,
          timestamp: new Date().toISOString()
        }]);
        
        if (!conversationId) {
          setConversationId(data.conversation_id);
        }
        
        setAttachments([]);
        fetchConversations();
      } else {
        throw new Error("Failed to get response");
      }
    } catch (error) {
      toast.error("Failed to send message");
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text, index) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
    toast.success("Copied to clipboard");
  };

  const exportToFormat = async (format) => {
    try {
      const response = await fetch(`${API}/assistant/export`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: exportContent,
          format: format,
          title: exportTitle
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${exportTitle}.${format}`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(`Exported as ${format.toUpperCase()}`);
        setShowExportModal(false);
      } else {
        throw new Error("Export failed");
      }
    } catch (error) {
      toast.error("Failed to export document");
    }
  };

  const openExportModal = (content) => {
    setExportContent(content);
    setShowExportModal(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen mesh-gradient flex">
      {/* Sidebar for conversations */}
      <AnimatePresence>
        {showSidebar && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setShowSidebar(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="fixed left-0 top-0 bottom-0 w-72 glass-card z-50 flex flex-col"
            >
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg font-bold text-white">History</h2>
                  <button onClick={() => setShowSidebar(false)} className="text-white/50 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-4">
                <Button onClick={startNewConversation} className="w-full btn-neon text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  New Chat
                </Button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {conversations.map((conv) => (
                  <div
                    key={conv.conversation_id}
                    className={`group p-3 rounded-xl cursor-pointer transition-all ${
                      conversationId === conv.conversation_id
                        ? "bg-gradient-to-r from-neon-purple/30 to-neon-cyan/30"
                        : "hover:bg-white/5"
                    }`}
                    onClick={() => loadConversation(conv.conversation_id)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">
                          {conv.messages?.[0]?.content?.slice(0, 40) || "New conversation"}...
                        </p>
                        <p className="text-xs text-white/40 mt-1">
                          {new Date(conv.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteConversation(conv.conversation_id); }}
                        className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="glass px-4 sm:px-6 py-4 flex items-center justify-between safe-area-top">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => setShowSidebar(true)}
              className="btn-glass p-2 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate("/dashboard")}
              className="btn-glass p-2"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-cyan-500 to-blue-500 flex items-center justify-center shadow-glow-cyan animate-pulse-glow">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-heading text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  NestAI
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold">
                    FREE
                  </span>
                </h1>
                <p className="text-xs text-white/50 hidden sm:block">200K context • Unlimited • No limits</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={startNewConversation}
              className="btn-glass p-2 hidden sm:flex"
            >
              <Plus className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowSidebar(true)}
              className="btn-glass p-2 hidden lg:flex"
            >
              <History className="w-5 h-5" />
            </Button>
            <CreditsDisplay />
          </div>
        </header>

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl mx-auto">
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mx-auto mb-6">
                  <Bot className="w-10 h-10 text-emerald-400" />
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-4">
                  Welcome to NestAI
                </h2>
                <p className="text-white/60 max-w-lg mx-auto mb-8">
                  Your intelligent AI assistant with 200K context length, file uploads, 
                  document export, and no usage limits. Completely free.
                </p>

                {/* Capabilities */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                  {capabilities.map((cap, i) => (
                    <div key={i} className="glass p-4 rounded-xl text-center">
                      <div className="text-emerald-400 mb-2 flex justify-center">{cap.icon}</div>
                      <p className="text-sm text-white font-medium">{cap.title}</p>
                      <p className="text-xs text-white/50">{cap.desc}</p>
                    </div>
                  ))}
                </div>

                {/* Quick prompts */}
                <div className="space-y-2">
                  <p className="text-sm text-white/50 mb-3">Try asking...</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {quickPrompts.map((prompt, i) => (
                      <button
                        key={i}
                        onClick={() => setMessage(prompt.text)}
                        className="glass px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2"
                      >
                        {prompt.icon}
                        {prompt.text.slice(0, 30)}...
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-6">
                {messages.map((msg, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-4 ${msg.role === "user" ? "justify-end" : ""}`}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                    )}
                    
                    <div className={`max-w-[85%] ${msg.role === "user" ? "order-first" : ""}`}>
                      <div className={`rounded-2xl p-4 ${
                        msg.role === "user" 
                          ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white" 
                          : "glass"
                      }`}>
                        {msg.role === "assistant" ? (
                          <div className="prose prose-invert prose-sm max-w-none">
                            <ReactMarkdown
                              components={{
                                code({ node, inline, className, children, ...props }) {
                                  const match = /language-(\w+)/.exec(className || "");
                                  return !inline && match ? (
                                    <SyntaxHighlighter
                                      style={oneDark}
                                      language={match[1]}
                                      PreTag="div"
                                      className="rounded-lg !bg-dark-900"
                                      {...props}
                                    >
                                      {String(children).replace(/\n$/, "")}
                                    </SyntaxHighlighter>
                                  ) : (
                                    <code className="bg-white/10 px-1.5 py-0.5 rounded text-sm" {...props}>
                                      {children}
                                    </code>
                                  );
                                },
                              }}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        ) : (
                          <p className="text-white whitespace-pre-wrap">{msg.content}</p>
                        )}
                        
                        {msg.attachments?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {msg.attachments.map((att, i) => (
                              <span key={i} className="text-xs bg-white/10 px-2 py-1 rounded-full flex items-center gap-1">
                                <File className="w-3 h-3" />
                                {att.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {msg.role === "assistant" && (
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => copyToClipboard(msg.content, index)}
                            className="text-xs text-white/40 hover:text-white flex items-center gap-1 transition-colors"
                          >
                            {copiedIndex === index ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copiedIndex === index ? "Copied" : "Copy"}
                          </button>
                          <button
                            onClick={() => openExportModal(msg.content)}
                            className="text-xs text-white/40 hover:text-white flex items-center gap-1 transition-colors"
                          >
                            <Download className="w-3 h-3" />
                            Export
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-white">
                          {user?.name?.charAt(0) || "U"}
                        </span>
                      </div>
                    )}
                  </motion.div>
                ))}
                
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-4"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="glass rounded-2xl p-4">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                        <span className="text-white/70">NestAI is thinking...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input area */}
        <div className="p-4 sm:p-6 glass">
          <div className="max-w-4xl mx-auto">
            {/* Attachments preview */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {attachments.map((att, i) => (
                  <div key={i} className="glass px-3 py-2 rounded-xl flex items-center gap-2 text-sm">
                    {att.isImage ? <ImageIcon className="w-4 h-4 text-neon-cyan" /> : <FileText className="w-4 h-4 text-neon-purple" />}
                    <span className="text-white/70 truncate max-w-[150px]">{att.name}</span>
                    <button onClick={() => removeAttachment(i)} className="text-white/40 hover:text-red-400">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Web search toggle */}
            <div className="flex items-center gap-4 mb-3">
              <button
                onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs transition-all ${
                  webSearchEnabled 
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                    : "glass text-white/50 hover:text-white"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                Web Search {webSearchEnabled ? "ON" : "OFF"}
              </button>
              <span className="text-xs text-white/30">200K context • Unlimited usage</span>
            </div>
            
            {/* Input */}
            <div className="flex gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                multiple
                className="hidden"
                accept=".pdf,.docx,.doc,.txt,.md,.csv,.json,.py,.js,.html,.css,.xml,.yaml,.yml,image/*"
              />
              <Button
                variant="ghost"
                onClick={() => fileInputRef.current?.click()}
                className="btn-glass p-3"
              >
                <Upload className="w-5 h-5" />
              </Button>
              
              <div className="flex-1 relative">
                <Textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask NestAI anything... (Shift+Enter for new line)"
                  className="input-glass min-h-[56px] max-h-[200px] pr-12 resize-none"
                  rows={1}
                />
              </div>
              
              <Button
                onClick={sendMessage}
                disabled={isLoading || (!message.trim() && attachments.length === 0)}
                className="btn-neon p-3"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      <AnimatePresence>
        {showExportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowExportModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card rounded-2xl p-6 max-w-md w-full"
            >
              <h3 className="font-heading text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Download className="w-5 h-5 text-neon-cyan" />
                Export Document
              </h3>
              
              <div className="mb-4">
                <label className="text-sm text-white/70 block mb-2">Document Title</label>
                <input
                  type="text"
                  value={exportTitle}
                  onChange={(e) => setExportTitle(e.target.value)}
                  className="input-glass w-full"
                  placeholder="Enter title..."
                />
              </div>
              
              <div className="mb-6">
                <label className="text-sm text-white/70 block mb-2">Export Format</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { format: "pdf", label: "PDF", icon: "📄" },
                    { format: "docx", label: "Word", icon: "📝" },
                    { format: "xlsx", label: "Excel", icon: "📊" },
                    { format: "txt", label: "Text", icon: "📃" },
                    { format: "md", label: "Markdown", icon: "📋" },
                  ].map((opt) => (
                    <Button
                      key={opt.format}
                      onClick={() => exportToFormat(opt.format)}
                      className="btn-glass text-white justify-start"
                    >
                      <span className="mr-2">{opt.icon}</span>
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </div>
              
              <Button
                variant="ghost"
                onClick={() => setShowExportModal(false)}
                className="w-full btn-glass text-white"
              >
                Cancel
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIAssistant;
