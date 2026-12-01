import { useState, useEffect, useRef } from 'react';
import { Folder, FileText, ChevronRight, ChevronDown, Search, Download, GraduationCap, FileCode, BookOpen, HardDrive, Terminal, Database } from 'lucide-react';

const ACADEMIC_DATA = [
  {
    id: 'c6', name: 'SEM_VI_SOFTWARE', courses: [
      { id: 'sw1', name: '/Ingenieria_Software_I', files: [
          { name: 'Syllabus_2024.pdf', size: '1.2 MB', type: 'doc' },
          { name: 'Diagramas_UML_Final.pdf', size: '3.5 MB', type: 'doc' },
          { name: 'Proyecto_Arquitectura.zip', size: '15 MB', type: 'archive' }
      ]},
      { id: 'bd2', name: '/Base_de_Datos_II', files: [
          { name: 'Lab_StoredProcedures.sql', size: '24 KB', type: 'code' },
          { name: 'Modelo_ER_Negocio.png', size: '2.1 MB', type: 'img' }
      ]}
    ]
  },
  {
    id: 'c7', name: 'SEM_VII_INTELLIGENCE', courses: [
      { id: 'ia1', name: '/Inteligencia_Artificial', files: [
          { name: 'Redes_Neuronales_Intro.pdf', size: '4.1 MB', type: 'doc' },
          { name: 'Dataset_Entrenamiento.csv', size: '55 MB', type: 'data' }
      ]},
      { id: 'tesis1', name: '/Taller_de_Tesis_I', files: [
          { name: 'Plantilla_Tesis_Oficial.docx', size: '1.2 MB', type: 'doc' },
          { name: 'Estado_del_Arte_Borrador.pdf', size: '800 KB', type: 'doc' }
      ]}
    ]
  },
  {
    id: 'c9', name: 'SEM_IX_ACTUAL', courses: [
      { id: 'gp', name: '/Gestion_de_Proyectos', files: [
          { name: 'Acta_Constitucion.pdf', size: '1.5 MB', type: 'doc' },
          { name: 'Cronograma_Gantt.mpp', size: '5 MB', type: 'data' }
      ]}
    ]
  }
];

export default function UniVaultDemo() {
  const [expandedCycles, setExpandedCycles] = useState(['c6', 'c7', 'c9']);
  const [selectedCourse, setSelectedCourse] = useState(ACADEMIC_DATA[2].courses[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [downloading, setDownloading] = useState(null);

  const toggleCycle = (id) => {
    setExpandedCycles(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const getIcon = (type) => {
    if (type === 'code') return <FileCode size={14} />;
    if (type === 'data') return <Database size={14} />;
    if (type === 'archive') return <FileText size={14} />;
    return <BookOpen size={14} />;
  };

  const simulateDownload = (fileName) => {
    if(downloading) return;
    setDownloading(fileName);
    setTimeout(() => {
        setDownloading(null);
    }, 1500);
  };

  return (
    <div style={{ 
      flex: 1, display: 'flex', flexDirection: 'row', 
      background: 'var(--bg-main)', color: 'var(--text)', 
      fontFamily: 'var(--font-mono)', width: '100%', height: '100%',
      border: '1px solid var(--border)'
    }}>
      
      {/* PANEL IZQUIERDO: DIRECTORIO (TREE) */}
      <div style={{ 
        width: '240px', background: 'var(--bg-panel)', borderRight: '1px solid var(--border)', 
        display: 'flex', flexDirection: 'column' 
      }}>
        <div style={{ 
            padding: '15px', borderBottom: '1px solid var(--border)', display:'flex', alignItems:'center', 
            gap:'8px', color:'var(--text-muted)', fontWeight:'bold', fontSize:'0.75rem', textTransform: 'uppercase' 
        }}>
            <HardDrive size={14} /> // CLOUD_STORAGE_S3
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
            {ACADEMIC_DATA.map(cycle => {
                const isOpen = expandedCycles.includes(cycle.id);

                return (
                    <div key={cycle.id}>
                        {/* Directorio Raíz */}
                        <div 
                            onClick={() => toggleCycle(cycle.id)}
                            style={{ 
                                padding: '8px 15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                                fontSize: '0.75rem', fontWeight: 'bold', color: isOpen ? 'var(--text)' : 'var(--text-muted)',
                                background: isOpen ? 'color-mix(in srgb, var(--accent) 5%, transparent)' : 'transparent',
                                transition: 'background 0.2s'
                            }}
                        >
                            {isOpen ? <ChevronDown size={14} color="var(--accent)"/> : <ChevronRight size={14}/>}
                            <Folder size={14} fill={isOpen ? "var(--accent)" : "none"} color={isOpen ? "var(--accent)" : "var(--text-muted)"} />
                            {cycle.name}
                        </div>

                        {/* Subdirectorios (Cursos) */}
                        {isOpen && (
                            <div style={{ paddingLeft: '32px', marginTop: '5px', marginBottom: '10px' }}>
                                {cycle.courses.map(course => {
                                    const isSelected = selectedCourse.id === course.id;
                                    return (
                                        <div 
                                            key={course.id}
                                            onClick={() => setSelectedCourse(course)}
                                            style={{ 
                                                padding: '6px 10px', cursor: 'pointer', fontSize: '0.75rem',
                                                color: isSelected ? 'var(--bg-main)' : 'var(--text-muted)',
                                                background: isSelected ? 'var(--accent)' : 'transparent',
                                                borderRadius: '2px', marginRight: '15px',
                                                display: 'flex', alignItems: 'center', gap: '8px',
                                                fontWeight: isSelected ? 'bold' : 'normal',
                                                transition: 'all 0.1s'
                                            }}
                                        >
                                            <Folder size={12} fill={isSelected ? "var(--bg-main)" : "none"} />
                                            {course.name}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
      </div>

      {/* PANEL DERECHO: VISOR DE ARCHIVOS Y TERMINAL BÚSQUEDA */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-main)' }}>
        
        {/* Barra de Comandos / Búsqueda */}
        <div style={{ 
            padding: '15px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel)',
            display: 'flex', alignItems: 'center', gap: '10px' 
        }}>
            <Terminal size={14} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 'bold' }}>&gt; find . -name</span>
            <input 
                type="text" 
                placeholder="*.*" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ 
                    flex: 1, padding: '6px 10px', borderRadius: '2px', 
                    border: '1px solid var(--border)', fontSize: '0.8rem', background: 'var(--bg-main)', color: 'var(--text)',
                    fontFamily: 'var(--font-mono)', outline: 'none'
                }}
            />
        </div>

        {/* Tabla de Archivos (SFTP Style) */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
            <div style={{ marginBottom: '15px', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>// PATH:</span> 
                <span style={{ color: 'var(--text)' }}>/root/{ACADEMIC_DATA.find(c => c.courses.includes(selectedCourse))?.name}{selectedCourse.name}</span>
            </div>

            {/* Cabecera de Tabla */}
            <div style={{ 
                display: 'grid', gridTemplateColumns: '3fr 1fr 1fr', gap: '10px', 
                padding: '10px', borderBottom: '1px solid var(--border)', 
                fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase'
            }}>
                <div>FILENAME</div>
                <div>SIZE</div>
                <div style={{ textAlign: 'right' }}>ACTION</div>
            </div>

            {/* Filas de Archivos */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                {selectedCourse.files.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase())).map((file, i) => (
                    <div key={i} style={{ 
                        display: 'grid', gridTemplateColumns: '3fr 1fr 1fr', gap: '10px', 
                        padding: '12px 10px', borderBottom: '1px dashed var(--border)', 
                        alignItems: 'center', fontSize: '0.75rem', transition: 'background 0.2s',
                        background: 'transparent'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'color-mix(in srgb, var(--accent) 5%, transparent)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text)' }}>
                            <span style={{ color: 'var(--accent)' }}>{getIcon(file.type)}</span>
                            {file.name}
                        </div>
                        <div style={{ color: 'var(--text-muted)' }}>{file.size}</div>
                        
                        <div style={{ textAlign: 'right' }}>
                            <button 
                                onClick={() => simulateDownload(file.name)}
                                disabled={downloading === file.name}
                                style={{ 
                                    border: '1px solid', borderColor: downloading === file.name ? 'var(--border)' : 'var(--accent)', 
                                    background: downloading === file.name ? 'var(--bg-panel)' : 'transparent', 
                                    color: downloading === file.name ? 'var(--text-muted)' : 'var(--accent)', 
                                    fontSize: '0.7rem', fontWeight: 'bold', padding: '4px 10px', borderRadius: '2px', 
                                    cursor: downloading === file.name ? 'wait' : 'pointer', fontFamily: 'var(--font-mono)' 
                                }}
                            >
                                {downloading === file.name ? '[ FETCHING... ]' : '[ PULL ]'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            {selectedCourse.files.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px', fontSize: '0.8rem' }}>
                    &gt; DIRECTORY_EMPTY
                </div>
            )}
        </div>
      </div>
    </div>
  );
}