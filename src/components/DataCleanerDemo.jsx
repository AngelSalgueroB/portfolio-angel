import { useState, useEffect, useRef } from 'react';
import { Play, FileCode, Database, Terminal, CheckCircle, AlertTriangle, ArrowRight, Settings } from 'lucide-react';

// --- DATOS MOCK PARA LA DEMO ---
const DIRTY_DATA = [
  { id: '1001', date: '2025/01/01', product: 'Laptop ', region: 'Norte', price: '1200', status: 'dirty' },
  { id: '1001', date: '2025/01/01', product: 'Laptop', region: 'Norte', price: '1200', status: 'error' }, 
  { id: '1002', date: '02-01-25', product: null, region: 'Sur', price: null, status: 'error' }, 
  { id: '1003', date: '2025/01/03', product: 'mOuSe', region: 'este', price: '25.50', status: 'dirty' }, 
];

const CLEAN_DATA = [
  { id: '1001', date: '2025-01-01', product: 'Laptop', region: 'NORTE', price: 1200.00, total: 1200.00 },
  { id: '1003', date: '2025-01-03', product: 'Mouse', region: 'ESTE', price: 25.50, total: 25.50 },
];

const PYTHON_CODE = `import pandas as pd
import numpy as np

class DataCleanerBot:
    def __init__(self, data_source):
        self.df = pd.read_csv(data_source)

    def transform(self):
        """Limpieza y Normalización Core"""
        print("[SYS] Iniciando proceso ETL...")
        
        # 1. Eliminar duplicados absolutos
        self.df.drop_duplicates(inplace=True)

        # 2. Manejo de Null/NaN
        self.df.dropna(subset=['Producto'], inplace=True)
        
        # 3. Normalización de Strings
        self.df['Producto'] = self.df['Producto'].str.title().strip()
        self.df['Region'] = self.df['Region'].str.upper()

        # 4. Cálculo de KPI
        self.df['Total'] = self.df['Cantidad'] * self.df['Precio']
        
        return self.df`;

export default function DataCleanerDemo() {
  const [activeTab, setActiveTab] = useState('code'); 
  const [logs, setLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);
  
  const terminalEndRef = useRef(null);

  // Auto-scroll para la terminal de Python
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const runSimulation = () => {
    if (isRunning) return;
    setIsRunning(true);
    setFinished(false);
    setLogs([]);
    setProgress(0);
    setActiveTab('run');

    const steps = [
      { msg: "> python etl_pipeline.py --mode=prod", delay: 500, type: 'cmd' },
      { msg: "[INFO] Cargando dataset 'ventas_raw.csv' (5,032 rows)...", delay: 1200, type: 'info' },
      { msg: "[WARN] Detectadas 412 filas con anomalías (NaN, Duplicates).", delay: 2000, type: 'warn' },
      { msg: "[EXEC] Aplicando drop_duplicates()...", delay: 2800, type: 'info' },
      { msg: "[EXEC] Normalizando strings (Upper/Title/Strip)...", delay: 3500, type: 'info' },
      { msg: "[EXEC] Calculando métrica 'Total' (Power BI Ready)...", delay: 4200, type: 'info' },
      { msg: "[INFO] Guardando 'ventas_clean_v2.csv'...", delay: 5000, type: 'info' },
      { msg: "[OK] Proceso ETL finalizado exitosamente. T=1.24s", delay: 5500, type: 'success' }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep >= steps.length) {
        clearInterval(interval);
        setIsRunning(false);
        setFinished(true);
        return;
      }
      const step = steps[currentStep];
      setLogs(prev => [...prev, step]);
      setProgress(((currentStep + 1) / steps.length) * 100);
      currentStep++;
    }, 700);
  };

  return (
    <div style={{ 
      background: 'var(--bg-main)', 
      fontFamily: 'var(--font-mono)',
      width: '100%',
      height: '100%', // Fluido al modal
      display: 'flex',
      flexDirection: 'column'
    }}>
      
      {/* TABS TÉCNICOS */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel)', height: '40px', flexShrink: 0 }}>
        <button 
          onClick={() => setActiveTab('code')} 
          style={{ 
            padding: '0 20px', 
            background: activeTab === 'code' ? 'var(--bg-main)' : 'transparent', 
            color: activeTab === 'code' ? 'var(--accent)' : 'var(--text-muted)', 
            border: 'none', 
            borderRight: '1px solid var(--border)', 
            borderTop: activeTab === 'code' ? '2px solid var(--accent)' : '2px solid transparent',
            cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.8rem', textTransform: 'uppercase' 
          }}
        >
          <FileCode size={14} /> src/etl_pipeline.py
        </button>
        <button 
          onClick={() => setActiveTab('run')} 
          style={{ 
            padding: '0 20px', 
            background: activeTab === 'run' ? 'var(--bg-main)' : 'transparent', 
            color: activeTab === 'run' ? 'var(--accent)' : 'var(--text-muted)', 
            border: 'none', 
            borderRight: '1px solid var(--border)', 
            borderTop: activeTab === 'run' ? '2px solid var(--accent)' : '2px solid transparent',
            cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.8rem', textTransform: 'uppercase' 
          }}
        >
          <Terminal size={14} /> stdout (Console)
        </button>
      </div>

      {/* ÁREA DE CONTENIDO */}
      <div style={{ padding: '20px', flex: 1, background: 'var(--bg-main)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        
        {/* VISTA: CÓDIGO FUENTE */}
        {activeTab === 'code' && (
          <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
             <pre style={{ margin: 0, color: 'var(--text)', fontSize: '0.85rem', lineHeight: '1.6', background: 'var(--bg-panel)', padding: '15px', border: '1px solid var(--border)', borderRadius: '2px', overflowX: 'auto', flex: 1 }}>
               {PYTHON_CODE.split('\n').map((line, i) => (
                 <div key={i} style={{ display: 'flex' }}>
                   <span style={{ color: 'var(--text-muted)', width: '30px', userSelect: 'none', textAlign: 'right', marginRight: '15px' }}>{i + 1}</span>
                   <span dangerouslySetInnerHTML={{ 
                     __html: line
                     .replace(/def |class |import |return /g, '<span style="color:var(--accent); font-weight:bold;">$&</span>')
                     .replace(/self/g, '<span style="color:#3b82f6">self</span>')
                     .replace(/".*?"/g, '<span style="color:#10b981">$&</span>')
                     .replace(/#.*/g, '<span style="color:var(--text-muted)">$&</span>') 
                   }} />
                 </div>
               ))}
             </pre>
             
             <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'flex-end' }}>
                <button 
                  onClick={() => setActiveTab('run')} 
                  style={{ 
                    background: 'var(--accent)', color: 'var(--bg-main)', border: 'none', 
                    padding: '8px 20px', borderRadius: '2px', cursor: 'pointer', fontSize:'0.85rem', 
                    display:'flex', gap:'8px', alignItems:'center', fontWeight: 'bold', textTransform: 'uppercase' 
                  }}
                >
                  <Play size={14} /> [ EXECUTE_SCRIPT ]
                </button>
             </div>
          </div>
        )}

        {/* VISTA: EJECUCIÓN / CONSOLA */}
        {activeTab === 'run' && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            
            {/* Pantalla de Espera */}
            {!isRunning && !finished && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px dashed var(--border)', background: 'var(--bg-panel)' }}>
                 <Database size={32} style={{ color: "var(--text-muted)", marginBottom: '15px' }} />
                 <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontSize: '0.85rem' }}>// Dataset Ready: ventas_raw.csv [5,032 rows]</p>
                 <button 
                  onClick={runSimulation} 
                  style={{ 
                    background: 'var(--accent)', color: 'var(--bg-main)', border: 'none', 
                    padding: '8px 25px', borderRadius: '2px', cursor: 'pointer', fontSize: '0.85rem', 
                    display:'inline-flex', gap:'8px', alignItems:'center', fontWeight: 'bold', textTransform: 'uppercase' 
                  }}
                >
                    <Settings size={16} /> [ START_ETL_PIPELINE ]
                 </button>
              </div>
            )}

            {/* Consola en Ejecución */}
            {(isRunning || finished) && (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                
                <div style={{ background: 'var(--bg-panel)', padding: '15px', borderRadius: '2px', border: '1px solid var(--border)', flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                  {logs.map((log, i) => {
                    let color = 'var(--text)';
                    if (log.type === 'cmd') color = 'var(--accent)';
                    if (log.type === 'warn') color = '#f59e0b'; // Naranja
                    if (log.type === 'success') color = '#10b981'; // Verde
                    if (log.type === 'info') color = 'var(--text-muted)';
                    
                    return (
                      <div key={i} style={{ marginBottom: '5px', color: color, fontSize: '0.85rem', lineHeight: '1.4' }}>
                        {log.msg}
                      </div>
                    );
                  })}
                  
                  {isRunning && (
                    <div style={{ marginTop: '5px' }}>
                      <span className="cursor-block" style={{ background: "var(--text)", width: '8px', height: '14px', display: 'inline-block' }}></span>
                    </div>
                  )}
                  <div ref={terminalEndRef} />
                </div>

                {/* Barra de Progreso */}
                {isRunning && (
                  <div style={{ width: '100%', height: '4px', background: 'var(--bg-panel)', border: '1px solid var(--border)', marginTop: '15px' }}>
                    <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.3s' }}></div>
                  </div>
                )}

                {/* Resultados Comparativos */}
                {finished && (
                  <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px' }}>
                      <div style={{ border: '1px solid #ef4444', borderRadius: '2px', padding: '12px', background: 'rgba(239, 68, 68, 0.05)' }}>
                         <div style={{ color:'#ef4444', fontSize:'0.75rem', fontWeight:'bold', marginBottom:'10px' }}>// [RAW_DATA] WITH ERRORS</div>
                         {DIRTY_DATA.slice(0,3).map((row, i) => (
                           <div key={i} style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginBottom: '5px' }}>
                             {row.id} | {row.product || 'NaN'} | {row.price || 'NaN'}
                           </div>
                         ))}
                      </div>
                      
                      <div style={{ border: '1px solid #10b981', borderRadius: '2px', padding: '12px', background: 'rgba(16, 185, 129, 0.05)' }}>
                         <div style={{ color:'#10b981', fontSize:'0.75rem', fontWeight:'bold', marginBottom:'10px' }}>// [CLEAN_DATA] NORMALIZED</div>
                         {CLEAN_DATA.slice(0,2).map((row, i) => (
                           <div key={i} style={{ fontSize:'0.75rem', color:'var(--text)', marginBottom: '5px' }}>
                             {row.id} | {row.product} | ${row.total}
                           </div>
                         ))}
                      </div>
                  </div>
                )}
                
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}