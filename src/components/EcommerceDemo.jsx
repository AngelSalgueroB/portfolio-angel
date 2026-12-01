import { useState, useEffect } from 'react';
import { ShoppingCart, CreditCard, ArrowLeft, Trash2, CheckSquare, Store, Monitor, Watch, Headphones, Shirt, Database, Terminal, ShieldCheck } from 'lucide-react';

const PRODUCTS = [
  { id: 'SKU-801', name: 'MONITOR_4K_27', price: 850, stock: 14, icon: <Monitor size={14}/> },
  { id: 'SKU-802', name: 'SMARTWATCH_PRO', price: 350, stock: 8, icon: <Watch size={14}/> },
  { id: 'SKU-803', name: 'AUDIO_BASS_PLUS', price: 120, stock: 45, icon: <Headphones size={14}/> },
  { id: 'SKU-804', name: 'DENIM_JACKET_M', price: 150, stock: 12, icon: <Shirt size={14}/> }
];

export default function EcommerceDemo() {
  const [view, setView] = useState('store'); // store, cart, paying, success
  const [cart, setCart] = useState([]);
  const [payLogs, setPayLogs] = useState([]);

  const addToCart = (product) => {
    setCart([...cart, product]);
  };

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const total = cart.reduce((acc, item) => acc + item.price, 0);

  const processPayment = () => {
    setView('paying');
    setPayLogs([]);
    
    const steps = [
        "[SYS] Initiating secure gateway connection...",
        "[NET] Handshake with Stripe API [TLS 1.3]...",
        `[PAY] Tokenizing payload: ${cart.length} items | S/ ${total}.00`,
        "[AUTH] Requesting bank authorization...",
        "[OK] Charge approved. Generating receipt..."
    ];

    let current = 0;
    const interval = setInterval(() => {
        if(current >= steps.length) {
            clearInterval(interval);
            setTimeout(() => setView('success'), 600);
            return;
        }
        setPayLogs(prev => [...prev, steps[current]]);
        current++;
    }, 600);
  };

  return (
    <div style={{ 
        background: 'var(--bg-main)', color: 'var(--text)', 
        fontFamily: 'var(--font-mono)', width: '100%', height: '100%', 
        display: 'flex', flexDirection: 'column' 
    }}>
      
      {/* NAVEGACIÓN SUPERIOR TÉCNICA */}
      <div style={{ 
          background: 'var(--bg-panel)', padding: '15px 20px', display: 'flex', 
          justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {view !== 'store' && view !== 'success' && view !== 'paying' ? (
                <button 
                  onClick={() => setView('store')} 
                  style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', cursor: 'pointer', padding: '4px 8px', display:'flex', alignItems: 'center', gap: '5px', borderRadius: '2px', fontSize: '0.75rem', fontWeight: 'bold' }}
                >
                  <ArrowLeft size={12}/> [ BACK ]
                </button>
            ) : <Database color="var(--accent)" size={16} />}
            <span style={{ fontWeight: 'bold', fontSize: '0.85rem', textTransform: 'uppercase' }}>&gt; Retail_Inventory_DB</span>
        </div>
        
        {view === 'store' && (
            <button 
              onClick={() => setView('cart')} 
              style={{ 
                  background: cart.length > 0 ? 'var(--accent)' : 'transparent', 
                  color: cart.length > 0 ? 'var(--bg-main)' : 'var(--text-muted)', 
                  border: '1px solid', borderColor: cart.length > 0 ? 'var(--accent)' : 'var(--border)', 
                  padding: '6px 12px', borderRadius: '2px', fontSize: '0.75rem', fontWeight: 'bold', 
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s',
                  textTransform: 'uppercase'
              }}
            >
                <ShoppingCart size={14} /> 
                [ PAYLOAD: {cart.length} ]
            </button>
        )}
      </div>

      {/* VISTA 1: TIENDA (MATRIZ DE PRODUCTOS) */}
      {view === 'store' && (
        <div className="fade-in" style={{ padding: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-main)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '15px' }}>// QUERY: SELECT * FROM INVENTORY WHERE STATUS = 'ACTIVE'</div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 1fr', gap: '10px', padding: '10px', borderBottom: '1px solid var(--border)', fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>
                <div>SKU_ID</div>
                <div>DESCRIPTION</div>
                <div>STOCK</div>
                <div>PRICE</div>
                <div style={{ textAlign: 'right' }}>ACTION</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
                {PRODUCTS.map((p) => (
                    <div key={p.id} style={{ 
                        display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 1fr', gap: '10px', 
                        padding: '12px 10px', borderBottom: '1px dashed var(--border)', 
                        alignItems: 'center', fontSize: '0.75rem', transition: 'background 0.2s' 
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'color-mix(in srgb, var(--accent) 5%, transparent)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                    >
                        <div style={{ color: 'var(--text-muted)' }}>{p.id}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text)', fontWeight: 'bold' }}>
                            <span style={{ color: 'var(--accent)' }}>{p.icon}</span> {p.name}
                        </div>
                        <div style={{ color: 'var(--text)' }}>{p.stock} U.</div>
                        <div style={{ color: '#10b981', fontWeight: 'bold' }}>S/ {p.price}.00</div>
                        
                        <div style={{ textAlign: 'right' }}>
                            <button 
                              onClick={() => addToCart(p)} 
                              style={{ 
                                  background: 'transparent', color: 'var(--accent)', border: '1px solid var(--accent)', 
                                  padding: '4px 10px', borderRadius: '2px', fontSize: '0.7rem', cursor: 'pointer', 
                                  fontWeight: 'bold', fontFamily: 'var(--font-mono)' 
                              }}
                            >
                              [ APPEND ]
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* VISTA 2: CARRITO DE COMPRAS (ORDER PAYLOAD) */}
      {view === 'cart' && (
        <div className="fade-in" style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1, background: 'var(--bg-main)' }}>
            <h3 style={{ color: 'var(--text)', margin: '0 0 15px 0', fontSize: '0.9rem', textTransform: 'uppercase' }}>&gt; Transaction_Payload</h3>
            
            <div style={{ flex: 1, overflowY: 'auto', border: '1px solid var(--border)', background: 'var(--bg-panel)', padding: '10px', borderRadius: '2px' }}>
                {cart.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px', fontSize: '0.8rem' }}>// NULL_DATASET</div>
                ) : (
                    cart.map((item, index) => (
                        <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border)', padding: '10px 5px', marginBottom: '4px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ color: 'var(--accent)' }}>{item.icon}</span>
                                <div>
                                    <div style={{ color: 'var(--text)', fontSize: '0.8rem', fontWeight: 'bold' }}>{item.name}</div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{item.id}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ color: '#10b981', fontSize: '0.8rem', fontWeight: 'bold' }}>S/ {item.price}.00</div>
                                <button 
                                  onClick={() => removeFromCart(index)} 
                                  style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', cursor: 'pointer', padding: '4px', borderRadius: '2px', display: 'flex' }}
                                >
                                    <Trash2 size={12}/>
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            {cart.length > 0 && (
                <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text)', fontSize: '0.9rem', padding: '10px', background: 'var(--bg-panel)', border: '1px solid var(--border)', borderRadius: '2px' }}>
                        <span style={{ fontWeight: 'bold' }}>CALCULATED_TOTAL:</span>
                        <span style={{ color: '#10b981', fontWeight: 'bold' }}>S/ {total}.00</span>
                    </div>
                    <button 
                      onClick={processPayment} 
                      style={{ 
                          width: '100%', background: 'var(--accent)', color: 'var(--bg-main)', border: 'none', 
                          padding: '12px', borderRadius: '2px', fontWeight: 'bold', cursor: 'pointer', 
                          display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', 
                          fontSize: '0.85rem', textTransform: 'uppercase' 
                      }}
                    >
                        <CreditCard size={16}/> [ EXECUTE_TRANSACTION ]
                    </button>
                </div>
            )}
        </div>
      )}

      {/* VISTA 3: PROCESANDO PAGO (TERMINAL PASARELA) */}
      {view === 'paying' && (
        <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px', background: 'var(--bg-main)' }}>
             <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '15px' }}>// SECURE_GATEWAY_TERMINAL</div>
             <div style={{ 
                 flex: 1, background: 'var(--bg-panel)', border: '1px solid var(--border)', 
                 borderRadius: '2px', padding: '15px', fontSize: '0.75rem', color: 'var(--text)',
                 display: 'flex', flexDirection: 'column', gap: '8px'
             }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent)', marginBottom: '10px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                     <Terminal size={14}/> GATEWAY_STDOUT
                 </div>
                 {payLogs?.map((log, i) => {
                     let color = "var(--text-muted)";
                     if(log && log.includes("[PAY]")) color = "var(--text)";
                     if(log && log.includes("[OK]")) color = "#10b981";
                     return (
                        <div key={i} style={{ color: color }}>{log}</div>
                     )
                 })}
                 <div style={{ marginTop: '5px' }}>
                     <span className="cursor-block" style={{ background: "var(--accent)", width: '8px', height: '14px', display: 'inline-block' }}></span>
                 </div>
             </div>
        </div>
      )}

      {/* VISTA 4: COMPRA EXITOSA (RESUMEN TÉCNICO) */}
      {view === 'success' && (
        <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', textAlign: 'center', background: 'var(--bg-main)' }}>
             <div style={{ color: '#10b981', marginBottom: '20px' }}><ShieldCheck size={48} strokeWidth={1.5} /></div>
             <h3 style={{ color: '#10b981', margin: '0 0 10px 0', fontSize: '1.2rem', textTransform: 'uppercase', letterSpacing: '1px' }}>HTTP 200: OK</h3>
             
             <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)', padding: '15px', borderRadius: '2px', marginBottom: '25px', width: '100%', maxWidth: '350px', textAlign: 'left', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                 <div><span style={{color: 'var(--text)'}}>TX_ID:</span> {Math.random().toString(36).substring(2, 12).toUpperCase()}</div>
                 <div><span style={{color: 'var(--text)'}}>STATUS:</span> COMMITTED</div>
                 <div><span style={{color: 'var(--text)'}}>ITEMS_AFFECTED:</span> {cart.length}</div>
                 <div><span style={{color: 'var(--text)'}}>PAYLOAD_TOTAL:</span> S/ {total}.00</div>
             </div>

             <button 
                onClick={() => { setCart([]); setView('store'); }} 
                style={{ 
                    background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)', 
                    padding: '8px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 'bold', 
                    fontSize: '0.8rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase'
                }}
             >
                 [ CLOSE_SESSION ]
             </button>
        </div>
      )}

    </div>
  );
}