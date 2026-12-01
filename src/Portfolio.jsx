import { useState, useEffect, useRef } from "react";
import { translations } from "./translations";
import { 
  Terminal, FileCode2, Files, GitBranch, Settings, Layout, Globe, Cpu, Database, Server, ArrowRight, Palette, Play, ShieldCheck, Award
} from "lucide-react";

import DataCleanerDemo from "./components/DataCleanerDemo";
import FinanceHubDemo from "./components/FinanceHubDemo";
import SqlNoSqlDemo from "./components/SqlNoSqlDemo";
import GastroAppDemo from "./components/GastroAppDemo";
import AutomationToolsDemo from "./components/AutomationToolsDemo";
import UniVaultDemo from "./components/UniVaultDemo";
import MotoTaxiDemo from "./components/MotoTaxiDemo";
import EcommerceDemo from "./components/EcommerceDemo";
import InventorySystemDemo from "./components/InventorySystemDemo";

const COLOR_THEMES = [
  { id: "red", color: "#e11d48", name: "Rojo" },
  { id: "green", color: "#10b981", name: "Esmeralda" },
  { id: "blue", color: "#3b82f6", name: "Azul" },
  { id: "purple", color: "#8c5cff", name: "Violeta" },
  { id: "orange", color: "#f97316", name: "Naranja" },
  { id: "cyan", color: "#06b6d4", name: "Cian Cyber" },
  { id: "yellow", color: "#eab308", name: "Amarillo Code" },
  { id: "pink", color: "#ec4899", name: "Rosa Tech" },
  { id: "brown", color: "#a0522d", name: "Marrón Tierra" },
  { id: "black", color: "#374151", name: "Negro Carbón" },
  { id: "peach", color: "#ff7e5f", name: "Peach" },
  { id: "verde_lima", color: "#33cc33", name: "Verde Lima" }
];

let audioCtx = null;
const playKeystroke = () => {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    const bufferSize = audioCtx.sampleRate * 0.015;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1; 
    
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3500 + Math.random() * 500; 
    
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime); 
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.015);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    
    noise.start();
  } catch(e) {}
};

const renderColoredYAML = (text) => {
  return text.split('\n').map((line, i) => {
    if (!line) return <div key={i} style={{ height: "1.2rem" }}></div>;
    const colonIndex = line.indexOf(':');
    if (colonIndex !== -1 && !line.trim().startsWith('-')) {
      const key = line.substring(0, colonIndex + 1);
      const value = line.substring(colonIndex + 1);
      return (
        <div key={i} style={{ lineHeight: "1.6" }}>
          <span style={{ color: "var(--text-muted)" }}>{key}</span>
          <span style={{ color: "#3b82f6" }}>{value}</span>
        </div>
      );
    }
    if (line.trim().startsWith('-')) {
      const dashIndex = line.indexOf('-');
      const beforeDash = line.substring(0, dashIndex + 1);
      const afterDash = line.substring(dashIndex + 1);
      return (
        <div key={i} style={{ lineHeight: "1.6" }}>
          <span style={{ color: "var(--text-muted)" }}>{beforeDash}</span>
          <span style={{ color: "#10b981" }}>{afterDash}</span>
        </div>
      );
    }
    return <div key={i} style={{ color: "var(--text)", lineHeight: "1.6" }}>{line}</div>;
  });
};

export default function Portfolio() {
  const [language, setLanguage] = useState("es");
  const t = translations[language];

  const [theme, setTheme] = useState("dark");
  const [accentColor, setAccentColor] = useState(() => {
    const randomIndex = Math.floor(Math.random() * COLOR_THEMES.length);
    return COLOR_THEMES[randomIndex].color;
  });
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const themeMenuRef = useRef(null);
  useEffect(() => {
    function handleClickOutside(event) {
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target)) setShowThemeMenu(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [themeMenuRef]);

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [activeActivity, setActiveActivity] = useState("explorer"); 
  const [activeFile, setActiveFile] = useState("profile.md"); 
  
  // Terminal
  const [history, setHistory] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [isTyping, setIsTyping] = useState(false); 

  // Motor de tipeo de YAML Bilingüe
  const [activeServiceId, setActiveServiceId] = useState(null);
  const [serviceTypingIndex, setServiceTypingIndex] = useState(0);
  const [isServiceTyping, setIsServiceTyping] = useState(false);

  const terminalEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); }, [theme]);
  useEffect(() => { document.documentElement.style.setProperty("--accent", accentColor); }, [accentColor]);
  useEffect(() => { terminalEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [history, inputValue]);

  const handleTerminalClick = () => {
    if (!isTyping) inputRef.current?.focus();
  };

  useEffect(() => {
    // Arranque de consola (Render Dinámico)
    setHistory([
      { type: "output", render: (tx, lang) => `SS-DEV OS v2.0 - Interactive Terminal Session [LANG: ${lang.toUpperCase()}]` },
      { type: "output", render: (tx, lang) => lang === "es" ? `Escribe un comando o usa las acciones rápidas.` : `Type a command or click the quick actions above.` }
    ]);
  }, []);

  // Efecto inteligente de Tipeo YAML (Resiste cambio de idioma)
  useEffect(() => {
    if (isServiceTyping && activeServiceId) {
      const service = t.services.find(s => s.id === activeServiceId);
      if (!service) return;
      
      const fullText = `id: "${service.id}"\nmodule: "${service.title}"\ndescription: "${service.desc}"\nfeatures:\n${service.features.map(f => `  - "${f}"`).join('\n')}`;
      
      if (serviceTypingIndex < fullText.length) {
        const timeout = setTimeout(() => {
          setServiceTypingIndex(prev => prev + 1);
          if (fullText[serviceTypingIndex] !== ' ' && fullText[serviceTypingIndex] !== '\n') {
            playKeystroke();
          }
        }, 10 + Math.random() * 15);
        return () => clearTimeout(timeout);
      } else {
        setIsServiceTyping(false);
      }
    }
  }, [isServiceTyping, activeServiceId, serviceTypingIndex, t.services]);

  const handleSelectService = (service) => {
    setActiveActivity("explorer");
    setActiveFile("_services.yml");
    if (activeServiceId === service.id && isServiceTyping) return;
    
    setActiveServiceId(service.id);
    setServiceTypingIndex(0);
    setIsServiceTyping(true);
  };

  const executeCommand = (cmdStr) => {
    const cmd = cmdStr.trim();
    if (!cmd) return;

    const args = cmd.toLowerCase().split(" ");
    const baseCmd = args[0];

    // Ahora guardamos funciones de renderizado, no strings fijos
    let outputRenderer = null;

    switch (baseCmd) {
      case "help":
        outputRenderer = (tx, lang) => (
          <div>
            [ {lang === "es" ? "COMANDOS DISPONIBLES" : "AVAILABLE COMMANDS"} ]<br/>
            <span style={{color: "var(--accent)"}}>about</span>    - {lang === "es" ? "Ver perfil (profile.md)" : "View profile (profile.md)"}<br/>
            <span style={{color: "var(--accent)"}}>projects</span> - {lang === "es" ? "Proyectos interactivos (_projects.json)" : "Interactive projects (_projects.json)"}<br/>
            <span style={{color: "var(--accent)"}}>services</span> - {lang === "es" ? "Módulos de infraestructura (_services.yml)" : "Infrastructure modules (_services.yml)"}<br/>
            <span style={{color: "var(--accent)"}}>contact</span>  - {lang === "es" ? "Endpoints de comunicación" : "Communication endpoints"}<br/>
            <span style={{color: "var(--accent)"}}>clear</span>    - {lang === "es" ? "Limpiar terminal" : "Clear terminal"}
          </div>
        );
        break;
      case "about":
        outputRenderer = (tx, lang) => `> ${lang === "es" ? "Abriendo profile.md en el editor..." : "Opening profile.md in editor..."}`;
        break;
      case "projects":
      case "ls":
        outputRenderer = (tx, lang) => (
          <div>
            [ LOCAL_REPOSITORIES ]<br/><br/>
            {tx.projects.map((p, i) => (
              <div key={i} style={{ marginBottom: "12px", display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <div style={{ color: "var(--text-muted)" }}>├──</div>
                <div>
                  <span style={{ color: "var(--accent)" }}>./{p.title.toLowerCase().replace(/\s+/g, '_')}.exe</span> 
                  <span className="terminal-btn" style={{ marginLeft: "15px" }} onClick={() => setSelectedProject(p)}>
                    [ EXECUTE DEMO ]
                  </span>
                  <br/>
                  <span style={{color: "var(--text-muted)", fontSize: "0.85em"}}>Desc: {p.desc}</span>
                </div>
              </div>
            ))}
          </div>
        );
        break;
      case "services":
        outputRenderer = (tx, lang) => (
          <div>
            [ SYSTEM_MODULES ] - {lang === "es" ? "Haz clic para inspeccionar" : "Click to inspect"}<br/><br/>
            {tx.services.map((s, i) => (
              <div key={i} style={{ marginBottom: "12px", display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <div style={{ color: "var(--text-muted)" }}>├──</div>
                <div>
                  <span style={{ color: "var(--accent)" }}>[MOD_{s.id}] {s.title}</span> 
                  <span className="terminal-btn" style={{ marginLeft: "15px" }} onClick={() => handleSelectService(s)}>
                    [ INSPECT MODULE ]
                  </span>
                </div>
              </div>
            ))}
          </div>
        );
        break;
      case "git":
        outputRenderer = (tx, lang) => (
          <div style={{color: "var(--text-muted)", lineHeight: "1.6", fontFamily: "var(--font-mono)"}}>
            On branch main<br/>
            Your branch is up to date with 'origin/main'.<br/><br/>
            nothing to commit, working tree clean
          </div>
        );
        break;
      case "contact":
        outputRenderer = (tx, lang) => (
          <div>
            [ COMMUNICATION_ENDPOINTS ]<br/><br/>
            Email:    <a style={{color:"var(--accent)"}} href="mailto:ssdev.code@gmail.com">ssdev.code@gmail.com</a><br/>
            WhatsApp: <a style={{color:"var(--accent)"}} href="https://wa.me/51974699157" target="_blank" rel="noreferrer">+51 974 699 157</a><br/>
            LinkedIn: <a style={{color:"var(--accent)"}} href="https://www.linkedin.com/in/angel-salguero-47b53535a/" target="_blank" rel="noreferrer">/in/angel-salguero</a>
          </div>
        );
        break;
      case "clear":
        setHistory([]); 
        setInputValue("");
        return;
      default:
        outputRenderer = (tx, lang) => `${lang === "es" ? "Comando no encontrado" : "Command not found"}: ${baseCmd}.`;
    }
    setHistory(prev => [...prev, { type: "command", content: cmd }, { type: "output", render: outputRenderer }]);
    setInputValue("");
  };

  const handleQuickCommand = async (cmd) => {
    if (isTyping) return;
    setIsTyping(true);

    if (cmd === "about") setActiveFile("profile.md");
    if (cmd === "projects" || cmd === "ls") setActiveFile("_projects.json");
    if (cmd === "services") { setActiveFile("_services.yml"); setActiveServiceId(null); }
    if (cmd === "contact") setActiveFile("contact.sh"); 

    setInputValue("");
    inputRef.current?.focus();
    
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }

    let tempVal = "";
    for(let i = 0; i < cmd.length; i++) {
      tempVal += cmd[i];
      setInputValue(tempVal);
      playKeystroke();
      await new Promise(r => setTimeout(r, 30 + Math.random() * 40)); 
    }
    
    await new Promise(r => setTimeout(r, 100)); 
    executeCommand(cmd);
    setIsTyping(false);
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    playKeystroke();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !isTyping) {
      const cmd = inputValue.trim().toLowerCase();
      if (cmd.startsWith("about")) setActiveFile("profile.md");
      if (cmd.startsWith("project") || cmd === "ls") setActiveFile("_projects.json");
      if (cmd.startsWith("service")) { setActiveFile("_services.yml"); setActiveServiceId(null); }
      if (cmd.startsWith("contact")) setActiveFile("contact.sh");
      
      executeCommand(inputValue);
    }
  };

  const renderEditorContent = () => {
    if (activeFile === "profile.md") {
      return (
        <div className="fade-in" style={{ maxWidth: "960px", paddingBottom: "30px" }}>
          
          {/* CABECERA DE IDENTIDAD */}
          <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "20px", marginBottom: "25px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.5rem)", fontWeight: "800", margin: "0 0 6px 0", color: "var(--text)", letterSpacing: "-0.5px" }}>
                  Angel Salguero
                </h1>
                <h2 style={{ fontSize: "1.1rem", color: "var(--accent)", fontFamily: "var(--font-mono)", margin: 0 }}>
                  &gt; {t.profile.role}
                </h2>
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-muted)", border: "1px solid var(--border)", padding: "4px 10px", borderRadius: "2px", background: "var(--bg-panel)" }}>
                STATUS: <span style={{ color: "#10b981", fontWeight: "bold" }}>ONLINE // READY</span>
              </div>
            </div>

            <p style={{ color: "var(--text-muted)", lineHeight: "1.7", fontSize: "0.95rem", marginTop: "20px", marginBottom: 0 }}>
              {t.profile.summary}
            </p>
          </div>

          {/* MATRIZ DE DOMINIOS TÉCNICOS */}
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "15px", letterSpacing: "0.5px" }}>
            {t.profile.sections.stack}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "15px", marginBottom: "30px" }}>
            {t.profile.domains.map((domain) => (
              <div 
                key={domain.id} 
                style={{ 
                  border: "1px solid var(--border)", 
                  background: "var(--bg-panel)", 
                  borderRadius: "2px", 
                  padding: "15px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px dashed var(--border)", paddingBottom: "8px" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: "bold", color: "var(--text)" }}>
                    {domain.title}
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--accent)" }}>
                    [{domain.id}]
                  </span>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {domain.items.map((item, idx) => (
                    <span 
                      key={idx} 
                      style={{ 
                        fontFamily: "var(--font-mono)", 
                        fontSize: "0.72rem", 
                        color: "var(--text-muted)", 
                        background: "var(--bg-main)", 
                        border: "1px solid var(--border)", 
                        padding: "3px 7px", 
                        borderRadius: "2px" 
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* CERTIFICACIONES Y FORMACIÓN */}
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "15px", letterSpacing: "0.5px" }}>
            {t.profile.sections.certs}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {t.profile.credentials.map((cred, i) => (
              <div 
                key={i} 
                style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "center", 
                  flexWrap: "wrap",
                  gap: "10px",
                  padding: "10px 15px", 
                  background: "var(--bg-panel)", 
                  border: "1px solid var(--border)", 
                  borderLeft: "3px solid var(--accent)",
                  borderRadius: "2px",
                  fontFamily: "var(--font-mono)"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <Award size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: "0.82rem", fontWeight: "bold", color: "var(--text)" }}>{cred.title}</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "2px" }}>
                      {cred.code} // {cred.issuer}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "0.7rem", color: "#10b981", border: "1px solid #10b981", padding: "2px 8px", borderRadius: "2px" }}>
                  <ShieldCheck size={12} /> {cred.status}
                </div>
              </div>
            ))}
          </div>

        </div>
      );
    }
    
    if (activeFile === "_projects.json") {
      return (
        <div className="fade-in">
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>
              {language === "es"
                ? "// MÓDULOS_EJECUTABLES: Selecciona una instancia para iniciar."
                : "// EXECUTABLE_MODULES: Select an instance to launch."}
            </span>
            <span style={{ color: "var(--accent)" }}>[ TOTAL: {String(t.projects.length).padStart(2, "0")} ]</span>
          </div>

          <div className="preview-grid">
            {t.projects.map((p, i) => {
              const modCode = `MOD_${String(i + 1).padStart(2, "0")}`;
              const isExternal = Boolean(p.externalUrl);

              return (
                <div key={i} className="preview-card" onClick={() => setSelectedProject(p)}>
                  <div className="preview-content">
                    
                    {/* Cabecera técnica sin íconos genéricos */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", paddingBottom: "10px", borderBottom: "1px dashed var(--border)" }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", fontWeight: "bold", color: "var(--text-muted)", letterSpacing: "0.5px" }}>
                        {modCode}
                      </span>
                      <span className="preview-run-badge">
                        {isExternal ? <ArrowRight size={11} /> : <Play size={11} />}
                        {isExternal ? "EXT" : "RUN"}
                      </span>
                    </div>

                    {/* Título y descripción */}
                    <h3 className="preview-title" style={{ fontSize: "1.05rem", fontWeight: "700", margin: "0 0 8px 0", color: "var(--text)", fontFamily: "var(--font-mono)", transition: "color 0.15s ease" }}>
                      {p.title}
                    </h3>
                    <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", margin: "0 0 18px 0", lineHeight: "1.5", flex: 1 }}>
                      {p.desc}
                    </p>

                    {/* Stack tags */}
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "auto" }}>
                      {p.tech.map((tech, j) => (
                        <span
                          key={j}
                          style={{
                            border: "1px solid var(--border)",
                            background: "var(--bg-main)",
                            padding: "2px 7px",
                            fontSize: "0.68rem",
                            fontFamily: "var(--font-mono)",
                            color: "var(--text-muted)",
                            borderRadius: "2px"
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (activeFile === "_services.yml") {
      return (
        <div className="fade-in" style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: "1.7" }}>
          
          <div style={{ marginBottom: "20px" }}>
            <span style={{ color: "var(--text)" }}>services:</span> 
            {!activeServiceId && !isServiceTyping && <span className="animated-ellipsis" style={{ color: "var(--accent)", marginLeft: "5px" }}></span>}
          </div>

          {!activeServiceId ? (
            <div style={{ marginLeft: "20px" }}>
              <div style={{ marginBottom: "15px", color: "var(--text-muted)" }}>
                // {language === "es" ? "A la espera de selección... haz clic para inspeccionar:" : "Awaiting selection... click to inspect:"}
              </div>
              {t.services.map((s, i) => (
                <div 
                  key={i} 
                  className="clickable-output"
                  style={{ display: "block", marginBottom: "10px" }}
                  onClick={() => handleSelectService(s)}
                >
                  &gt; load_module --id={s.id} "{s.title}"
                </div>
              ))}
            </div>
          ) : (
            <div style={{ marginLeft: "20px", whiteSpace: "pre-wrap" }}>
              {(() => {
                const service = t.services.find(s => s.id === activeServiceId);
                if (!service) return null;
                const fullText = `id: "${service.id}"\nmodule: "${service.title}"\ndescription: "${service.desc}"\nfeatures:\n${service.features.map(f => `  - "${f}"`).join('\n')}`;
                const displayedText = fullText.substring(0, serviceTypingIndex);
                
                return (
                  <>
                    {renderColoredYAML(displayedText)}
                    {isServiceTyping && <span className="cursor-block typing" style={{ background: "var(--text)", display: "inline-block", marginLeft: "4px" }}></span>}
                  </>
                );
              })()}
            </div>
          )}
        </div>
      );
    }

    if (activeFile === "contact.sh") {
      return (
        <div className="fade-in" style={{ fontFamily: "var(--font-mono)", padding: "20px" }}>
          <h2 style={{ color: "var(--text)", marginBottom: "20px" }}>// Endpoints_de_Comunicación</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "15px", color: "var(--text-muted)" }}>
             <p><strong>&gt; Email:</strong> <a style={{color: "var(--accent)", marginLeft: "10px"}} href="mailto:ssdev.code@gmail.com">ssdev.code@gmail.com</a></p>
             <p><strong>&gt; WhatsApp:</strong> <a style={{color: "var(--accent)", marginLeft: "10px"}} href="https://wa.me/51974699157" target="_blank" rel="noreferrer">+51 974 699 157</a></p>
             <p><strong>&gt; LinkedIn:</strong> <a style={{color: "var(--accent)", marginLeft: "10px"}} href="https://www.linkedin.com/in/angel-salguero-47b53535a/" target="_blank" rel="noreferrer">/in/angel-salguero</a></p>
             <p><strong>&gt; GitHub:</strong> <a style={{color: "var(--accent)", marginLeft: "10px"}} href="https://github.com/AngelSalgueroB" target="_blank" rel="noreferrer">AngelSalgueroB</a></p>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="ide-layout">
      
      {/* 1. BARRA DE ACTIVIDAD */}
      <div className="ide-activity-bar">
        <Files 
          size={24} className="ide-activity-icon" 
          style={{ color: activeActivity === "explorer" ? "var(--accent)" : "var(--text-muted)" }}
          onClick={() => setActiveActivity("explorer")} title={language === "es" ? "Explorador" : "Explorer"} 
        />
        <Terminal 
          size={24} className="ide-activity-icon" 
          style={{ color: activeActivity === "terminal" ? "var(--accent)" : "var(--text-muted)" }}
          onClick={() => { setActiveActivity("terminal"); handleQuickCommand("help"); }} title="Terminal" 
        />
        <GitBranch 
          size={24} className="ide-activity-icon" 
          style={{ color: activeActivity === "git" ? "var(--accent)" : "var(--text-muted)" }}
          onClick={() => { setActiveActivity("git"); handleQuickCommand("git status"); }} 
          title="Source Control" 
        />
        <Settings 
          size={24} className="ide-activity-icon" 
          style={{ marginTop: "auto", marginBottom: "20px", color: activeActivity === "settings" ? "var(--accent)" : "var(--text-muted)" }}
          onClick={() => { setActiveActivity("settings"); setShowSettingsModal(true); }} title={language === "es" ? "Configuración" : "Settings"} 
        />
      </div>

      {/* 2. EXPLORADOR DE ARCHIVOS */}
      <div className="ide-explorer">
        <div className="explorer-title">{language === "es" ? "EXPLORADOR" : "EXPLORER"}</div>
        <div style={{ fontSize: "0.8rem", padding: "5px 15px", fontWeight: "bold", display: "flex", alignItems: "center", gap: "5px" }}>
          <Layout size={14} /> SS-DEV_WORKSPACE
        </div>
        <div className={`explorer-item ${activeFile === 'profile.md' ? 'active' : ''}`} onClick={() => handleQuickCommand("about")}>
          <FileCode2 size={14} style={{ color: activeFile === 'profile.md' ? "var(--accent)" : "var(--text-muted)" }} /> profile.md
        </div>
        <div className={`explorer-item ${activeFile === '_projects.json' ? 'active' : ''}`} onClick={() => handleQuickCommand("projects")}>
          <FileCode2 size={14} style={{ color: activeFile === '_projects.json' ? "var(--accent)" : "var(--text-muted)" }} /> _projects.json
        </div>
        <div className={`explorer-item ${activeFile === '_services.yml' ? 'active' : ''}`} onClick={() => handleQuickCommand("services")}>
          <FileCode2 size={14} style={{ color: activeFile === '_services.yml' ? "var(--accent)" : "var(--text-muted)" }} /> _services.yml
        </div>
        <div className={`explorer-item ${activeFile === 'contact.sh' ? 'active' : ''}`} onClick={() => handleQuickCommand("contact")}>
          <FileCode2 size={14} style={{ color: activeFile === 'contact.sh' ? "var(--accent)" : "var(--text-muted)" }} /> contact.sh
        </div>
      </div>

      {/* 3. ÁREA PRINCIPAL */}
      <div className="ide-main">
        <div className="ide-tabs">
          <div className="ide-tab active" style={{ color: "var(--text)" }}>
            <FileCode2 size={14} style={{ color: "var(--accent)" }} /> {activeFile}
            
          </div>
          
        </div>
        <div className="ide-toolbar">
            <button onClick={() => setLanguage(language === "es" ? "en" : "es")} style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--text-muted)", padding: "2px 8px", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "0.7rem", borderRadius: "2px", fontWeight: "bold" }}>
              LANG: {language.toUpperCase()}
            </button>
            <div style={{ position: "relative" }} ref={themeMenuRef}>
              
              <button onClick={() => setShowThemeMenu(!showThemeMenu)} style={{ background: "transparent", border: "none", color: "var(--text)", cursor: "pointer", display: "flex", alignItems: "center", padding: "2px" }}>
                <Palette size={16} style={{ color: accentColor }} />
              </button>
              {showThemeMenu && (
                <div className="theme-menu fade-in">
                  <p style={{ margin: 0, fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "5px", fontFamily: "var(--font-mono)" }}>THEME COLOR</p>
                  {COLOR_THEMES.map((opt) => (
                    <button key={opt.id} onClick={() => { setAccentColor(opt.color); setShowThemeMenu(false); }} style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "10px", padding: "5px", color: "var(--text)", fontSize: "0.85rem", fontFamily: "var(--font-mono)" }}>
                      <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: opt.color, border: accentColor === opt.color ? "2px solid var(--text)" : "none" }} />
                      {opt.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <label className="switch">
              <input type="checkbox" onChange={() => setTheme(theme === "dark" ? "light" : "dark")} checked={theme === "light"} />
              <span className="slider"></span>
            </label>
          </div>

        <div className="ide-editor-area">
          {renderEditorContent()}
        </div>

        <div className="ide-terminal-area" onClick={handleTerminalClick}>
          <div className="terminal-header">
            <span>TERMINAL</span>
            <div className="terminal-quick-cmds">
              <span onClick={() => handleQuickCommand("about")}>&gt; about</span>
              <span onClick={() => handleQuickCommand("projects")}>&gt; projects</span>
              <span onClick={() => handleQuickCommand("services")}>&gt; services</span>
              <span onClick={() => handleQuickCommand("contact")}>&gt; contact</span>
              <span onClick={() => handleQuickCommand("clear")}>&gt; clear</span>
            </div>
          </div>
          
          <div className="terminal-content">
            {history.map((item, index) => (
              <div key={index}>
                {item.type === "command" && (
                  <div className="command-line">
                    <span className="prompt">root@ss-dev:~$</span>
                    <span className="command-text" style={{ color: "var(--accent)" }}>{item.content}</span>
                  </div>
                )}
                {item.type === "output" && item.render && <div className="output-block">{item.render(t, language)}</div>}
              </div>
            ))}
            
            <div className="input-line">
              <span className="prompt">root@ss-dev:~$</span>
              <span className="terminal-visible-text" style={{ color: "var(--accent)" }}>{inputValue}</span>
              <span className={`cursor-block ${isTyping ? "typing" : ""}`}></span>
              
              <input 
                ref={inputRef} 
                type="text" 
                className="terminal-hidden-input" 
                value={inputValue} 
                onChange={handleInputChange} 
                onKeyDown={handleKeyDown} 
                autoFocus 
                autoComplete="off" 
                spellCheck="false" 
                disabled={isTyping}
              />
            </div>
            <div ref={terminalEndRef} />
          </div>
        </div>
      </div>

      {/* --- MODAL PARA DEMOS INTERACTIVAS --- */}
      {selectedProject && (
        <div className="modal-overlay" onClick={() => setSelectedProject(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            
            {/* Header: Barra de ventana nativa */}
            <div className="modal-header-bar">
               <div style={{ display: "flex", gap: "8px" }}>
                  <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#ef4444" }}></div>
                  <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#f59e0b" }}></div>
                  <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#10b981" }}></div>
               </div>
               <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                 ~/{selectedProject.title.toLowerCase().replace(/\s/g, '_')} [EXECUTION MODE]
               </span>
               <button onClick={() => setSelectedProject(null)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "1.5rem", lineHeight: "1" }}>×</button>
            </div>

            {/* Body: Donde vive la App (Altura líquida) */}
            <div className="modal-body">
                {(() => {
                  switch (selectedProject.title) {
                    case "FinanceHub": return <FinanceHubDemo />;
                    case "DataCleaner Bot": return <DataCleanerDemo />;
                    case "SQL vs NoSQL": return <SqlNoSqlDemo />;
                    case "Gastro-App": return <GastroAppDemo />;
                    case "Automation-Tools": return <AutomationToolsDemo />;
                    case "UniVault": return <UniVaultDemo />;
                    case "MotoTracker App": return <MotoTaxiDemo />;
                    case "Retail E-Commerce": return <EcommerceDemo />;
                    case "WMS Inventory System": return <InventorySystemDemo />;
                    default:
                      if (selectedProject.externalUrl) {
                        return (
                          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "var(--bg-main)" }}>
                            <Globe size={40} style={{ color: "var(--accent)", marginBottom: "15px" }} />
                            <a href={selectedProject.externalUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", padding: "10px 20px", background: "var(--accent)", color: "#fff", textDecoration: "none", fontWeight: "bold", borderRadius: "2px" }}>
                              {language === "es" ? "Lanzar Demo Externa" : "Launch External Instance"} <ArrowRight size={16} style={{ marginLeft: "8px" }} />
                            </a>
                          </div>
                        );
                      }
                      return <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>&gt; NO_INTERFACE_FOUND</div>;
                  }
                })()}
            </div>

            {/* Footer: Descripción técnica */}
            <div className="modal-footer">
              <h3 style={{ color: "var(--text)", marginBottom: "10px", fontSize: "1.2rem" }}>{selectedProject.title}</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>{selectedProject.desc}</p>
            </div>
            
          </div>
        </div>
      )}

      {/* --- MODAL DE CONFIGURACIONES (SETTINGS) --- */}
      {showSettingsModal && (
        <div className="modal-overlay" onClick={() => { setShowSettingsModal(false); setActiveActivity("explorer"); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px", background: "var(--bg-panel)", border: "1px solid var(--border)", borderRadius: "4px" }}>
            <div style={{ padding: "15px 20px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--text)" }}>&gt; config_settings</span>
              <button onClick={() => { setShowSettingsModal(false); setActiveActivity("explorer"); }} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "1.2rem" }}>×</button>
            </div>
            
            <div style={{ padding: "30px", display: "flex", flexDirection: "column", gap: "25px" }}>
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{language === "es" ? "Modo Visual" : "Visual Mode"}</span>
                <label className="switch">
                  <input type="checkbox" onChange={() => setTheme(theme === "dark" ? "light" : "dark")} checked={theme === "light"} />
                  <span className="slider"></span>
                </label>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{language === "es" ? "Idioma" : "Language"} / Lang</span>
                <button 
                  onClick={() => setLanguage(language === "es" ? "en" : "es")}
                  style={{ background: "var(--bg-main)", border: "1px solid var(--border)", color: "var(--text)", padding: "6px 12px", cursor: "pointer", fontFamily: "var(--font-mono)", borderRadius: "2px", fontWeight: "bold" }}>
                  {language.toUpperCase()}
                </button>
              </div>

              <div>
                <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", display: "block", marginBottom: "15px" }}>{language === "es" ? "Color de Acento (Paleta)" : "Accent Color"}</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  {COLOR_THEMES.map((opt) => (
                    <button 
                      key={opt.id} 
                      onClick={() => setAccentColor(opt.color)} 
                      title={opt.name}
                      style={{ 
                        width: "28px", height: "28px", borderRadius: "50%", background: opt.color, 
                        border: accentColor === opt.color ? "2px solid var(--text)" : "none",
                        boxShadow: accentColor === opt.color ? "0 0 10px rgba(255,255,255,0.2)" : "none",
                        cursor: "pointer"
                      }} 
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}