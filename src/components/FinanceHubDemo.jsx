import { useState, useEffect, useRef } from 'react';
import { Wallet, TrendingUp, TrendingDown, Plus, CreditCard, Home, PieChart, LogOut, Activity } from 'lucide-react';

const INITIAL_INCOME = 3200.00; 

const DEMO_TRANSACTIONS = [
  { id: 1, title: 'Supermercado Metro', category: 'Comida', amount: 150.50, type: 'expense' },
  { id: 2, title: 'Spotify Premium', category: 'Entretenimiento', amount: 18.90, type: 'expense' },
  { id: 3, title: 'Cobro Alquiler Depa', category: 'Vivienda', amount: 800.00, type: 'income' }, 
];

export default function FinanceHubDemo() {
  const [balance, setBalance] = useState(INITIAL_INCOME);
  const [expenseTotal, setExpenseTotal] = useState(0);
  const [incomeTotal, setIncomeTotal] = useState(INITIAL_INCOME);
  
  const [transactions, setTransactions] = useState([
    { id: 0, title: 'Sueldo Mensual', category: 'Ingreso', amount: INITIAL_INCOME, type: 'income', date: 'Hoy' }
  ]);
  
  const [inputValue, setInputValue] = useState("");
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [highlightBalance, setHighlightBalance] = useState(false);

  const listEndRef = useRef(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transactions]);

  const runSimulation = () => {
    if (isSimulating) return;
    
    const currentTx = DEMO_TRANSACTIONS[simStep % DEMO_TRANSACTIONS.length];
    
    setIsSimulating(true);
    let text = currentTx.title;
    let index = 0;

    const typingInterval = setInterval(() => {
      setInputValue(text.slice(0, index + 1));
      index++;

      if (index === text.length) {
        clearInterval(typingInterval);
        
        setTimeout(() => {
          addTransaction(currentTx);
          setInputValue("");
          setIsSimulating(false);
          setSimStep(prev => prev + 1);
        }, 400);
      }
    }, 40); 
  };

  const addTransaction = (tx) => {
    const newTx = { ...tx, id: Date.now(), date: 'Hoy' };
    setTransactions(prev => [...prev, newTx]);

    if (tx.type === 'expense') {
        setExpenseTotal(prev => prev + tx.amount);
        setBalance(prev => prev - tx.amount);
    } else {
        setIncomeTotal(prev => prev + tx.amount);
        setBalance(prev => prev + tx.amount);
    }
    
    setHighlightBalance(true);
    setTimeout(() => setHighlightBalance(false), 800);
  };

  const formatMoney = (amount) => `S/ ${amount.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

  return (
    <div style={{ flex: 1, display: 'flex', width: '100%', height: '100%', fontFamily: "var(--font-sans)", background: "var(--bg-main)", color: "var(--text)" }}>
      
      {/* SIDEBAR TÉCNICA */}
      <div style={{ width: '50px', background: 'var(--bg-panel)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '15px 0', borderRight: '1px solid var(--border)' }}>
        
        {/* Logo con color de acento, bordes casi cuadrados */}
        <div style={{ width: '32px', height: '32px', background: 'var(--accent)', borderRadius: '2px', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'25px' }}>
            <Wallet color="var(--bg-main)" size={16} />
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', flex: 1 }}>
          <Activity color="var(--text)" size={18} style={{ cursor: "pointer", opacity: 1 }} />
          <CreditCard color="var(--text-muted)" size={18} style={{ cursor: "pointer", opacity: 0.5 }} />
          <PieChart color="var(--text-muted)" size={18} style={{ cursor: "pointer", opacity: 0.5 }} />
        </div>
        
        <LogOut color="var(--text-muted)" size={18} style={{ cursor: "pointer", opacity: 0.5 }} />
      </div>

      {/* ÁREA PRINCIPAL */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* HEADER SUPERIOR (Resumen Financiero) */}
        <div style={{ padding: '20px', background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)', zIndex: 10 }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px' }}>
                <div style={{ background: 'var(--bg-main)', padding: '15px', borderRadius: '2px', border: '1px solid var(--border)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '5px' }}>// TOTAL_INCOME</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981', fontFamily: 'var(--font-mono)' }}>{formatMoney(incomeTotal)}</div>
                </div>
                
                <div style={{ background: 'var(--bg-main)', padding: '15px', borderRadius: '2px', border: '1px solid var(--border)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '5px' }}>// MONTHLY_EXPENSES</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ef4444', fontFamily: 'var(--font-mono)' }}>{formatMoney(expenseTotal)}</div>
                </div>
                
                <div style={{ 
                  background: 'var(--bg-main)', padding: '15px', borderRadius: '2px', 
                  border: '1px solid', borderColor: highlightBalance ? 'var(--accent)' : 'var(--border)', 
                  transition: 'border-color 0.3s' 
                }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '5px' }}>// AVAILABLE_BALANCE</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{formatMoney(balance)}</div>
                </div>
            </div>

            {/* INPUT Y BOTÓN SIMULAR */}
            <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                    type="text" value={inputValue} placeholder="> Awaiting data input..." readOnly
                    style={{ flex: 1, padding: '10px 15px', borderRadius: '2px', border: '1px solid var(--border)', background: 'var(--bg-main)', color:'var(--text)', fontSize: '0.85rem', outline: 'none', fontFamily: 'var(--font-mono)' }}
                />
                <button 
                  onClick={runSimulation} 
                  disabled={isSimulating} 
                  style={{ 
                    background: isSimulating ? 'var(--bg-main)' : 'var(--accent)', 
                    color: isSimulating ? 'var(--text-muted)' : 'var(--bg-main)', 
                    border: '1px solid',
                    borderColor: isSimulating ? 'var(--border)' : 'var(--accent)',
                    padding: '0 20px', borderRadius: '2px', cursor: isSimulating ? 'not-allowed' : 'pointer', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px'
                  }}
                >
                    {isSimulating ? '[ PROCESSING ]' : <><Plus size={14}/> [ RUN_INSERT ]</>}
                </button>
            </div>
        </div>

        {/* LISTA DE TRANSACCIONES */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', background: 'var(--bg-main)' }}>
            <h4 style={{ color: 'var(--text-muted)', marginBottom: '15px', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>&gt; Transaction_Log</h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {transactions.map((tx) => (
                    <div key={tx.id} style={{ background: 'var(--bg-panel)', padding: '12px 15px', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--border)', borderLeft: `3px solid ${tx.type === 'income' ? '#10b981' : '#ef4444'}` }}>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            {/* Ícono Cuadrado, Cero Burbujas, Cero Fondos Pasteles */}
                            <div style={{ width: '32px', height: '32px', border: '1px solid var(--border)', background: 'var(--bg-main)', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {tx.type === 'income' ? <TrendingUp size={16} color="#10b981"/> : <TrendingDown size={16} color="#ef4444"/>}
                            </div>
                            <div>
                                <div style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text)' }}>{tx.title}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>[{tx.category.toUpperCase()}] • {tx.date}</div>
                            </div>
                        </div>
                        
                        <div style={{ fontWeight: 'bold', fontSize: '1rem', fontFamily: 'var(--font-mono)', color: tx.type === 'income' ? '#10b981' : '#ef4444' }}>
                            {tx.type === 'expense' ? '-' : '+'} {formatMoney(Math.abs(tx.amount))}
                        </div>
                    </div>
                ))}
                <div ref={listEndRef} style={{ height: "1px" }} />
            </div>
        </div>
      </div>
    </div>
  );
}