"use client";

import { useState, useRef, useCallback, useEffect } from "react";

const STYLES = [
  { id: "photorealistic", label: "Photorealistic", color: "#1a1a2e" },
  { id: "cinematic", label: "Cinematic", color: "#16213e" },
  { id: "anime", label: "Anime", color: "#0f3460" },
  { id: "oil_painting", label: "Oil Painting", color: "#533483" },
  { id: "watercolor", label: "Watercolor", color: "#e94560" },
  { id: "sketch", label: "Sketch", color: "#2d4059" },
  { id: "3d_render", label: "3D Render", color: "#1b4332" },
  { id: "pixel_art", label: "Pixel Art", color: "#6b2d8b" },
];

const MODELS = [
  "Flux Pro 1.1",
  "Flux Dev",
  "DALL·E 3",
  "Stable Diffusion XL",
  "Midjourney v6",
];

const PROMPT_HISTORY = [
  "A surreal forest with glowing mushrooms at twilight",
  "Cyberpunk cityscape in neon rain, ultra-detailed",
  "Portrait of a warrior goddess, golden armor, dramatic lighting",
];

interface DraggablePanelProps {
  id: string;
  title: string;
  children: React.ReactNode;
  defaultX: number;
  defaultY: number;
  defaultW?: number;
  onClose: () => void;
  collapsed: boolean;
  onToggle: () => void;
  style?: React.CSSProperties;
}

function DraggablePanel({
  id,
  title,
  children,
  defaultX,
  defaultY,
  defaultW = 280,
  onClose,
  collapsed,
  onToggle,
  style = {},
}: DraggablePanelProps) {
  const [pos, setPos] = useState({ x: defaultX, y: defaultY });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (
        (e.target as HTMLElement).closest(
          "button, input, select, textarea, [data-no-drag]",
        )
      )
        return;
      setIsDragging(true);
      dragOffset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
      e.preventDefault();
    },
    [pos],
  );

  useEffect(() => {
    if (!isDragging) return;
    const move = (e: MouseEvent) =>
      setPos({
        x: e.clientX - dragOffset.current.x,
        y: e.clientY - dragOffset.current.y,
      });
    const up = () => setIsDragging(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, [isDragging]);

  return (
    <div
      ref={panelRef}
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        width: defaultW,
        zIndex: 100,
        background: "rgba(13,13,20,0.96)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 12,
        backdropFilter: "blur(20px)",
        boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
        cursor: isDragging ? "grabbing" : "default",
        userSelect: "none",
        transition: isDragging ? "none" : "box-shadow 0.2s",
        ...style,
      }}
    >
      <div
        onMouseDown={onMouseDown}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px",
          borderBottom: collapsed ? "none" : "1px solid rgba(255,255,255,0.06)",
          cursor: "grab",
          borderRadius: collapsed ? 12 : "12px 12px 0 0",
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
            color: "rgba(255,255,255,0.5)",
            textTransform: "uppercase",
          }}
        >
          {title}
        </span>
        <div style={{ display: "flex", gap: 4 }}>
          <button
            onClick={onToggle}
            style={{
              background: "none",
              border: "none",
              color: "rgba(255,255,255,0.3)",
              cursor: "pointer",
              padding: "2px 6px",
              borderRadius: 4,
              fontSize: 14,
              lineHeight: 1,
            }}
          >
            {collapsed ? "+" : "−"}
          </button>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "rgba(255,255,255,0.3)",
              cursor: "pointer",
              padding: "2px 6px",
              borderRadius: 4,
              fontSize: 14,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>
      </div>
      {!collapsed && (
        <div style={{ padding: "12px 14px 14px" }}>{children}</div>
      )}
    </div>
  );
}

interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
}: SliderProps) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 6,
        }}
      >
        <span
          style={{
            fontSize: 11,
            color: "rgba(255,255,255,0.45)",
            letterSpacing: "0.05em",
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontSize: 11,
            color: "rgba(255,255,255,0.7)",
            fontWeight: 600,
            fontFamily: "monospace",
          }}
        >
          {value}
          {unit}
        </span>
      </div>
      <div style={{ position: "relative", height: 4 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(255,255,255,0.08)",
            borderRadius: 2,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            height: "100%",
            width: `${((value - min) / (max - min)) * 100}%`,
            background: "linear-gradient(90deg,#7c3aed,#a855f7)",
            borderRadius: 2,
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            opacity: 0,
            cursor: "pointer",
            margin: 0,
            height: "100%",
          }}
        />
      </div>
    </div>
  );
}

interface TagProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function Tag({ label, active, onClick }: TagProps) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? "rgba(124,58,237,0.3)" : "rgba(255,255,255,0.05)",
        border: active
          ? "1px solid rgba(124,58,237,0.6)"
          : "1px solid rgba(255,255,255,0.08)",
        color: active ? "#c4b5fd" : "rgba(255,255,255,0.45)",
        borderRadius: 6,
        padding: "4px 10px",
        fontSize: 11,
        cursor: "pointer",
        fontWeight: active ? 600 : 400,
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
        transition: "all 0.15s",
      }}
    >
      {label}
    </button>
  );
}

interface HistoryEntry {
  image: string;
  prompt: string;
  style: string;
  result: any;
  timestamp: number;
}

export default function AIWorkspace() {
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [selectedStyle, setSelectedStyle] = useState("photorealistic");
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [quality, setQuality] = useState(85);
  const [steps, setSteps] = useState(30);
  const [guidance, setGuidance] = useState(7);
  const [randomness, setRandomness] = useState(42);
  const [refStrength, setRefStrength] = useState(70);
  const [zoom, setZoom] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [sharpness, setSharpness] = useState(0);
  const [blur, setBlur] = useState(0);
  const [hue, setHue] = useState(0);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [showNegative, setShowNegative] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [panelVis, setPanelVis] = useState({
    settings: true,
    editor: true,
    history: true,
    advanced: true,
  });
  const [panelCollapsed, setPanelCollapsed] = useState({
    settings: false,
    editor: false,
    history: false,
    advanced: false,
  });
  const [uiVisible, setUiVisible] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeTool, setActiveTool] = useState("select");
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef<{ x: number; y: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [aspectRatio, setAspectRatio] = useState("1:1");

  const ASPECT_RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:2"];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        e.preventDefault();
        setUiVisible((v) => !v);
      }
      if (e.key === "f" || e.key === "F") setFullscreen((v) => !v);
      if ((e.metaKey || e.ctrlKey) && e.key === "z") handleUndo();
      if (
        (e.metaKey || e.ctrlKey) &&
        (e.key === "y" || (e.shiftKey && e.key === "z"))
      )
        handleRedo();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [history, historyIndex]);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setGenerationProgress(0);
    const interval = setInterval(() => {
      setGenerationProgress((p) => {
        if (p >= 95) {
          clearInterval(interval);
          return 95;
        }
        return p + Math.random() * 8;
      });
    }, 200);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `You are an AI image generation system. The user wants to generate an image with these settings:
Prompt: "${prompt}"
Negative prompt: "${negativePrompt}"
Style: ${selectedStyle}
Quality: ${quality}%
Steps: ${steps}
Guidance scale: ${guidance}
Randomness seed: ${randomness}
Aspect ratio: ${aspectRatio}

Respond with a JSON object (no markdown, just JSON) with these fields:
{
  "success": true,
  "description": "A vivid 2-3 sentence description of the generated image",
  "tags": ["tag1", "tag2", "tag3"],
  "mood": "descriptive mood word",
  "color_palette": ["#hex1", "#hex2", "#hex3", "#hex4"]
}`,
            },
          ],
        }),
      });
      const data = await response.json();
      const text = data.content?.[0]?.text || "{}";
      let result;
      try {
        result = JSON.parse(text.replace(/```json|```/g, "").trim());
      } catch {
        result = {
          success: true,
          description: "A beautiful AI-generated image based on your prompt.",
          tags: ["art", "ai"],
          mood: "ethereal",
          color_palette: ["#7c3aed", "#a855f7", "#1e1b4b", "#0f172a"],
        };
      }

      clearInterval(interval);
      setGenerationProgress(100);

      const svgImg = createSVGPlaceholder(result, prompt);
      const newEntry = {
        image: svgImg,
        prompt,
        style: selectedStyle,
        result,
        timestamp: Date.now(),
      };
      setGeneratedImage(svgImg);
      const newHistory = [...history.slice(0, historyIndex + 1), newEntry];
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    } catch (err) {
      clearInterval(interval);
      const svgImg = createSVGPlaceholder(
        {
          description: "Generated image",
          mood: "creative",
          color_palette: ["#7c3aed", "#4c1d95"],
        },
        prompt,
      );
      setGeneratedImage(svgImg);
    }
    setTimeout(() => {
      setIsGenerating(false);
      setGenerationProgress(0);
    }, 500);
  };

  function createSVGPlaceholder(result: any, promptText: string) {
    const colors = result.color_palette || [
      "#7c3aed",
      "#4c1d95",
      "#1e1b4b",
      "#0f172a",
    ];
    const c1 = colors[0] || "#7c3aed",
      c2 = colors[1] || "#4c1d95",
      c3 = colors[2] || "#1e1b4b",
      c4 = colors[3] || "#0f172a";
    const mood = result.mood || "ethereal";
    const desc = result.description || promptText;
    const enc = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    const words = desc.split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
      if ((cur + " " + w).length > 38) {
        lines.push(cur.trim());
        cur = w;
      } else cur += " " + w;
    }
    if (cur) lines.push(cur.trim());
    const linesSVG = lines
      .slice(0, 4)
      .map(
        (l, i) =>
          `<text x="400" y="${340 + i * 22}" text-anchor="middle" fill="rgba(255,255,255,0.7)" font-size="14" font-family="Georgia,serif">${enc(l)}</text>`,
      )
      .join("");
    return `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><radialGradient id="bg" cx="40%" cy="35%"><stop offset="0%" stop-color="${c1}"/><stop offset="50%" stop-color="${c2}"/><stop offset="100%" stop-color="${c4}"/></radialGradient><radialGradient id="glow" cx="50%" cy="50%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.4"/><stop offset="100%" stop-color="transparent"/></radialGradient></defs><rect width="800" height="600" fill="url(#bg)"/><circle cx="400" cy="250" r="200" fill="url(#glow)"/><circle cx="400" cy="250" r="80" fill="${c1}" fill-opacity="0.15" stroke="${c1}" stroke-width="1" stroke-opacity="0.3"/><circle cx="400" cy="250" r="120" fill="none" stroke="${c1}" stroke-width="0.5" stroke-opacity="0.2"/><text x="400" y="180" text-anchor="middle" fill="rgba(255,255,255,0.9)" font-size="13" font-family="Georgia,serif" letter-spacing="3" text-transform="uppercase">${enc(mood.toUpperCase())}</text><text x="400" y="265" text-anchor="middle" fill="white" font-size="22" font-family="Georgia,serif" font-style="italic">${enc(promptText.slice(0, 40))}${promptText.length > 40 ? "..." : ""}</text>${linesSVG}</svg>`,
    )}`;
  }

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex((h) => h - 1);
      setGeneratedImage(history[historyIndex - 1]?.image || null);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex((h) => h + 1);
      setGeneratedImage(history[historyIndex + 1]?.image || null);
    }
  };

  const handleRefUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setReferenceImage(ev.target.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setReferenceImage(ev.target.result as string);
    reader.readAsDataURL(file);
  };

  const handleExport = (format: string) => {
    if (!generatedImage) return;
    const a = document.createElement("a");
    a.href = generatedImage;
    a.download = `ai-generation-${Date.now()}.${
      format === "JPG" ? "jpg" : format === "WEBP" ? "webp" : "png"
    }`;
    a.click();
    setShowExport(false);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (activeTool === "pan" || e.button === 1) {
      setIsPanning(true);
      panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!isPanning || !panStart.current) return;
    setPan({
      x: e.clientX - panStart.current.x,
      y: e.clientY - panStart.current.y,
    });
  };

  const handleCanvasMouseUp = () => setIsPanning(false);

  const imgFilter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${
    blur * 0.5
  }px) hue-rotate(${hue}deg)`;
  const sharpFilter =
    sharpness > 0
      ? `drop-shadow(0 0 ${sharpness * 0.3}px rgba(255,255,255,0.3))`
      : "";

  const hidePanel = (key: string) =>
    setPanelVis((v) => ({ ...v, [key]: false }));
  const toggleCollapse = (key: string) =>
    setPanelCollapsed((v) => ({ ...v, [key]: !v[key] }));

  const btnStyle = (active: boolean): React.CSSProperties => ({
    background: active ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.05)",
    border: active
      ? "1px solid rgba(124,58,237,0.5)"
      : "1px solid rgba(255,255,255,0.08)",
    color: active ? "#c4b5fd" : "rgba(255,255,255,0.5)",
    borderRadius: 7,
    padding: "6px 10px",
    cursor: "pointer",
    fontSize: 13,
    transition: "all 0.15s",
    display: "flex",
    alignItems: "center",
    gap: 5,
  });

  const TOOLS = [
    { id: "select", icon: "↖", label: "Select" },
    { id: "pan", icon: "✥", label: "Pan" },
    { id: "crop", icon: "⊡", label: "Crop" },
    { id: "eraser", icon: "◻", label: "Eraser" },
  ];

  if (fullscreen) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
        }}
        onClick={() => setFullscreen(false)}
      >
        {generatedImage ? (
          <img
            src={generatedImage}
            alt="Generated"
            style={{ maxWidth: "100%", maxHeight: "100%", filter: imgFilter }}
          />
        ) : (
          <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 16 }}>
            No image generated yet. Press F to exit.
          </div>
        )}
        <div
          style={{
            position: "fixed",
            bottom: 20,
            right: 20,
            color: "rgba(255,255,255,0.3)",
            fontSize: 12,
          }}
        >
          Press F or click to exit fullscreen
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#080810",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        overflow: "hidden",
        color: "white",
      }}
    >
      {/* Background grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.03,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* TOP BAR */}
      {uiVisible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: 52,
            zIndex: 200,
            background: "rgba(8,8,16,0.95)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            backdropFilter: "blur(20px)",
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            gap: 12,
          }}
        >
          {/* Logo */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginRight: 8,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: "linear-gradient(135deg,#7c3aed,#a855f7)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
              }}
            >
              ✦
            </div>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: "white",
              }}
            >
              LUMINA
            </span>
          </div>

          <div
            style={{
              width: 1,
              height: 24,
              background: "rgba(255,255,255,0.08)",
            }}
          />

          {/* Model selector */}
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.8)",
              borderRadius: 8,
              padding: "5px 10px",
              fontSize: 12,
              cursor: "pointer",
              outline: "none",
            }}
          >
            {MODELS.map((m) => (
              <option key={m} value={m} style={{ background: "#0d0d18" }}>
                {m}
              </option>
            ))}
          </select>

          {/* Aspect ratios */}
          <div style={{ display: "flex", gap: 4 }}>
            {ASPECT_RATIOS.map((ar) => (
              <button
                key={ar}
                onClick={() => setAspectRatio(ar)}
                style={{
                  ...btnStyle(aspectRatio === ar),
                  padding: "4px 8px",
                  fontSize: 11,
                  fontFamily: "monospace",
                }}
              >
                {ar}
              </button>
            ))}
          </div>

          <div style={{ flex: 1 }} />

          {/* Panel toggles */}
          <div style={{ display: "flex", gap: 4 }}>
            {[
              ["settings", "⊞ Settings"],
              ["editor", "⊘ Editor"],
              ["history", "◷ History"],
              ["advanced", "⚙ Advanced"],
            ].map(([k, l]) => (
              <button
                key={k}
                onClick={() => setPanelVis((v) => ({ ...v, [k]: !v[k] }))}
                style={{ ...btnStyle(panelVis[k] as boolean), fontSize: 11 }}
              >
                {l}
              </button>
            ))}
          </div>

          <div
            style={{
              width: 1,
              height: 24,
              background: "rgba(255,255,255,0.08)",
            }}
          />

          {/* Actions */}
          <button
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            style={{ ...btnStyle(false), opacity: historyIndex <= 0 ? 0.3 : 1 }}
          >
            ↩ Undo
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            style={{
              ...btnStyle(false),
              opacity: historyIndex >= history.length - 1 ? 0.3 : 1,
            }}
          >
            ↪ Redo
          </button>
          <button onClick={() => setFullscreen(true)} style={btnStyle(false)}>
            ⛶ Fullscreen
          </button>
          <button
            onClick={() => setShowExport(true)}
            style={{
              background: "linear-gradient(135deg,#7c3aed,#a855f7)",
              border: "none",
              color: "white",
              borderRadius: 8,
              padding: "6px 14px",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            ⬇ Export
          </button>
        </div>
      )}

      {/* CANVAS AREA */}
      <div
        ref={canvasRef}
        style={{
          position: "fixed",
          inset: 0,
          top: uiVisible ? 52 : 0,
          bottom: uiVisible ? 90 : 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor:
            activeTool === "pan"
              ? isPanning
                ? "grabbing"
                : "grab"
              : "default",
          overflow: "hidden",
        }}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100})`,
            transition: isPanning ? "none" : "transform 0.1s",
            position: "relative",
          }}
        >
          {/* Image canvas */}
          <div
            style={{
              width:
                aspectRatio === "16:9"
                  ? 720
                  : aspectRatio === "9:16"
                    ? 405
                    : aspectRatio === "4:3"
                      ? 640
                      : aspectRatio === "3:2"
                        ? 600
                        : 512,
              height:
                aspectRatio === "16:9"
                  ? 405
                  : aspectRatio === "9:16"
                    ? 720
                    : aspectRatio === "4:3"
                      ? 480
                      : aspectRatio === "3:2"
                        ? 400
                        : 512,
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              overflow: "hidden",
              position: "relative",
              boxShadow:
                "0 0 80px rgba(124,58,237,0.15), 0 0 0 1px rgba(124,58,237,0.1)",
            }}
          >
            {isGenerating && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 10,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(8,8,16,0.85)",
                  backdropFilter: "blur(4px)",
                }}
              >
                <div style={{ marginBottom: 20, fontSize: 28 }}>✦</div>
                <div
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.5)",
                    marginBottom: 16,
                  }}
                >
                  Generating...
                </div>
                <div
                  style={{
                    width: 200,
                    height: 3,
                    background: "rgba(255,255,255,0.1)",
                    borderRadius: 2,
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${generationProgress}%`,
                      background: "linear-gradient(90deg,#7c3aed,#a855f7)",
                      borderRadius: 2,
                      transition: "width 0.2s",
                    }}
                  />
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "rgba(255,255,255,0.3)",
                    marginTop: 8,
                    fontFamily: "monospace",
                  }}
                >
                  {Math.round(generationProgress)}%
                </div>
              </div>
            )}
            {generatedImage ? (
              <img
                src={generatedImage}
                alt="Generated"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: imgFilter + (sharpFilter ? " " + sharpFilter : ""),
                  display: "block",
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                }}
              >
                <div style={{ fontSize: 40, opacity: 0.15 }}>✦</div>
                <div
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.2)",
                    textAlign: "center",
                    padding: "0 40px",
                  }}
                >
                  Enter a prompt below and click Generate to create your image
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.1)" }}>
                  or drag & drop a reference image
                </div>
              </div>
            )}
          </div>

          {/* Corner decorators */}
          {["tl", "tr", "bl", "br"].map((c) => (
            <div
              key={c}
              style={{
                position: "absolute",
                top: c.startsWith("t") ? -4 : "auto",
                bottom: c.startsWith("b") ? -4 : "auto",
                left: c.endsWith("l") ? -4 : "auto",
                right: c.endsWith("r") ? -4 : "auto",
                width: 10,
                height: 10,
                border: "2px solid rgba(124,58,237,0.5)",
                borderRadius: 2,
                borderTop: c.startsWith("b") ? "none" : undefined,
                borderBottom: c.startsWith("t") ? "none" : undefined,
                borderLeft: c.endsWith("r") ? "none" : undefined,
                borderRight: c.endsWith("l") ? "none" : undefined,
              }}
            />
          ))}
        </div>
      </div>

      {/* TOOL BAR (left side of canvas) */}
      {uiVisible && (
        <div
          style={{
            position: "fixed",
            left: 16,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 150,
            display: "flex",
            flexDirection: "column",
            gap: 4,
            background: "rgba(13,13,20,0.96)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12,
            padding: 8,
            backdropFilter: "blur(20px)",
          }}
        >
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTool(t.id)}
              title={t.label}
              style={{
                ...btnStyle(activeTool === t.id),
                width: 36,
                height: 36,
                padding: 0,
                justifyContent: "center",
                fontSize: 16,
              }}
            >
              {t.icon}
            </button>
          ))}
          <div
            style={{
              height: 1,
              background: "rgba(255,255,255,0.06)",
              margin: "4px 0",
            }}
          />
          <button
            onClick={() => setZoom((z) => Math.min(z + 10, 300))}
            title="Zoom in"
            style={{
              ...btnStyle(false),
              width: 36,
              height: 36,
              padding: 0,
              justifyContent: "center",
            }}
          >
            +
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(z - 10, 25))}
            title="Zoom out"
            style={{
              ...btnStyle(false),
              width: 36,
              height: 36,
              padding: 0,
              justifyContent: "center",
            }}
          >
            −
          </button>
          <button
            onClick={() => {
              setZoom(100);
              setPan({ x: 0, y: 0 });
            }}
            title="Reset view"
            style={{
              ...btnStyle(false),
              width: 36,
              height: 36,
              padding: 0,
              justifyContent: "center",
              fontSize: 11,
            }}
          >
            ⊙
          </button>
        </div>
      )}

      {/* ZOOM INDICATOR */}
      {uiVisible && (
        <div
          style={{
            position: "fixed",
            bottom: 100,
            right: 20,
            zIndex: 150,
            display: "flex",
            gap: 4,
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,0.3)",
              fontFamily: "monospace",
            }}
          >
            {zoom}%
          </span>
          <input
            type="range"
            min={25}
            max={300}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            style={{ width: 80, accentColor: "#7c3aed" }}
          />
        </div>
      )}

      {/* FLOATING PANELS */}

      {/* Settings Panel */}
      {uiVisible && panelVis.settings && (
        <DraggablePanel
          id="settings"
          title="Image Settings"
          defaultX={68}
          defaultY={68}
          onClose={() => hidePanel("settings")}
          collapsed={panelCollapsed.settings}
          onToggle={() => toggleCollapse("settings")}
        >
          <div>
            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,0.4)",
                  marginBottom: 8,
                  letterSpacing: "0.05em",
                }}
              >
                STYLE PRESET
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {STYLES.map((s) => (
                  <Tag
                    key={s.id}
                    label={s.label}
                    active={selectedStyle === s.id}
                    onClick={() => setSelectedStyle(s.id)}
                  />
                ))}
              </div>
            </div>
            <Slider
              label="Quality"
              value={quality}
              onChange={setQuality}
              unit="%"
            />
            <Slider
              label="Steps"
              value={steps}
              onChange={setSteps}
              min={10}
              max={150}
            />
            <Slider
              label="Guidance Scale"
              value={guidance}
              onChange={setGuidance}
              min={1}
              max={20}
              step={0.1}
            />

            {/* Reference Image */}
            <div
              style={{
                marginTop: 14,
                borderTop: "1px solid rgba(255,255,255,0.06)",
                paddingTop: 14,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,0.4)",
                  marginBottom: 8,
                  letterSpacing: "0.05em",
                }}
              >
                REFERENCE IMAGE
              </div>
              {referenceImage ? (
                <div
                  style={{
                    position: "relative",
                    borderRadius: 8,
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={referenceImage}
                    alt="Reference"
                    style={{
                      width: "100%",
                      height: 100,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                  <button
                    onClick={() => setReferenceImage(null)}
                    style={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      background: "rgba(0,0,0,0.7)",
                      border: "none",
                      color: "white",
                      borderRadius: 4,
                      padding: "2px 6px",
                      cursor: "pointer",
                      fontSize: 12,
                    }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: "1px dashed rgba(255,255,255,0.15)",
                    borderRadius: 8,
                    padding: "20px",
                    textAlign: "center",
                    cursor: "pointer",
                    fontSize: 12,
                    color: "rgba(255,255,255,0.3)",
                    transition: "border-color 0.2s",
                  }}
                >
                  <div style={{ fontSize: 20, marginBottom: 6 }}>⬆</div>
                  Drop or click to upload
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleRefUpload}
                style={{ display: "none" }}
              />
              {referenceImage && (
                <Slider
                  label="Reference Strength"
                  value={refStrength}
                  onChange={setRefStrength}
                  unit="%"
                />
              )}
            </div>
          </div>
        </DraggablePanel>
      )}

      {/* Image Editor Panel */}
      {uiVisible && panelVis.editor && (
        <DraggablePanel
          id="editor"
          title="Image Editor"
          defaultX={68}
          defaultY={520}
          defaultW={260}
          onClose={() => hidePanel("editor")}
          collapsed={panelCollapsed.editor}
          onToggle={() => toggleCollapse("editor")}
        >
          <Slider
            label="Brightness"
            value={brightness}
            onChange={setBrightness}
            min={50}
            max={150}
            unit="%"
          />
          <Slider
            label="Contrast"
            value={contrast}
            onChange={setContrast}
            min={50}
            max={150}
            unit="%"
          />
          <Slider
            label="Saturation"
            value={saturation}
            onChange={setSaturation}
            min={0}
            max={200}
            unit="%"
          />
          <Slider
            label="Hue Rotate"
            value={hue}
            onChange={setHue}
            min={0}
            max={360}
            unit="°"
          />
          <Slider
            label="Blur"
            value={blur}
            onChange={setBlur}
            min={0}
            max={20}
          />
          <Slider
            label="Sharpness"
            value={sharpness}
            onChange={setSharpness}
            min={0}
            max={20}
          />
          <button
            onClick={() => {
              setBrightness(100);
              setContrast(100);
              setSaturation(100);
              setHue(0);
              setBlur(0);
              setSharpness(0);
            }}
            style={{
              ...btnStyle(false),
              width: "100%",
              justifyContent: "center",
              marginTop: 8,
              fontSize: 11,
            }}
          >
            ↺ Reset Adjustments
          </button>
        </DraggablePanel>
      )}

      {/* Advanced Panel */}
      {uiVisible && panelVis.advanced && (
        <DraggablePanel
          id="advanced"
          title="Advanced"
          defaultX={
            typeof window !== "undefined" ? window.innerWidth - 310 : 900
          }
          defaultY={68}
          defaultW={280}
          onClose={() => hidePanel("advanced")}
          collapsed={panelCollapsed.advanced}
          onToggle={() => toggleCollapse("advanced")}
        >
          <Slider
            label="Seed (Randomness)"
            value={randomness}
            onChange={setRandomness}
            min={0}
            max={9999}
          />
          <button
            onClick={() => setRandomness(Math.floor(Math.random() * 9999))}
            style={{ ...btnStyle(false), fontSize: 11, marginBottom: 14 }}
          >
            ⟳ Randomize Seed
          </button>

          <div style={{ marginTop: 6 }}>
            <div
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 8,
                letterSpacing: "0.05em",
              }}
            >
              KEYBOARD SHORTCUTS
            </div>
            {[
              ["Tab", "Toggle UI"],
              ["F", "Fullscreen"],
              ["⌘Z", "Undo"],
              ["⌘⇧Z", "Redo"],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
                  {v}
                </span>
                <code
                  style={{
                    fontSize: 10,
                    background: "rgba(255,255,255,0.08)",
                    padding: "1px 6px",
                    borderRadius: 4,
                    color: "rgba(255,255,255,0.5)",
                  }}
                >
                  {k}
                </code>
              </div>
            ))}
          </div>
        </DraggablePanel>
      )}

      {/* History Panel */}
      {uiVisible && panelVis.history && history.length > 0 && (
        <DraggablePanel
          id="history"
          title="Generation History"
          defaultX={
            typeof window !== "undefined" ? window.innerWidth - 310 : 900
          }
          defaultY={340}
          defaultW={280}
          onClose={() => hidePanel("history")}
          collapsed={panelCollapsed.history}
          onToggle={() => toggleCollapse("history")}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {history.map((item, i) => (
              <div
                key={item.timestamp}
                onClick={() => {
                  setHistoryIndex(i);
                  setGeneratedImage(item.image);
                }}
                style={{
                  display: "flex",
                  gap: 8,
                  cursor: "pointer",
                  padding: 6,
                  borderRadius: 8,
                  background:
                    i === historyIndex
                      ? "rgba(124,58,237,0.15)"
                      : "rgba(255,255,255,0.02)",
                  border: `1px solid ${i === historyIndex ? "rgba(124,58,237,0.3)" : "rgba(255,255,255,0.05)"}`,
                  transition: "all 0.15s",
                }}
              >
                <img
                  src={item.image}
                  alt=""
                  style={{
                    width: 44,
                    height: 44,
                    objectFit: "cover",
                    borderRadius: 6,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,0.6)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.prompt}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      color: "rgba(255,255,255,0.3)",
                      marginTop: 2,
                    }}
                  >
                    {item.style} ·{" "}
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DraggablePanel>
      )}

      {/* BOTTOM PROMPT BAR */}
      {uiVisible && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 200,
            background: "rgba(8,8,16,0.97)",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            backdropFilter: "blur(20px)",
            padding: "12px 20px",
          }}
        >
          {/* Negative prompt */}
          {showNegative && (
            <div style={{ marginBottom: 8 }}>
              <input
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder="Negative prompt: things to avoid..."
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "rgba(255,255,255,0.6)",
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontSize: 12,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
          )}

          {/* History dropdown */}
          {showHistory && PROMPT_HISTORY.length > 0 && (
            <div
              style={{
                position: "absolute",
                bottom: "100%",
                left: 20,
                right: 20,
                marginBottom: 4,
                background: "rgba(13,13,20,0.98)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 10,
                overflow: "hidden",
                backdropFilter: "blur(20px)",
              }}
            >
              {PROMPT_HISTORY.map((h, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setPrompt(h);
                    setShowHistory(false);
                  }}
                  style={{
                    padding: "10px 14px",
                    cursor: "pointer",
                    fontSize: 12,
                    color: "rgba(255,255,255,0.6)",
                    borderBottom:
                      i < PROMPT_HISTORY.length - 1
                        ? "1px solid rgba(255,255,255,0.04)"
                        : "none",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={(e) =>
                    ((e.target as HTMLElement).style.background =
                      "rgba(255,255,255,0.04)")
                  }
                  onMouseLeave={(e) =>
                    ((e.target as HTMLElement).style.background = "transparent")
                  }
                >
                  {h}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              onClick={() => setShowHistory((v) => !v)}
              title="Prompt history"
              style={{
                ...btnStyle(showHistory),
                width: 36,
                height: 36,
                padding: 0,
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              ◷
            </button>

            <div style={{ position: "relative", flex: 1 }}>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder="Describe your image... (Enter to generate, Shift+Enter for new line)"
                rows={1}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "white",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13,
                  outline: "none",
                  resize: "none",
                  lineHeight: 1.5,
                  boxSizing: "border-box",
                  fontFamily: "inherit",
                }}
              />
            </div>

            <button
              onClick={() => setShowNegative((v) => !v)}
              title="Negative prompt"
              style={{ ...btnStyle(showNegative), flexShrink: 0, fontSize: 11 }}
            >
              ⊖ Negative
            </button>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              style={{
                background: isGenerating
                  ? "rgba(124,58,237,0.4)"
                  : "linear-gradient(135deg,#7c3aed,#a855f7)",
                border: "none",
                color: "white",
                borderRadius: 10,
                padding: "10px 24px",
                cursor:
                  isGenerating || !prompt.trim() ? "not-allowed" : "pointer",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.04em",
                whiteSpace: "nowrap",
                flexShrink: 0,
                opacity: !prompt.trim() ? 0.5 : 1,
                minWidth: 120,
                transition: "all 0.2s",
              }}
            >
              {isGenerating
                ? `${Math.round(generationProgress)}%`
                : "✦ Generate"}
            </button>
          </div>
        </div>
      )}

      {/* EXPORT MODAL */}
      {showExport && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 500,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(8px)",
          }}
          onClick={() => setShowExport(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "rgba(13,13,20,0.99)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 16,
              padding: 28,
              width: 340,
              boxShadow: "0 20px 80px rgba(0,0,0,0.8)",
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
              Export Image
            </div>
            <div
              style={{
                fontSize: 12,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 20,
              }}
            >
              Download your generated image
            </div>
            {["PNG", "JPG", "WEBP"].map((fmt) => (
              <button
                key={fmt}
                onClick={() => handleExport(fmt)}
                disabled={!generatedImage}
                style={{
                  display: "block",
                  width: "100%",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "rgba(255,255,255,0.8)",
                  borderRadius: 10,
                  padding: "12px 16px",
                  cursor: generatedImage ? "pointer" : "not-allowed",
                  fontSize: 13,
                  marginBottom: 8,
                  textAlign: "left",
                  fontFamily: "inherit",
                  transition: "all 0.15s",
                  opacity: generatedImage ? 1 : 0.4,
                }}
              >
                <div style={{ fontWeight: 600 }}>Download {fmt}</div>
                <div
                  style={{
                    fontSize: 11,
                    color: "rgba(255,255,255,0.3)",
                    marginTop: 2,
                  }}
                >
                  {fmt === "PNG"
                    ? "Lossless, best quality"
                    : fmt === "JPG"
                      ? "Compressed, smaller file"
                      : "Modern format, great compression"}
                </div>
              </button>
            ))}
            {!generatedImage && (
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,200,100,0.6)",
                  marginTop: 8,
                  textAlign: "center",
                }}
              >
                Generate an image first to export
              </div>
            )}
            <button
              onClick={() => setShowExport(false)}
              style={{
                ...btnStyle(false),
                width: "100%",
                justifyContent: "center",
                marginTop: 12,
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* UI TOGGLE HINT */}
      {!uiVisible && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 200,
            background: "rgba(13,13,20,0.9)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 8,
            padding: "6px 14px",
            fontSize: 11,
            color: "rgba(255,255,255,0.4)",
          }}
        >
          Press{" "}
          <code
            style={{
              background: "rgba(255,255,255,0.1)",
              padding: "1px 5px",
              borderRadius: 3,
            }}
          >
            Tab
          </code>{" "}
          to show UI
        </div>
      )}
    </div>
  );
}
