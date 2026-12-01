import { useState, useRef, useEffect } from 'react';
import { Box, Barcode, ArrowDownRight, ArrowUpRight, Terminal, ScanLine, Activity } from 'lucide-react';

const INITIAL_INVENTORY = [
  { sku: 'RFID-10042', name: 'RAW_MATERIAL_COTTON', zone: 'SEC-A', stock: 1250, min: 500, unit: 'KG' },
  { sku: 'RFID-10043', name: 'PACKING_BOX_L', zone: 'SEC-B', stock: 120, min: 200, unit: 'UN' },
  { sku: 'RFID-10044', name: 'POLYBAG_STANDARD', zone: 'SEC-B', stock: 8500, min: 1000, unit: 'UN' },
  { sku: 'RFID-10045', name: 'THERMAL_LABELS', zone: 'SEC-C', stock: 45, min: 100, unit: 'RL' }
];

export default function InventorySystemDemo() {
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [selectedSku, setSelectedSku] = useState(INITIAL_INVENTORY[0].sku);
  const [logs, setLogs] = useState([]);
  const [processing, setProcessing] = useState(false);
  const terminalEndRef = useRef(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const activeItem = inventory.find(i => i.sku === selectedSku);

  const addLog = (msg, type = 'info') => {
    setLogs(prev => [...prev, { time: new Date().toISOString().substring(11, 19), msg, type }]);
  };

  const handleTransaction = (type) => {
    if (processing) return;
    setProcessing(true);
    
    const qty = type === 'INBOUND' ? Math.floor(Math.random() * 500) + 50 : Math.floor(Math.random() * 100) + 10;
    
    addLog(`[REQ] Initiating ${type} for ${selectedSku}...`, 'sys');
    
    setTimeout(() => {
        addLog(`[SCAN] RFID Tag matched. Authorizing quantity: ${qty} ${activeItem.unit}`, 'info');
        
        setTimeout(() => {
            setInventory(prev => prev.map(item => {
                if (item.sku !== selectedSku) return item;
                const newStock = type === 'INBOUND' ? item.stock + qty : Math.max(0, item.stock - qty);
                return { ...item, stock: newStock };
            }));
            
            addLog(`[OK] DB Updated. New Stock: ${type === 'INBOUND' ? activeItem.stock + qty : activeItem.stock - qty}`, 'success');
            setProcessing(false);
        }, 800);
    }, 600);
  };

  return (
    <div style={{ 
        flex: 1, display: 'flex', flexDirection: 'column', 
        background: 'var(--bg-main)', color: 'var(--text)', 
        fontFamily: 'var(--font-mono)', width: '100%', height: '100%' 
    }}>
      
      {/* HEADER DE SISTEMA WMS */}
      <div style={{ 
          background: 'var(--bg-panel)', padding: '15px 20px', display: 'flex', 
          justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text)' }}>
            <ScanLine color="var(--accent)" size={16} />
            <span style={{ fontWeight: 'bold', fontSize: '0.85rem', textTransform: 'uppercase' }}>&gt; WMS_Auditor_Terminal</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>WH_ID: LIMA-01</span>
            <span style={{ color: '#10b981', fontSize: '0.75rem', fontWeight: 'bold' }} className="blink">[ ONLINE ]</span>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        
        {/* PANEL IZQUIERDO: MATRIZ DE INVENTARIO */}
        <div style={{ flex: 2, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border)' }}>
            
            <div style={{ padding: '10px 15px', background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)', fontSize: '0.7rem', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr', gap: '10px', fontWeight: 'bold' }}>
                <div>SKU (RFID)</div>
                <div>DESCRIPTION</div>
                <div>ZONE</div>
                <div style={{ textAlign: 'right' }}>STOCK</div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                {inventory.map((item) => {
                    const isSelected = selectedSku === item.sku;
                    const isLowStock = item.stock <= item.min;
                    
                    return (
                        <div 
                            key={item.sku}
                            onClick={() => setSelectedSku(item.sku)}
                            style={{ 
                                display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr', gap: '10px',
                                padding: '12px 10px', cursor: 'pointer', fontSize: '0.75rem',
                                background: isSelected ? 'color-mix(in srgb, var(--accent) 10%, transparent)' : 'transparent',
                                border: '1px solid', borderColor: isSelected ? 'var(--accent)' : 'transparent',
                                borderRadius: '2px', marginBottom: '4px', transition: 'all 0.1s',
                                alignItems: 'center'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isSelected ? 'var(--text)' : 'var(--text-muted)' }}>
                                <Barcode size={14} /> {item.sku}
                            </div>
                            <div style={{ color: 'var(--text)', fontWeight: isSelected ? 'bold' : 'normal' }}>{item.name}</div>
                            <div style={{ color: 'var(--text-muted)' }}>{item.zone}</div>
                            <div style={{ textAlign: 'right', fontWeight: 'bold', color: isLowStock ? '#ef4444' : (isSelected ? 'var(--accent)' : 'var(--text)') }}>
                                {item.stock} {item.unit}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        {/* PANEL DERECHO: CONTROL Y TERMINAL */}
        <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column', background: 'var(--bg-main)' }}>
            
            {/* Detalles del SKU Seleccionado */}
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginBottom: '15px' }}>// ACTIVE_CONTEXT: {activeItem.sku}</div>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '1.1rem', color: 'var(--text)', textTransform: 'uppercase' }}>{activeItem.name}</h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px', padding: '10px', background: 'var(--bg-panel)', border: '1px solid var(--border)', borderRadius: '2px' }}>
                    <div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '4px' }}>CURRENT_STOCK</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: activeItem.stock <= activeItem.min ? '#ef4444' : '#10b981' }}>{activeItem.stock} <span style={{ fontSize: '0.7rem' }}>{activeItem.unit}</span></div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '4px' }}>MIN_THRESHOLD</div>
                        <div style={{ fontSize: '1rem', color: 'var(--text)' }}>{activeItem.min} <span style={{ fontSize: '0.7rem' }}>{activeItem.unit}</span></div>
                    </div>
                </div>

                {/* Botones de Acción Industriales */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '15px' }}>
                    <button 
                        onClick={() => handleTransaction('INBOUND')}
                        disabled={processing}
                        style={{ 
                            background: 'transparent', color: '#10b981', border: '1px solid #10b981', 
                            padding: '10px', borderRadius: '2px', fontSize: '0.75rem', fontWeight: 'bold', 
                            cursor: processing ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px'
                        }}
                    >
                        <ArrowDownRight size={14}/> [ RECEIVE ]
                    </button>
                    <button 
                        onClick={() => handleTransaction('OUTBOUND')}
                        disabled={processing || activeItem.stock <= 0}
                        style={{ 
                            background: 'transparent', color: '#3b82f6', border: '1px solid #3b82f6', 
                            padding: '10px', borderRadius: '2px', fontSize: '0.75rem', fontWeight: 'bold', 
                            cursor: (processing || activeItem.stock <= 0) ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px'
                        }}
                    >
                        <ArrowUpRight size={14}/> [ DISPATCH ]
                    </button>
                </div>
            </div>

            {/* Terminal de Auditoría */}
            <div style={{ flex: 1, padding: '15px', background: 'var(--bg-panel)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '10px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                    <Terminal size={14} /> TRANSACTION_LOGS
                </div>
                
                <div style={{ flex: 1, overflowY: 'auto', fontSize: '0.7rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {logs.length === 0 && <div style={{ color: 'var(--border)' }}>&gt; NO_RECENT_ACTIVITY</div>}
                    
                    {logs.map((log, i) => {
                        let color = "var(--text-muted)";
                        if (log.type === 'sys') color = "var(--accent)";
                        if (log.type === 'success') color = "#10b981";
                        if (log.type === 'info') color = "var(--text)";
                        
                        return (
                            <div key={i} style={{ display: 'flex', gap: '10px', color: color }}>
                                <span style={{ color: 'var(--border)' }}>[{log.time}]</span>
                                <span>{log.msg}</span>
                            </div>
                        );
                    })}
                    {processing && <div><span className="cursor-block" style={{ background: "var(--accent)", width: '8px', height: '12px', display: 'inline-block' }}></span></div>}
                    <div ref={terminalEndRef} />
                </div>
            </div>

        </div>
      </div>
    </div>
  );
}