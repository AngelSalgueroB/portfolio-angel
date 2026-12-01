import { useState, useEffect, useMemo } from "react";
import {
  FileSpreadsheet,
  FileText,
  Scissors,
  Folder,
  FolderPlus,
  Barcode,
  Activity,
  Play,
  RotateCcw,
  ArrowRight,
  Printer,
  Move,
  Eraser,
  HardDrive,
  ChevronRight,
  Cpu,
  Check,
  Wrench
} from "lucide-react";

const MODULES = [
  { id: "xlsx_merge", code: "01", name: "XLSX_MERGE", desc: "Merge multiple Excel files into a single unified master sheet", icon: FileSpreadsheet },
  { id: "packing_pdf", code: "02", name: "PACKING_PDF", desc: "Transform raw Excel data into a printable multi-brand PDF Packing List", icon: FileText },
  { id: "png_batch", code: "03", name: "PNG_BATCH", desc: "Crop, relocate, or erase regions across thousands of PNG assets", icon: Scissors },
  { id: "win_dirs", code: "04", name: "WIN_DIR_EXE", desc: "Local .exe generator spawning mass folder hierarchies in Windows Explorer", icon: FolderPlus },
  { id: "label_studio", code: "05", name: "LABEL_STUDIO", desc: "Live label layout engine with typography & dynamic SVG barcodes", icon: Barcode },
  { id: "ops_mrp", code: "06", name: "OPS_&_MRP", desc: "Visual spare-parts lifecycle & size-matrix purchase forecasting", icon: Activity }
];

/* ============================================================================
   01. EXCEL MERGER (ANIMATED ICON FUSION)
============================================================================ */
function ExcelMergeModule() {
  const [stage, setStage] = useState("idle"); // idle | merging | done

  const runMerge = () => {
    if (stage === "merging") return;
    setStage("merging");
    setTimeout(() => setStage("done"), 900);
  };

  const reset = () => setStage("idle");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "14px", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
          // PIPELINE: 2_XLSX_INPUTS → 1_MASTER_HEADER
        </span>
        <div style={{ display: "flex", gap: "8px" }}>
          {stage === "done" && (
            <button onClick={reset} style={btnSecondary}>
              <RotateCcw size={12} /> RESET
            </button>
          )}
          <button onClick={runMerge} disabled={stage !== "idle"} style={stage === "idle" ? btnPrimary : btnSuccess}>
            {stage === "done" ? <><Check size={12} /> MERGED</> : <><Play size={12} /> MERGE_FILES</>}
          </button>
        </div>
      </div>

      {/* Visual Fusion Stage */}
      <div style={{
        flex: 1,
        background: "var(--bg-panel)",
        border: "1px solid var(--border)",
        borderRadius: "2px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        padding: "20px"
      }}>
        {stage !== "done" ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "50px", width: "100%" }}>
            {/* Excel File 1 */}
            <div style={{
              ...fileCardStyle,
              borderColor: "#16a34a",
              transform: stage === "merging" ? "translateX(85px) scale(0.85)" : "translateX(0) scale(1)",
              opacity: stage === "merging" ? 0.3 : 1,
              transition: "all 0.8s cubic-bezier(0.4, 0, 0.2, 1)"
            }}>
              <FileSpreadsheet size={34} color="#16a34a" />
              <div style={{ fontSize: "0.74rem", fontWeight: "bold", marginTop: "8px" }}>PO_JAN_A.xlsx</div>
              <div style={miniBadge}>HEADER + 420 ROWS</div>
            </div>

            {/* Center Connector */}
            <div style={{
              fontSize: "1.2rem",
              fontWeight: "bold",
              color: stage === "merging" ? "var(--accent)" : "var(--text-muted)",
              transition: "all 0.3s"
            }}>
              {stage === "merging" ? ">>>" : "+"}
            </div>

            {/* Excel File 2 */}
            <div style={{
              ...fileCardStyle,
              borderColor: "#16a34a",
              transform: stage === "merging" ? "translateX(-85px) scale(0.85)" : "translateX(0) scale(1)",
              opacity: stage === "merging" ? 0.3 : 1,
              transition: "all 0.8s cubic-bezier(0.4, 0, 0.2, 1)"
            }}>
              <FileSpreadsheet size={34} color="#16a34a" />
              <div style={{ fontSize: "0.74rem", fontWeight: "bold", marginTop: "8px" }}>PO_FEB_B.xlsx</div>
              <div style={miniBadge}>HEADER + 380 ROWS</div>
            </div>
          </div>
        ) : (
          /* Unified Master Output */
          <div className="anim-pop" style={{
            ...fileCardStyle,
            width: "260px",
            borderColor: "var(--accent)",
            boxShadow: "4px 4px 0px var(--accent)",
            padding: "20px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
              <FileSpreadsheet size={36} color="var(--accent)" />
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: "bold", color: "var(--text)" }}>MASTER_2026.xlsx</div>
                <div style={{ fontSize: "0.68rem", color: "#10b981", fontWeight: "bold" }}>1 UNIFIED HEADER • 800 ROWS</div>
              </div>
            </div>
            {/* Mini visual grid proof */}
            <div style={{ width: "100%", border: "1px solid var(--border)", fontSize: "0.62rem", textAlign: "left" }}>
              <div style={{ background: "var(--accent)", color: "var(--bg-main)", padding: "3px 6px", fontWeight: "bold" }}>
                PO | STYLE | COLOR | SIZE | QTY
              </div>
              <div style={{ padding: "3px 6px", borderBottom: "1px dashed var(--border)" }}>9041 | TMTMHHV | NAVY | M | 420</div>
              <div style={{ padding: "3px 6px" }}>9042 | TRTRHKV | SLATE | L | 380</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   02. PACKING LIST (EXCEL TO PRINTABLE PDF TRANSFORMATION)
============================================================================ */
function PackingPdfModule() {
  const [brand, setBrand] = useState("TOMMY BAHAMA");
  const [converted, setConverted] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            style={inputStyle}
          >
            <option value="TOMMY BAHAMA">BRAND: TOMMY BAHAMA</option>
            <option value="UNDER ARMOUR">BRAND: UNDER ARMOUR</option>
            <option value="TRAVIS MATHEW">BRAND: TRAVIS MATHEW</option>
          </select>
        </div>

        <button onClick={() => setConverted(!converted)} style={converted ? btnSuccess : btnPrimary}>
          {converted ? <><RotateCcw size={12} /> BACK_TO_XLSX</> : <><Printer size={12} /> CONVERT_TO_PDF</>}
        </button>
      </div>

      {/* Visual Stage */}
      <div style={{
        flex: 1,
        background: "var(--bg-panel)",
        border: "1px solid var(--border)",
        borderRadius: "2px",
        padding: "16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflowY: "auto"
      }}>
        {!converted ? (
          <div style={{ display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap", justifyContent: "center" }}>
            <div style={{ ...fileCardStyle, borderColor: "#16a34a", width: "170px" }}>
              <FileSpreadsheet size={34} color="#16a34a" />
              <div style={{ fontSize: "0.75rem", fontWeight: "bold", marginTop: "8px" }}>RAW_ORDER.xlsx</div>
              <div style={miniBadge}>UNFORMATTED DATA</div>
            </div>

            <ArrowRight size={24} color="var(--accent)" />

            <div
              onClick={() => setConverted(true)}
              style={{ ...fileCardStyle, borderColor: "#ef4444", borderStyle: "dashed", width: "170px", cursor: "pointer" }}
            >
              <FileText size={34} color="#ef4444" />
              <div style={{ fontSize: "0.75rem", fontWeight: "bold", marginTop: "8px" }}>PACKING_LIST.pdf</div>
              <div style={{ ...miniBadge, color: "var(--accent)" }}>CLICK TO RENDER</div>
            </div>
          </div>
        ) : (
          /* Printable White PDF Sheet inside Brutalist Frame */
          <div className="anim-pop" style={{
            width: "100%",
            maxWidth: "460px",
            background: "#ffffff",
            color: "#111827",
            border: "2px solid var(--accent)",
            padding: "16px 20px",
            fontFamily: "'Inter', sans-serif",
            boxShadow: "6px 6px 0px rgba(0,0,0,0.4)",
            display: "flex",
            flexDirection: "column",
            gap: "10px"
          }}>
            {/* PDF Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #111827", paddingBottom: "8px" }}>
              <div>
                <div style={{ fontSize: "0.95rem", fontWeight: "800", letterSpacing: "0.5px" }}>PACKING LIST</div>
                <div style={{ fontSize: "0.68rem", color: "#4b5563", fontWeight: "600" }}>
                  CLIENT: {brand} • INSPECTION COPY
                </div>
              </div>
              <div style={{ textAlign: "right", fontSize: "0.65rem", fontFamily: "monospace" }}>
                <div style={{ fontWeight: "bold", color: "#dc2626" }}>PDF_READY</div>
                <div>DOC #PL-2026-88</div>
              </div>
            </div>

            {/* Subtitle Block */}
            <div style={{ display: "flex", justifyContent: "space-between", background: "#f3f4f6", padding: "6px 10px", fontSize: "0.66rem", fontWeight: "600" }}>
              <span>PO: #9041-EXPORT</span>
              <span>CARTONS: 12</span>
              <span>TOTAL: 1,450 PCS</span>
            </div>

            {/* Clean Printable Table */}
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.68rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #111827", textAlign: "left", color: "#374151" }}>
                  <th style={{ padding: "4px 2px" }}>STYLE</th>
                  <th style={{ padding: "4px 2px" }}>COLOR</th>
                  <th style={{ padding: "4px 2px" }}>SIZE</th>
                  <th style={{ padding: "4px 2px", textAlign: "right" }}>QTY</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={{ padding: "5px 2px", fontWeight: "600" }}>TMTMHHV001</td>
                  <td style={{ padding: "5px 2px" }}>NAVY</td>
                  <td style={{ padding: "5px 2px" }}>M</td>
                  <td style={{ padding: "5px 2px", textAlign: "right", fontWeight: "700" }}>450</td>
                </tr>
                <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={{ padding: "5px 2px", fontWeight: "600" }}>TMTMHHV001</td>
                  <td style={{ padding: "5px 2px" }}>NAVY</td>
                  <td style={{ padding: "5px 2px" }}>L</td>
                  <td style={{ padding: "5px 2px", textAlign: "right", fontWeight: "700" }}>620</td>
                </tr>
                <tr>
                  <td style={{ padding: "5px 2px", fontWeight: "600" }}>TMTMHHV001</td>
                  <td style={{ padding: "5px 2px" }}>NAVY</td>
                  <td style={{ padding: "5px 2px" }}>XL</td>
                  <td style={{ padding: "5px 2px", textAlign: "right", fontWeight: "700" }}>380</td>
                </tr>
              </tbody>
            </table>

            {/* Footer Signature */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px dashed #9ca3af", paddingTop: "8px", fontSize: "0.62rem", color: "#4b5563" }}>
              <span>QC APPROVED: __________________</span>
              <span style={{ fontWeight: "bold", color: "#111827" }}>PAGE 1 OF 1</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   03. PNG BATCH CROPPER / MOVER (VISUAL CANVAS MOVEMENT)
============================================================================ */
function PngBatchModule() {
  const [action, setAction] = useState("idle"); // idle | moved | erased

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => setAction("moved")} style={action === "moved" ? btnSuccess : btnPrimary}>
            <Move size={12} /> CROP_&_MOVE_PART
          </button>
          <button
            onClick={() => setAction("erased")}
            style={{
              ...btnSecondary,
              borderColor: action === "erased" ? "#ef4444" : "var(--border)",
              color: action === "erased" ? "#ef4444" : "var(--text)"
            }}
          >
            <Eraser size={12} /> ERASE_REGION
          </button>
        </div>

        {action !== "idle" && (
          <button onClick={() => setAction("idle")} style={btnSecondary}>
            <RotateCcw size={12} /> RESET
          </button>
        )}
      </div>

      {/* Visual Artwork Canvas */}
      <div style={{
        flex: 1,
        background: "var(--bg-panel)",
        border: "1px solid var(--border)",
        borderRadius: "2px",
        padding: "14px",
        display: "flex",
        flexDirection: "column",
        gap: "10px"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "var(--text-muted)" }}>
          <span>CANVAS: ARTWORK_BATCH_001.PNG</span>
          <span style={{ color: action !== "idle" ? "#10b981" : "var(--accent)", fontWeight: "bold" }}>
            {action === "idle" ? "TARGET: 2,480 SIMILAR PNGs" : "BATCH APPLIED TO 2,480 PNGs"}
          </span>
        </div>

        <svg viewBox="0 0 360 155" style={{ width: "100%", flex: 1, background: "var(--bg-main)", border: "1px solid var(--border)" }}>
          <pattern id="checker" width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="var(--bg-panel)" opacity="0.6" />
            <rect x="6" y="6" width="6" height="6" fill="var(--bg-panel)" opacity="0.6" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#checker)" />

          {/* Main Static Artwork Frame */}
          <rect x="25" y="18" width="310" height="118" fill="var(--bg-panel)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="40" y="42" fill="var(--text)" fontSize="12" fontWeight="bold" fontFamily="monospace">GARMENT_LABEL_ARTWORK</text>
          <line x1="40" y1="50" x2="220" y2="50" stroke="var(--border)" strokeWidth="1" />
          <text x="40" y="68" fill="var(--text-muted)" fontSize="8" fontFamily="monospace">100% COTTON • MADE IN PERU</text>
          <text x="40" y="82" fill="var(--text-muted)" fontSize="8" fontFamily="monospace">RN# 86549 • CA# 58210</text>

          {/* Original Position Ghost (when moved or erased) */}
          {action !== "idle" && (
            <g>
              <rect x="40" y="96" width="96" height="28" fill="none" stroke="#ef4444" strokeWidth="1" strokeDasharray="3 3" />
              <text x="54" y="113" fill="#ef4444" fontSize="7" fontFamily="monospace">
                {action === "erased" ? "ALPHA_ERASED" : "CROPPED_SRC"}
              </text>
            </g>
          )}

          {/* Moving / Cropped Element (Price/Size Badge) */}
          <g
            style={{
              transform: action === "moved" ? "translate(185px, -64px)" : "translate(0px, 0px)",
              opacity: action === "erased" ? 0 : 1,
              transition: "all 0.65s cubic-bezier(0.22, 1, 0.36, 1)"
            }}
          >
            <rect
              x="40"
              y="96"
              width="96"
              height="28"
              fill="var(--bg-main)"
              stroke="var(--accent)"
              strokeWidth="1.8"
            />
            <text x="52" y="113" fill="var(--accent)" fontSize="9" fontWeight="bold" fontFamily="monospace">
              SIZE: XL | $49
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
   04. WINDOWS EXPLORER DIRECTORY GENERATOR (.EXE SIMULATION)
============================================================================ */
const SAMPLE_FOLDERS = [
  "OF-9001_TOMMY",
  "OF-9002_UNDER",
  "OF-9003_TRAVIS",
  "OF-9004_NIKE",
  "OF-9005_TOMMY",
  "OF-9006_POLO",
  "OF-9007_UNDER",
  "OF-9008_TRAVIS"
];

function WinDirExplorerModule() {
  const [createdCount, setCreatedCount] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (createdCount >= SAMPLE_FOLDERS.length) {
      setRunning(false);
      return;
    }
    const timer = setTimeout(() => {
      setCreatedCount((c) => c + 1);
    }, 180);
    return () => clearTimeout(timer);
  }, [running, createdCount]);

  const runExe = () => {
    setCreatedCount(0);
    setRunning(true);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", height: "100%" }}>
      {/* Simulated Windows Explorer Frame */}
      <div style={{
        flex: 1,
        background: "var(--bg-panel)",
        border: "1px solid var(--border)",
        borderRadius: "2px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}>
        {/* Explorer Top Bar */}
        <div style={{
          padding: "8px 12px",
          background: "var(--bg-main)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
          flexWrap: "wrap"
        }}>
          {/* Path Bar */}
          <div style={{
            flex: 1,
            minWidth: "180px",
            background: "var(--bg-panel)",
            border: "1px solid var(--border)",
            padding: "4px 8px",
            fontSize: "0.7rem",
            color: "var(--text-muted)",
            display: "flex",
            alignItems: "center",
            gap: "4px"
          }}>
            <HardDrive size={12} color="var(--accent)" />
            <span>C:</span>
            <ChevronRight size={11} />
            <span>Production</span>
            <ChevronRight size={11} />
            <span style={{ color: "var(--text)", fontWeight: "bold" }}>Orders_2026</span>
          </div>

          <button onClick={runExe} disabled={running} style={createdCount === SAMPLE_FOLDERS.length ? btnSuccess : btnPrimary}>
            <Play size={12} /> {running ? "RUNNING_EXE..." : "RUN mkdir_batch.exe"}
          </button>
        </div>

        {/* Explorer Grid View */}
        <div style={{
          flex: 1,
          padding: "16px",
          overflowY: "auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(115px, 1fr))",
          gap: "12px",
          alignContent: "start"
        }}>
          {createdCount === 0 && !running && (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "35px 10px", color: "var(--text-muted)", fontSize: "0.76rem" }}>
              This folder is empty. Click <strong>RUN mkdir_batch.exe</strong> to spawn directories.
            </div>
          )}

          {SAMPLE_FOLDERS.slice(0, createdCount).map((name) => (
            <div
              key={name}
              className="anim-pop"
              style={{
                background: "var(--bg-main)",
                border: "1px solid var(--border)",
                borderRadius: "2px",
                padding: "10px 8px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                textAlign: "center"
              }}
            >
              <Folder size={28} color="#eab308" fill="rgba(234, 179, 8, 0.2)" />
              <span style={{ fontSize: "0.66rem", color: "var(--text)", wordBreak: "break-all" }}>{name}</span>
            </div>
          ))}
        </div>

        {/* Explorer Status Bar */}
        <div style={{
          padding: "5px 12px",
          borderTop: "1px solid var(--border)",
          background: "var(--bg-main)",
          fontSize: "0.66rem",
          color: "var(--text-muted)",
          display: "flex",
          justifyContent: "space-between"
        }}>
          <span>{createdCount} items</span>
          <span style={{ color: createdCount === SAMPLE_FOLDERS.length ? "#10b981" : "var(--text-muted)" }}>
            {createdCount === SAMPLE_FOLDERS.length ? "BATCH_COMPLETE (SCALE: 1,500+ FOLDERS)" : "READY"}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   05. LABEL LAYOUT & LIVE SVG BARCODE STUDIO
============================================================================ */
function generateBarcodeBars(code) {
  const safe = code || "000000";
  const bars = [];
  let x = 8;
  for (let i = 0; i < safe.length; i++) {
    const val = safe.charCodeAt(i);
    const w1 = (val % 3) + 1;
    const g1 = ((val >> 1) % 2) + 1;
    const w2 = ((val >> 2) % 3) + 1;
    const g2 = ((val >> 3) % 2) + 2;
    bars.push({ x, w: w1 });
    x += w1 + g1;
    bars.push({ x, w: w2 });
    x += w2 + g2;
  }
  return { bars, totalWidth: Math.max(120, x + 8) };
}

function LabelStudioModule() {
  const [fontStyle, setFontStyle] = useState("monospace");
  const [sku, setSku] = useState("TMTM-88412-XL");
  const [brand, setBrand] = useState("APPAREL_LINE_PRO");

  const { bars, totalWidth } = useMemo(() => generateBarcodeBars(sku), [sku]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(200px, 1fr) minmax(220px, 1.15fr)", gap: "14px", height: "100%" }}>
      <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border)", borderRadius: "2px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>// LAYOUT_CONTROLS</div>

        <label style={labelStyle}>
          TYPOGRAPHY
          <select value={fontStyle} onChange={(e) => setFontStyle(e.target.value)} style={inputStyle}>
            <option value="monospace">Monospace Tech</option>
            <option value="sans-serif">Industrial Sans</option>
            <option value="serif">Editorial Serif</option>
          </select>
        </label>

        <label style={labelStyle}>
          BRAND_TITLE
          <input value={brand} onChange={(e) => setBrand(e.target.value)} style={inputStyle} />
        </label>

        <label style={labelStyle}>
          BARCODE_SKU (LIVE)
          <input
            value={sku}
            maxLength={18}
            onChange={(e) => setSku(e.target.value.toUpperCase())}
            style={{ ...inputStyle, borderColor: "var(--accent)", color: "var(--accent)", fontWeight: "bold" }}
          />
        </label>
      </div>

      <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border)", borderRadius: "2px", padding: "14px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          width: "230px",
          background: "#ffffff",
          color: "#09090b",
          border: "2px solid var(--accent)",
          padding: "14px",
          fontFamily: fontStyle,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          textAlign: "center"
        }}>
          <div style={{ fontSize: "0.6rem", borderBottom: "1px solid #09090b", paddingBottom: "4px", fontWeight: "bold" }}>
            300_DPI // RFID_LABEL
          </div>
          <div style={{ fontSize: "0.95rem", fontWeight: "800" }}>{brand}</div>
          <svg viewBox={`0 0 ${totalWidth} 38`} style={{ width: "100%", height: "38px" }}>
            {bars.map((b, i) => (
              <rect key={i} x={b.x} y="2" width={b.w} height="34" fill="#09090b" />
            ))}
          </svg>
          <div style={{ fontSize: "0.68rem", fontFamily: "monospace", letterSpacing: "2px", fontWeight: "bold" }}>
            {sku || "NO_DATA"}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   06. OPS ANALYTICS (SPARE PARTS WEAR + SIZE MRP BARS)
============================================================================ */
const INITIAL_PARTS = [
  { id: "BLADE-CS400", name: "Ultrasonic Cutter Blade", wear: 92 },
  { id: "HEAD-P486", name: "Thermal Printhead 300dpi", wear: 54 },
  { id: "BELT-DRV04", name: "Stepper Drive Belt", wear: 88 }
];

const SIZE_MRP = [
  { size: "S", stock: 1400, demand: 2200 },
  { size: "M", stock: 2100, demand: 4800 },
  { size: "L", stock: 3900, demand: 3500 },
  { size: "XL", stock: 900, demand: 1800 }
];

function OpsMrpModule() {
  const [parts, setParts] = useState(INITIAL_PARTS);

  const resetPart = (id) => {
    setParts((prev) => prev.map((p) => (p.id === id ? { ...p, wear: 0 } : p)));
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px", height: "100%" }}>
      {/* Spare Parts Lifecycle */}
      <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border)", borderRadius: "2px", padding: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "6px" }}>
          <Wrench size={12} color="var(--accent)" /> SPARE_PARTS_WEAR
        </div>

        {parts.map((p) => {
          const critical = p.wear >= 85;
          return (
            <div key={p.id} style={{ background: "var(--bg-main)", border: `1px solid ${critical ? "#ef4444" : "var(--border)"}`, padding: "8px 10px", borderRadius: "2px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px", fontSize: "0.7rem" }}>
                <span style={{ fontWeight: "bold" }}>{p.name}</span>
                {critical ? (
                  <button onClick={() => resetPart(p.id)} style={{ background: "#ef4444", color: "#fff", border: "none", padding: "2px 6px", fontSize: "0.62rem", cursor: "pointer", borderRadius: "2px", fontFamily: "var(--font-mono)" }}>
                    REPLACE
                  </button>
                ) : (
                  <span style={{ color: "#10b981", fontWeight: "bold" }}>{p.wear}%</span>
                )}
              </div>
              <div style={{ width: "100%", height: "6px", background: "var(--bg-panel)", border: "1px solid var(--border)" }}>
                <div style={{ width: `${p.wear}%`, height: "100%", background: critical ? "#ef4444" : "#10b981", transition: "width 0.3s ease" }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* MRP by Size Visual Bars */}
      <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border)", borderRadius: "2px", padding: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>// MRP_STOCK_VS_DEMAND (BY SIZE)</div>

        {SIZE_MRP.map((row) => {
          const deficit = Math.max(0, row.demand - row.stock);
          const stockPct = Math.min(100, Math.round((row.stock / 5000) * 100));
          const demandPct = Math.min(100, Math.round((row.demand / 5000) * 100));

          return (
            <div key={row.size} style={{ background: "var(--bg-main)", border: "1px solid var(--border)", padding: "8px 10px", borderRadius: "2px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", marginBottom: "5px" }}>
                <span style={{ fontWeight: "bold", color: "var(--accent)" }}>SIZE {row.size}</span>
                <span style={{ color: deficit > 0 ? "#ef4444" : "#10b981", fontWeight: "bold" }}>
                  {deficit > 0 ? `BUY +${deficit.toLocaleString()}` : "OK"}
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                <div style={{ height: "4px", width: `${stockPct}%`, background: "#10b981" }} title={`Stock: ${row.stock}`} />
                <div style={{ height: "4px", width: `${demandPct}%`, background: "var(--accent)", opacity: 0.7 }} title={`Demand: ${row.demand}`} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   SHARED COMPACT STYLES
============================================================================ */
const btnPrimary = {
  background: "var(--accent)",
  color: "var(--bg-main)",
  border: "1px solid var(--accent)",
  padding: "5px 11px",
  fontSize: "0.7rem",
  fontWeight: "bold",
  cursor: "pointer",
  borderRadius: "2px",
  fontFamily: "var(--font-mono)",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px"
};

const btnSecondary = {
  background: "var(--bg-panel)",
  color: "var(--text)",
  border: "1px solid var(--border)",
  padding: "5px 10px",
  fontSize: "0.7rem",
  fontWeight: "bold",
  cursor: "pointer",
  borderRadius: "2px",
  fontFamily: "var(--font-mono)",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px"
};

const btnSuccess = {
  background: "transparent",
  color: "#10b981",
  border: "1px solid #10b981",
  padding: "5px 11px",
  fontSize: "0.7rem",
  fontWeight: "bold",
  cursor: "pointer",
  borderRadius: "2px",
  fontFamily: "var(--font-mono)",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px"
};

const fileCardStyle = {
  background: "var(--bg-main)",
  border: "1px solid var(--border)",
  borderRadius: "2px",
  padding: "16px 14px",
  width: "150px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center"
};

const miniBadge = {
  marginTop: "6px",
  fontSize: "0.6rem",
  color: "var(--text-muted)",
  border: "1px solid var(--border)",
  padding: "2px 6px",
  borderRadius: "2px"
};

const inputStyle = {
  background: "var(--bg-main)",
  border: "1px solid var(--border)",
  color: "var(--text)",
  padding: "5px 8px",
  fontFamily: "var(--font-mono)",
  fontSize: "0.72rem",
  borderRadius: "2px"
};

const labelStyle = {
  fontSize: "0.66rem",
  color: "var(--text-muted)",
  display: "flex",
  flexDirection: "column",
  gap: "4px"
};

/* ============================================================================
   MAIN SHELL
============================================================================ */
export default function AutomationToolsDemo() {
  const [activeId, setActiveId] = useState(MODULES[0].id);
  const activeMod = MODULES.find((m) => m.id === activeId) || MODULES[0];

  return (
    <div style={{
      flex: 1,
      display: "flex",
      flexDirection: "row",
      background: "var(--bg-main)",
      color: "var(--text)",
      fontFamily: "var(--font-mono)",
      width: "100%",
      height: "100%",
      overflow: "hidden"
    }}>
      <style>{`
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.85); }
          100% { opacity: 1; transform: scale(1); }
        }
        .anim-pop {
          animation: popIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Sidebar */}
      <div style={{
        width: "185px",
        flexShrink: 0,
        background: "var(--bg-panel)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto"
      }}>
        <div style={{
          padding: "12px 14px",
          fontSize: "0.7rem",
          fontWeight: "bold",
          color: "var(--text-muted)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: "8px"
        }}>
          <Cpu size={14} color="var(--accent)" /> OPS_SUITE
        </div>

        <div style={{ padding: "8px", display: "flex", flexDirection: "column", gap: "5px" }}>
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = mod.id === activeId;
            return (
              <button
                key={mod.id}
                onClick={() => setActiveId(mod.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "9px 10px",
                  border: "1px solid",
                  borderColor: active ? "var(--accent)" : "transparent",
                  background: active ? "color-mix(in srgb, var(--accent) 12%, var(--bg-main))" : "transparent",
                  color: active ? "var(--text)" : "var(--text-muted)",
                  borderRadius: "2px",
                  cursor: "pointer",
                  textAlign: "left",
                  fontSize: "0.7rem",
                  fontWeight: active ? "bold" : "normal",
                  fontFamily: "var(--font-mono)"
                }}
              >
                <Icon size={14} style={{ color: active ? "var(--accent)" : "inherit", flexShrink: 0 }} />
                <span>{mod.code}_{mod.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Stage */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", background: "var(--bg-panel)", flexShrink: 0 }}>
          <div style={{ fontSize: "0.85rem", fontWeight: "bold" }}>&gt; {activeMod.name}</div>
          <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "2px" }}>// {activeMod.desc}</div>
        </div>

        <div style={{ flex: 1, padding: "14px", overflowY: "auto" }}>
          {activeId === "xlsx_merge" && <ExcelMergeModule />}
          {activeId === "packing_pdf" && <PackingPdfModule />}
          {activeId === "png_batch" && <PngBatchModule />}
          {activeId === "win_dirs" && <WinDirExplorerModule />}
          {activeId === "label_studio" && <LabelStudioModule />}
          {activeId === "ops_mrp" && <OpsMrpModule />}
        </div>
      </div>
    </div>
  );
}