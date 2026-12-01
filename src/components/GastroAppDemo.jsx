import { useState, useEffect } from 'react';
import { Network, Terminal, CheckCircle, Disc, Square, Play, RotateCcw } from 'lucide-react';

export default function GastroAppDemo() {
  // Inicializamos la matriz de nodos (Mesas T1-T12)
  const initialNodes = Array.from({ length: 12 }, (_, i) => ({
    id: `T${String(i + 1).padStart(2, '0')}`,
    status: 'IDLE', // IDLE, PENDING, COOKING, READY
    threadId: null,
    payload: []
  }));

  // Metemos dos nodos precargados para que no empiece vacío
  initialNodes[0] = { id: 'T01', status: 'COOKING', threadId: 'TH_101', payload: ['HAMBURGUESA', 'PAPAS'] };
  initialNodes[3] = { id: 'T04', status: 'PENDING', threadId: 'TH_102', payload: ['CEVICHE', 'BEBIDA'] };

  const [nodes, setNodes] = useState(initialNodes);
  const [isSimulating, setIsSimulating] = useState(false);

  // Simulador de ruteo de red (llegan nuevos pedidos)
  useEffect(() => {
    if (!isSimulating) return;
    
    const interval = setInterval(() => {
      setNodes(prev => {
        // Buscar un nodo libre (IDLE)
        const idleNodes = prev.filter(n => n.status === 'IDLE');
        if (idleNodes.length === 0) return prev; // No hay capacidad
        
        const targetNode = idleNodes[Math.floor(Math.random() * idleNodes.length)];
        const newThread = `TH_${Math.floor(Math.random() * 900) + 100}`;
        
        const payloads = [
            ['LOMO_SALTADO'], ['PIZZA_FAM'], ['MAKI_ACEVICHADO'], ['PASTA_ALFREDO', 'VINO']
        ];
        const randomPayload = payloads[Math.floor(Math.random() * payloads.length)];
        
        return prev.map(n => 
          n.id === targetNode.id 
            ? { ...n, status: 'PENDING', threadId: newThread, payload: randomPayload } 
            : n
        );
      });
    }, 3000); // Entra petición cada 3 segundos

    return () => clearInterval(interval);
  }, [isSimulating]);

  // Avanzar estado del ciclo de vida (Máquina de estados)
  const advanceNodeStatus = (nodeId) => {
    setNodes(prev => prev.map(n => {
        if (n.id !== nodeId) return n;
        
        switch (n.status) {
          case 'PENDING': return { ...n, status: 'COOKING' };
          case 'COOKING': return { ...n, status: 'READY' };
          case 'READY':   return { ...n, status: 'IDLE', threadId: null, payload: [] }; // GC (Garbage Collection)
          default:        return n;
        }
    }));
  };

  const getNodeColor = (status) => {
    switch(status) {
        case 'IDLE':    return 'var(--border)';
        case 'PENDING': return '#ef4444'; // Rojo alarma
        case 'COOKING': return '#f59e0b'; // Naranja proceso
        case 'READY':   return '#10b981'; // Verde listo
        default:        return 'var(--border)';
    }
  };

  const getSystemLogs = () => {
    const active = nodes.filter(n => n.status !== 'IDLE').length;
    const pending = nodes.filter(n => n.status === 'PENDING').length;
    return `[ACTIVE_THREADS: ${active}/12] | [QUEUE_OVERLOAD: ${pending > 3 ? 'WARNING' : 'NORMAL'}]`;
  };

  return (
    <div style={{ 
      background: 'var(--bg-main)', 
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'var(--font-mono)',
      color: 'var(--text)'
    }}>
      
      {/* HEADER: PANEL DE CONTROL DE RED */}
      <div style={{ padding: '15px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Network color="var(--accent)" size={16} />
            <span style={{ fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'uppercase' }}>&gt; Node_Routing_Matrix</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{getSystemLogs()}</span>
            <button 
                onClick={() => setIsSimulating(!isSimulating)}
                style={{ 
                    background: isSimulating ? 'transparent' : 'var(--accent)', 
                    color: isSimulating ? 'var(--text)' : 'var(--bg-main)', 
                    border: isSimulating ? '1px solid var(--border)' : '1px solid var(--accent)', 
                    padding: '4px 12px', borderRadius: '2px', fontSize: '0.75rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
                }}
            >
                {isSimulating ? <><Square size={12}/> [ HALT_TRAFFIC ]</> : <><Play size={12}/> [ INJECT_TRAFFIC ]</>}
            </button>
        </div>
      </div>

      {/* ÁREA PRINCIPAL: MATRIZ DE NODOS (GRID TÉCNICO) */}
      <div style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
        
        {/* LEYENDA DEL SISTEMA */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width:'8px', height:'8px', background:'var(--border)' }}></div> STANDBY</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width:'8px', height:'8px', background:'#ef4444' }}></div> INBOUND_REQ</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width:'8px', height:'8px', background:'#f59e0b' }}></div> PROCESSING</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width:'8px', height:'8px', background:'#10b981' }}></div> RESOLVED</div>
        </div>

        {/* LA MATRIZ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
            {nodes.map((node) => {
                const color = getNodeColor(node.status);
                const isActive = node.status !== 'IDLE';

                return (
                    <div 
                        key={node.id}
                        onClick={() => advanceNodeStatus(node.id)}
                        style={{
                            background: 'var(--bg-panel)',
                            border: `1px solid ${isActive ? color : 'var(--border)'}`,
                            borderRadius: '2px',
                            padding: '10px',
                            cursor: isActive ? 'pointer' : 'default',
                            transition: 'border-color 0.2s',
                            display: 'flex',
                            flexDirection: 'column',
                            height: '110px'
                        }}
                    >
                        {/* Cabecera del Nodo */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '0.85rem', color: isActive ? color : 'var(--text-muted)' }}>{node.id}</span>
                            {isActive && <Disc size={12} className={node.status === 'PENDING' ? 'blink' : ''} style={{ color: color }} />}
                        </div>

                        {/* Cuerpo (Payload) */}
                        <div style={{ flex: 1, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {isActive ? (
                                <>
                                    <div style={{ color: 'var(--text)', marginBottom: '5px' }}>{node.threadId}</div>
                                    {node.payload.map((item, i) => (
                                        <div key={i}>&gt; {item}</div>
                                    ))}
                                </>
                            ) : (
                                <div style={{ color: 'var(--border)' }}>NO_SIGNAL</div>
                            )}
                        </div>
                        
                        {/* Estado Inferior */}
                        <div style={{ fontSize: '0.65rem', background: isActive ? `color-mix(in srgb, ${color} 15%, transparent)` : 'transparent', padding: '2px 5px', color: isActive ? color : 'var(--border)' }}>
                            [{node.status}]
                        </div>
                    </div>
                );
            })}
        </div>
      </div>
    </div>
  );
}