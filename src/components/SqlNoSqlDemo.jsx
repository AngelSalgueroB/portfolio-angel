import { useState, useEffect } from 'react';
import { Database, Server, Play, RotateCcw, Activity, HardDrive, Network } from 'lucide-react';

export default function SqlNoSqlDemo() {
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState('IDLE'); // IDLE, WRITE, JOIN, DONE
  
  // Métricas visuales
  const [sqlBlocks, setSqlBlocks] = useState(0);
  const [noSqlBlocks, setNoSqlBlocks] = useState(0);
  const [sqlNodes, setSqlNodes] = useState(0);
  const [noSqlNodes, setNoSqlNodes] = useState(0);
  
  const [sqlTime, setSqlTime] = useState(0);
  const [noSqlTime, setNoSqlTime] = useState(0);

  const TOTAL_BLOCKS = 40; // Cuadritos de escritura
  const TOTAL_NODES = 5;   // Nodos de JOIN

  const runBenchmark = () => {
    if (isRunning) return;
    setIsRunning(true);
    setPhase('WRITE');
    setSqlBlocks(0); setNoSqlBlocks(0);
    setSqlNodes(0); setNoSqlNodes(0);
    setSqlTime(0); setNoSqlTime(0);

    // FASE 1: ESCRITURAS (MongoDB gana)
    const writeInterval = 20;
    let sqlElapsed = 0;
    let noSqlElapsed = 0;

    const sqlWriteTarget = 2400; 
    const noSqlWriteTarget = 800;

    const writeTimer = setInterval(() => {
        sqlElapsed += writeInterval;
        noSqlElapsed += writeInterval;

        setSqlTime(Math.min(sqlElapsed, sqlWriteTarget));
        setSqlBlocks(Math.min(Math.floor((sqlElapsed / sqlWriteTarget) * TOTAL_BLOCKS), TOTAL_BLOCKS));

        setNoSqlTime(Math.min(noSqlElapsed, noSqlWriteTarget));
        setNoSqlBlocks(Math.min(Math.floor((noSqlElapsed / noSqlWriteTarget) * TOTAL_BLOCKS), TOTAL_BLOCKS));

        if (sqlElapsed >= sqlWriteTarget && noSqlElapsed >= noSqlWriteTarget) {
            clearInterval(writeTimer);
            setPhase('JOIN');
            
            // FASE 2: RELACIONES (PostgreSQL gana)
            let sqlJoinElapsed = 0;
            let noSqlJoinElapsed = 0;
            const sqlJoinTarget = 900;
            const noSqlJoinTarget = 3200;

            const joinTimer = setInterval(() => {
                sqlJoinElapsed += writeInterval;
                noSqlJoinElapsed += writeInterval;

                setSqlTime(sqlWriteTarget + Math.min(sqlJoinElapsed, sqlJoinTarget));
                setSqlNodes(Math.min(Math.floor((sqlJoinElapsed / sqlJoinTarget) * TOTAL_NODES), TOTAL_NODES));

                setNoSqlTime(noSqlWriteTarget + Math.min(noSqlJoinElapsed, noSqlJoinTarget));
                setNoSqlNodes(Math.min(Math.floor((noSqlJoinElapsed / noSqlJoinTarget) * TOTAL_NODES), TOTAL_NODES));

                if (sqlJoinElapsed >= sqlJoinTarget && noSqlJoinElapsed >= noSqlJoinTarget) {
                    clearInterval(joinTimer);
                    setPhase('DONE');
                    setIsRunning(false);
                }
            }, writeInterval);
        }
    }, writeInterval);
  };

  // Generador de grilla de bloques
  const renderBlocks = (filledCount, color) => {
    const blocks = [];
    for (let i = 0; i < TOTAL_BLOCKS; i++) {
      blocks.push(
        <div key={i} style={{
          height: '12px',
          background: i < filledCount ? color : 'var(--bg-main)',
          border: `1px solid ${i < filledCount ? color : 'var(--border)'}`,
          borderRadius: '1px',
          transition: 'background 0.1s'
        }} />
      );
    }
    return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '4px' }}>{blocks}</div>;
  };

  // Generador de nodos de red (JOINs)
  const renderNodes = (filledCount, color) => {
    const nodes = [];
    for (let i = 0; i < TOTAL_NODES; i++) {
      nodes.push(
        <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{
            width: '24px', height: '24px', 
            background: i < filledCount ? color : 'var(--bg-main)',
            border: `2px solid ${i < filledCount ? color : 'var(--border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: i < filledCount ? '#fff' : 'var(--text-muted)',
            fontWeight: 'bold', fontSize: '0.7rem'
          }}>
            T{i+1}
          </div>
          {i < TOTAL_NODES - 1 && (
            <div style={{
              height: '2px', width: '20px',
              background: i < filledCount - 1 ? color : 'var(--border)'
            }} />
          )}
        </div>
      );
    }
    return <div style={{ display: 'flex', alignItems: 'center', marginTop: '10px' }}>{nodes}</div>;
  };

  return (
    <div style={{ 
      flex: 1, display: 'flex', flexDirection: 'column', 
      background: 'var(--bg-main)', color: 'var(--text)', 
      fontFamily: 'var(--font-mono)', width: '100%', height: '100%' 
    }}>
      
      {/* HEADER: PANEL DE CONTROL */}
      <div style={{ padding: '15px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity color="var(--accent)" size={16} />
            <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>CLUSTER_TELEMETRY</span>
        </div>
        
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>[ IO_PAYLOAD: 1,000,000 ROWS ]</span>
          
          {phase === 'IDLE' && (
            <button onClick={runBenchmark} style={{ background: 'var(--accent)', color: 'var(--bg-main)', border: 'none', padding: '6px 15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', fontSize: '0.75rem' }}>
                <Play size={12} /> INJECT_LOAD
            </button>
          )}
          {phase === 'DONE' && (
             <button onClick={() => setPhase('IDLE')} style={{ background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
                <RotateCcw size={12} /> PURGE_CACHE
            </button>
          )}
          {(phase === 'WRITE' || phase === 'JOIN') && (
            <span style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 'bold' }} className="blink">[ {phase}_IN_PROGRESS ]</span>
          )}
        </div>
      </div>

      {/* ÁREA PRINCIPAL: COMPARATIVA LADO A LADO */}
      <div style={{ flex: 1, display: 'flex', padding: '20px', gap: '20px', overflow: 'hidden' }}>
        
        {/* COLUMNA IZQUIERDA: POSTGRESQL */}
        <div style={{ flex: 1, border: '1px solid #3b82f6', background: 'var(--bg-panel)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '15px', borderBottom: '1px solid #3b82f6', background: 'rgba(59, 130, 246, 0.05)', display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#3b82f6', fontWeight: 'bold' }}>
                    <Database size={16} /> NODE_01: SQL (PostgreSQL)
                </div>
                <div style={{ fontWeight: 'bold', color: 'var(--text)' }}>{sqlTime}ms</div>
            </div>
            
            <div style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
                {/* Metricas Escritura */}
                <div style={{ marginBottom: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '10px' }}>
                        <span><HardDrive size={12} style={{display:'inline', verticalAlign:'middle'}}/> RAW_INSERT_SPEED</span>
                        <span>{Math.round((sqlBlocks/TOTAL_BLOCKS)*100)}%</span>
                    </div>
                    {renderBlocks(sqlBlocks, '#3b82f6')}
                </div>

                {/* Metricas Relación */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '10px' }}>
                        <span><Network size={12} style={{display:'inline', verticalAlign:'middle'}}/> 5_TABLE_COMPLEX_JOIN</span>
                        <span>{sqlNodes}/{TOTAL_NODES} LINKED</span>
                    </div>
                    {renderNodes(sqlNodes, '#3b82f6')}
                </div>
            </div>
            
            {phase === 'DONE' && (
              <div style={{ padding: '10px 15px', borderTop: '1px solid #3b82f6', background: 'rgba(59, 130, 246, 0.1)', fontSize: '0.75rem', color: '#3b82f6' }}>
                &gt; RESULT: Winner in Relational Logic.
              </div>
            )}
        </div>

        {/* COLUMNA DERECHA: MONGODB */}
        <div style={{ flex: 1, border: '1px solid #10b981', background: 'var(--bg-panel)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '15px', borderBottom: '1px solid #10b981', background: 'rgba(16, 185, 129, 0.05)', display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 'bold' }}>
                    <Server size={16} /> NODE_02: NoSQL (MongoDB)
                </div>
                <div style={{ fontWeight: 'bold', color: 'var(--text)' }}>{noSqlTime}ms</div>
            </div>
            
            <div style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
                {/* Metricas Escritura */}
                <div style={{ marginBottom: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '10px' }}>
                        <span><HardDrive size={12} style={{display:'inline', verticalAlign:'middle'}}/> RAW_INSERT_SPEED</span>
                        <span>{Math.round((noSqlBlocks/TOTAL_BLOCKS)*100)}%</span>
                    </div>
                    {renderBlocks(noSqlBlocks, '#10b981')}
                </div>

                {/* Metricas Relación */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '10px' }}>
                        <span><Network size={12} style={{display:'inline', verticalAlign:'middle'}}/> AGGREGATION_PIPELINE (JOIN)</span>
                        <span>{noSqlNodes}/{TOTAL_NODES} LINKED</span>
                    </div>
                    {renderNodes(noSqlNodes, '#10b981')}
                </div>
            </div>

            {phase === 'DONE' && (
              <div style={{ padding: '10px 15px', borderTop: '1px solid #10b981', background: 'rgba(16, 185, 129, 0.1)', fontSize: '0.75rem', color: '#10b981' }}>
                &gt; RESULT: Winner in Raw Writes.
              </div>
            )}
        </div>

      </div>
    </div>
  );
}