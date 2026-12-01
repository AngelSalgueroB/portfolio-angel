import { useState, useEffect } from 'react';
import {
  MapPin,
  Navigation,
  ShieldCheck,
  ThumbsUp,
  Trophy,
  Clock,
  User,
  Wallet,
  MessageSquare,
  Send,
  Check,
  RotateCcw,
  Plus,
  Minus,
  Crosshair,
  Star
} from 'lucide-react';

const DESTINATIONS = [
  {
    id: 'mercado',
    name: 'Mercado Central',
    distance: '1.8 km',
    eta: '5 min',
    basePrice: 5.0,
    coords: { x: 260, y: 55 },
    path: 'M 60 120 L 160 120 L 160 55 L 260 55',
    segments: [
      { len: 100, x1: 60, y1: 120, x2: 160, y2: 120 },
      { len: 65, x1: 160, y1: 120, x2: 160, y2: 55 },
      { len: 100, x1: 160, y1: 55, x2: 260, y2: 55 }
    ]
  },
  {
    id: 'plaza',
    name: 'Plaza Principal',
    distance: '2.6 km',
    eta: '7 min',
    basePrice: 6.5,
    coords: { x: 340, y: 155 },
    path: 'M 60 120 L 210 120 L 210 155 L 340 155',
    segments: [
      { len: 150, x1: 60, y1: 120, x2: 210, y2: 120 },
      { len: 35, x1: 210, y1: 120, x2: 210, y2: 155 },
      { len: 130, x1: 210, y1: 155, x2: 340, y2: 155 }
    ]
  },
  {
    id: 'estacion',
    name: 'Estación Tren / Bus',
    distance: '3.4 km',
    eta: '9 min',
    basePrice: 8.0,
    coords: { x: 330, y: 40 },
    path: 'M 60 120 L 210 120 L 210 40 L 330 40',
    segments: [
      { len: 150, x1: 60, y1: 120, x2: 210, y2: 120 },
      { len: 80, x1: 210, y1: 120, x2: 210, y2: 40 },
      { len: 120, x1: 210, y1: 40, x2: 330, y2: 40 }
    ]
  }
];

const INITIAL_HISTORY = [
  {
    id: 'TRG-8841',
    date: 'Hoy, 08:15',
    origin: 'Mi ubicación (Casa)',
    destination: 'Estación Tren / Bus',
    price: 8.0,
    driver: 'Carlos M. [B4K-912]',
    liked: true
  },
  {
    id: 'TRG-8810',
    date: 'Ayer, 18:40',
    origin: 'Plaza Principal',
    destination: 'Mi ubicación (Casa)',
    price: 6.5,
    driver: 'Luis R. [M2P-408]',
    liked: true
  }
];

const DAILY_GOAL = 15;
const GOAL_REWARD = 20.0;

function getPointAlongSegments(segments, progress) {
  const totalLen = segments.reduce((acc, s) => acc + s.len, 0);
  let target = (progress / 100) * totalLen;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (target <= seg.len || i === segments.length - 1) {
      const ratio = seg.len === 0 ? 0 : Math.min(Math.max(target / seg.len, 0), 1);
      return {
        x: seg.x1 + (seg.x2 - seg.x1) * ratio,
        y: seg.y1 + (seg.y2 - seg.y1) * ratio
      };
    }
    target -= seg.len;
  }
  return { x: 60, y: 120 };
}

export default function MotoTaxiDemo() {
  // Navegación principal: passenger | driver | history
  const [activeView, setActiveView] = useState('passenger');

  // Máquina de estados del viaje: select_dest | searching | assigned | in_transit | completed
  const [tripState, setTripState] = useState('select_dest');
  const [selectedDest, setSelectedDest] = useState(DESTINATIONS[0]);
  const [offeredPrice, setOfferedPrice] = useState(DESTINATIONS[0].basePrice);
  const [progress, setProgress] = useState(0);
  const [routeShared, setRouteShared] = useState(false);
  const [tripLiked, setTripLiked] = useState(false);

  // Chat rápido pasajero-conductor
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'DRIVER', text: 'Voy en camino a tu puerta. Moto TVS Roja.' }
  ]);

  // Estado compartido del Conductor (Dashboard + Premios + Likes)
  const [driverStats, setDriverStats] = useState({
    earnings: 94.5,
    tripsToday: 14,
    likes: 128,
    rating: 4.9,
    bonusClaimed: false
  });

  // Historial compartido
  const [history, setHistory] = useState(INITIAL_HISTORY);

  // Simulación del recorrido en tránsito
  useEffect(() => {
    if (tripState !== 'in_transit') return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          finalizeTrip();
          return 100;
        }
        return prev + 2;
      });
    }, 60);

    return () => clearInterval(interval);
  }, [tripState]);

  const handleSelectDest = (dest) => {
    setSelectedDest(dest);
    setOfferedPrice(dest.basePrice);
  };

  const adjustPrice = (delta) => {
    setOfferedPrice((prev) => Math.max(3.5, Number((prev + delta).toFixed(2))));
  };

  const requestRide = () => {
    setTripState('searching');
    setProgress(0);
    setRouteShared(false);
    setTripLiked(false);
    setShowChat(false);
    setChatMessages([{ sender: 'DRIVER', text: 'Voy en camino a tu puerta. Moto TVS Roja.' }]);

    setTimeout(() => {
      setTripState('assigned');
    }, 1200);
  };

  const sendQuickMessage = (msg) => {
    setChatMessages((prev) => [...prev, { sender: 'USER', text: msg }]);
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        { sender: 'DRIVER', text: 'Perfecto, ya estoy afuera en el punto GPS.' }
      ]);
    }, 700);
  };

  const startTransit = () => {
    setShowChat(false);
    setTripState('in_transit');
  };

  const finalizeTrip = () => {
    const newId = `TRG-${Math.floor(8900 + Math.random() * 999)}`;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    setTripState('completed');

    setDriverStats((prev) => {
      const nextTrips = prev.tripsToday + 1;
      const reachedBonus = nextTrips >= DAILY_GOAL && !prev.bonusClaimed;
      return {
        ...prev,
        earnings: Number((prev.earnings + offeredPrice + (reachedBonus ? GOAL_REWARD : 0)).toFixed(2)),
        tripsToday: nextTrips,
        bonusClaimed: prev.bonusClaimed || reachedBonus
      };
    });

    setHistory((prev) => [
      {
        id: newId,
        date: `Hoy, ${timeStr}`,
        origin: 'Mi ubicación (GPS)',
        destination: selectedDest.name,
        price: offeredPrice,
        driver: 'Carlos M. [B4K-912]',
        liked: false
      },
      ...prev
    ]);
  };

  const handleGiveLike = () => {
    if (tripLiked) return;
    setTripLiked(true);
    setDriverStats((prev) => ({ ...prev, likes: prev.likes + 1 }));
    setHistory((prev) =>
      prev.map((item, idx) => (idx === 0 ? { ...item, liked: true } : item))
    );
  };

  const resetTrip = () => {
    setTripState('select_dest');
    setProgress(0);
    setShowChat(false);
    setRouteShared(false);
    setTripLiked(false);
  };

  const driverAcceptIncoming = () => {
    setActiveView('passenger');
    setTripState('in_transit');
    setProgress(0);
  };

  const motoPos = getPointAlongSegments(selectedDest.segments, progress);
  const goalPct = Math.min(100, Math.round((driverStats.tripsToday / DAILY_GOAL) * 100));

  return (
    <div
      style={{
        background: 'var(--bg-main)',
        color: 'var(--text)',
        fontFamily: 'var(--font-mono)',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* BARRA SUPERIOR TORIGO */}
      <div
        style={{
          background: 'var(--bg-panel)',
          padding: '10px 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              background: 'var(--accent)',
              color: 'var(--bg-main)',
              padding: '2px 7px',
              fontWeight: 'bold',
              fontSize: '0.75rem',
              borderRadius: '2px'
            }}
          >
            TORIGO
          </span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Crosshair size={12} color="#10b981" /> GPS_AUTO_LOCK
          </span>
        </div>

        {/* SELECTOR DE ROL / VISTA */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {[
            { id: 'passenger', label: 'PASAJERO' },
            { id: 'driver', label: 'CONDUCTOR' },
            { id: 'history', label: `HISTORIAL (${history.length})` }
          ].map((tab) => {
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                style={{
                  background: active ? 'var(--accent)' : 'var(--bg-main)',
                  color: active ? 'var(--bg-main)' : 'var(--text-muted)',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                  padding: '4px 10px',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  borderRadius: '2px',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      {activeView === 'history' ? (
        /* --- VISTA 3: HISTORIAL DE VIAJES --- */
        <div style={{ flex: 1, padding: '18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            // RIDE_HISTORY_LOG // SEGURIDAD Y TRAZABILIDAD DE TARIFAS
          </div>

          {history.map((item) => (
            <div
              key={item.id}
              style={{
                background: 'var(--bg-panel)',
                border: '1px solid var(--border)',
                borderLeft: '3px solid var(--accent)',
                borderRadius: '2px',
                padding: '12px 14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 'bold', color: 'var(--text)' }}>
                  {item.origin} → {item.destination}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <span>{item.id}</span>
                  <span>{item.date}</span>
                  <span>{item.driver}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {item.liked && (
                  <span
                    style={{
                      fontSize: '0.68rem',
                      color: '#10b981',
                      border: '1px solid #10b981',
                      padding: '2px 6px',
                      borderRadius: '2px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <ThumbsUp size={10} /> RECOMENDADO
                  </span>
                )}
                <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                  S/ {item.price.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* --- VISTA DUAL: MAPA + PANEL DE CONTROL --- */
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(240px, 1.15fr) minmax(260px, 1fr)', overflow: 'hidden' }}>
          
          {/* COLUMNA IZQUIERDA: MAPA URBANO EN VIVO */}
          <div style={{ position: 'relative', borderRight: '1px solid var(--border)', background: 'var(--bg-main)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                zIndex: 4,
                background: 'var(--bg-panel)',
                border: '1px solid var(--border)',
                padding: '4px 8px',
                fontSize: '0.68rem',
                color: 'var(--text-muted)',
                borderRadius: '2px'
              }}
            >
              ORIGEN: <strong style={{ color: '#10b981' }}>MI_UBICACIÓN (AUTO)</strong>
            </div>

            <svg viewBox="0 0 400 200" style={{ width: '100%', height: '100%' }}>
              <pattern id="torigo-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--border)" strokeWidth="0.5" opacity="0.4" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#torigo-grid)" />

              {/* Manzanas urbanas */}
              <g opacity="0.35">
                <rect x="20" y="20" width="120" height="80" fill="var(--bg-panel)" stroke="var(--border)" strokeWidth="1" />
                <rect x="180" y="75" width="140" height="30" fill="var(--bg-panel)" stroke="var(--border)" strokeWidth="1" />
                <rect x="20" y="140" width="170" height="45" fill="var(--bg-panel)" stroke="var(--border)" strokeWidth="1" />
                <rect x="230" y="170" width="140" height="20" fill="var(--bg-panel)" stroke="var(--border)" strokeWidth="1" />
              </g>

              {/* Ruta proyectada */}
              <path
                d={selectedDest.path}
                fill="none"
                stroke="var(--border)"
                strokeWidth="4"
                strokeDasharray="5 4"
              />

              {/* Ruta recorrida */}
              {(tripState === 'in_transit' || tripState === 'completed') && (
                <path
                  d={selectedDest.path}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="3"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 - progress}
                />
              )}

              {/* Pin Origen (Posición actual por defecto) */}
              <g transform="translate(60, 120)">
                <circle r="10" fill="color-mix(in srgb, #10b981 18%, transparent)" />
                <rect x="-4" y="-4" width="8" height="8" fill="#10b981" stroke="var(--bg-main)" strokeWidth="1.5" />
                <text x="10" y="-8" fill="#10b981" fontSize="8" fontFamily="monospace" fontWeight="bold">
                  TU CASA
                </text>
              </g>

              {/* Pin Destino seleccionado */}
              <g transform={`translate(${selectedDest.coords.x}, ${selectedDest.coords.y})`}>
                <rect x="-5" y="-5" width="10" height="10" fill="var(--accent)" stroke="var(--bg-main)" strokeWidth="1.5" />
                <text x="-28" y="-10" fill="var(--text)" fontSize="8" fontFamily="monospace" fontWeight="bold">
                  {selectedDest.name.toUpperCase()}
                </text>
              </g>

              {/* Mototaxi en movimiento */}
              {(tripState === 'assigned' || tripState === 'in_transit' || tripState === 'completed') && (
                <g style={{ transform: `translate(${motoPos.x}px, ${motoPos.y}px)`, transition: 'transform 0.06s linear' }}>
                  <circle r="11" fill="color-mix(in srgb, var(--accent) 25%, transparent)" />
                  <rect x="-5" y="-5" width="10" height="10" fill="var(--accent)" stroke="var(--bg-main)" strokeWidth="1.5" />
                </g>
              )}
            </svg>

            {/* Footer de seguridad en mapa */}
            <div
              style={{
                padding: '8px 12px',
                borderTop: '1px solid var(--border)',
                background: 'var(--bg-panel)',
                fontSize: '0.68rem',
                color: 'var(--text-muted)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <ShieldCheck size={12} color="#10b981" /> CONDUCTORES VERIFICADOS
              </span>
              <span>
                {selectedDest.distance} • {selectedDest.eta}
              </span>
            </div>
          </div>

          {/* COLUMNA DERECHA: DRAWER PASAJERO O DASHBOARD CONDUCTOR */}
          <div style={{ padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', background: 'var(--bg-panel)' }}>
            
            {activeView === 'passenger' ? (
              /* ==================== FLUJO PASAJERO ==================== */
              <>
                {tripState === 'select_dest' && (
                  <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      // 01_ORIGEN_AUTOMÁTICO
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-main)',
                        border: '1px solid #10b981',
                        borderRadius: '2px',
                        padding: '8px 10px',
                        fontSize: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text)' }}>
                        <MapPin size={14} color="#10b981" /> Mi ubicación actual (Puerta)
                      </span>
                      <span style={{ fontSize: '0.65rem', color: '#10b981' }}>DEFAULT</span>
                    </div>

                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      // 02_ELIGE_TU_DESTINO
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {DESTINATIONS.map((dest) => {
                        const isSel = selectedDest.id === dest.id;
                        return (
                          <button
                            key={dest.id}
                            onClick={() => handleSelectDest(dest)}
                            style={{
                              background: isSel ? 'color-mix(in srgb, var(--accent) 12%, var(--bg-main))' : 'var(--bg-main)',
                              border: `1px solid ${isSel ? 'var(--accent)' : 'var(--border)'}`,
                              borderRadius: '2px',
                              padding: '8px 10px',
                              color: 'var(--text)',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.75rem',
                              textAlign: 'left'
                            }}
                          >
                            <span>
                              <strong>{dest.name}</strong>
                              <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                                {dest.distance} • {dest.eta}
                              </span>
                            </span>
                            <span style={{ color: isSel ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 'bold' }}>
                              S/ {dest.basePrice.toFixed(2)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Oferta de precio justo tipo inDrive */}
                    <div
                      style={{
                        background: 'var(--bg-main)',
                        border: '1px solid var(--border)',
                        borderRadius: '2px',
                        padding: '10px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>TU OFERTA (PRECIO JUSTO)</div>
                        <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                          S/ {offeredPrice.toFixed(2)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => adjustPrice(-0.5)}
                          style={{
                            background: 'var(--bg-panel)',
                            border: '1px solid var(--border)',
                            color: 'var(--text)',
                            padding: '6px 8px',
                            cursor: 'pointer',
                            borderRadius: '2px'
                          }}
                        >
                          <Minus size={12} />
                        </button>
                        <button
                          onClick={() => adjustPrice(0.5)}
                          style={{
                            background: 'var(--bg-panel)',
                            border: '1px solid var(--border)',
                            color: 'var(--text)',
                            padding: '6px 8px',
                            cursor: 'pointer',
                            borderRadius: '2px'
                          }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={requestRide}
                      style={{
                        marginTop: 'auto',
                        width: '100%',
                        background: 'var(--accent)',
                        color: 'var(--bg-main)',
                        border: 'none',
                        padding: '10px',
                        borderRadius: '2px',
                        fontWeight: 'bold',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      [ PEDIR MOTO A MI PUERTA • S/ {offeredPrice.toFixed(2)} ]
                    </button>
                  </div>
                )}

                {tripState === 'searching' && (
                  <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '10px', textAlign: 'center' }}>
                    <Navigation size={26} color="var(--accent)" className="blink" />
                    <div style={{ fontSize: '0.82rem', fontWeight: 'bold' }}>BUSCANDO MOTO VERIFICADA...</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      Enviando oferta de S/ {offeredPrice.toFixed(2)} hacia {selectedDest.name}
                    </div>
                  </div>
                )}

                {tripState === 'assigned' && (
                  <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%' }}>
                    <div style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 'bold' }}>
                      ● CONDUCTOR ASIGNADO — LLEGANDO A TU PUERTA
                    </div>

                    <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '10px', borderRadius: '2px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ border: '1px solid var(--accent)', padding: '6px', color: 'var(--accent)' }}>
                            <User size={15} />
                          </div>
                          <div>
                            <div style={{ fontSize: '0.82rem', fontWeight: 'bold' }}>Carlos Mendoza</div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>PLACA: B4K-912</span>
                              <span style={{ color: '#f59e0b', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                                <Star size={10} fill="#f59e0b" /> {driverStats.rating}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.68rem', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <ThumbsUp size={11} /> {driverStats.likes}
                        </span>
                      </div>
                    </div>

                    {showChat ? (
                      <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '8px', borderRadius: '2px', display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.7rem' }}>
                          {chatMessages.map((m, i) => (
                            <div key={i} style={{ textAlign: m.sender === 'USER' ? 'right' : 'left', color: m.sender === 'USER' ? 'var(--accent)' : 'var(--text)' }}>
                              [{m.sender}]: {m.text}
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={() => sendQuickMessage('Ya salgo de casa, gracias.')}
                          style={{
                            background: 'var(--bg-panel)',
                            border: '1px solid var(--border)',
                            color: 'var(--text)',
                            padding: '5px',
                            fontSize: '0.68rem',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '5px',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          <Send size={11} /> Enviar: "Ya salgo de casa"
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <button
                          onClick={() => setShowChat(true)}
                          style={{
                            background: 'var(--bg-main)',
                            border: '1px solid var(--border)',
                            color: 'var(--text)',
                            padding: '8px',
                            fontSize: '0.7rem',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '5px',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          <MessageSquare size={12} /> CHAT
                        </button>
                        <button
                          onClick={resetTrip}
                          style={{
                            background: 'transparent',
                            border: '1px solid #ef4444',
                            color: '#ef4444',
                            padding: '8px',
                            fontSize: '0.7rem',
                            cursor: 'pointer',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          CANCELAR
                        </button>
                      </div>
                    )}

                    <button
                      onClick={startTransit}
                      style={{
                        marginTop: 'auto',
                        width: '100%',
                        background: 'var(--accent)',
                        color: 'var(--bg-main)',
                        border: 'none',
                        padding: '10px',
                        borderRadius: '2px',
                        fontWeight: 'bold',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      [ ABORDAR E INICIAR VIAJE ]
                    </button>
                  </div>
                )}

                {tripState === 'in_transit' && (
                  <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                      ● VIAJE EN CURSO — {Math.floor(progress)}%
                    </div>

                    <div style={{ width: '100%', height: '6px', background: 'var(--bg-main)', border: '1px solid var(--border)' }}>
                      <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.08s linear' }} />
                    </div>

                    <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '10px', fontSize: '0.72rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div>DESTINO: <strong>{selectedDest.name}</strong></div>
                      <div>TARIFA ACORDADA: <strong style={{ color: '#10b981' }}>S/ {offeredPrice.toFixed(2)}</strong></div>
                      <div>UNIDAD: <strong>Carlos M. • B4K-912</strong></div>
                    </div>

                    <button
                      onClick={() => setRouteShared(true)}
                      style={{
                        marginTop: 'auto',
                        background: routeShared ? 'transparent' : 'var(--bg-main)',
                        border: `1px solid ${routeShared ? '#10b981' : 'var(--border)'}`,
                        color: routeShared ? '#10b981' : 'var(--text)',
                        padding: '9px',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '6px',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      <ShieldCheck size={14} />
                      {routeShared ? 'UBICACIÓN COMPARTIDA EN VIVO' : 'COMPARTIR RUTA (SEGURIDAD)'}
                    </button>
                  </div>
                )}

                {tripState === 'completed' && (
                  <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 'bold', fontSize: '0.85rem' }}>
                      <Check size={16} /> LLEGADA CONFIRMADA
                    </div>

                    <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '10px', fontSize: '0.74rem', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <div>DESTINO: <strong>{selectedDest.name}</strong></div>
                      <div>MONTO PAGADO: <strong style={{ color: 'var(--accent)' }}>S/ {offeredPrice.toFixed(2)}</strong></div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Guardado automáticamente en tu Historial.</div>
                    </div>

                    <button
                      onClick={handleGiveLike}
                      disabled={tripLiked}
                      style={{
                        background: tripLiked ? 'transparent' : 'var(--accent)',
                        color: tripLiked ? '#10b981' : 'var(--bg-main)',
                        border: `1px solid ${tripLiked ? '#10b981' : 'var(--accent)'}`,
                        padding: '9px',
                        fontSize: '0.74rem',
                        fontWeight: 'bold',
                        cursor: tripLiked ? 'default' : 'pointer',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '6px',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      <ThumbsUp size={14} />
                      {tripLiked ? 'RECOMENDACIÓN ENVIADA (+1 LIKE)' : 'DAR LIKE / RECOMENDAR CONDUCTOR'}
                    </button>

                    <button
                      onClick={resetTrip}
                      style={{
                        marginTop: 'auto',
                        background: 'var(--bg-main)',
                        border: '1px solid var(--border)',
                        color: 'var(--text)',
                        padding: '8px',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '6px',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      <RotateCcw size={13} /> [ NUEVO VIAJE ]
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* ==================== DASHBOARD CONDUCTOR ==================== */
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  // DRIVER_DASHBOARD // CARLOS MENDOZA [B4K-912]
                </div>

                {/* KPIs del Conductor */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '10px', borderRadius: '2px' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Wallet size={11} /> GANANCIAS HOY
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 'bold', color: '#10b981', marginTop: '4px' }}>
                      S/ {driverStats.earnings.toFixed(2)}
                    </div>
                  </div>

                  <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '10px', borderRadius: '2px' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ThumbsUp size={11} /> LIKES / RECOM.
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 'bold', color: 'var(--accent)', marginTop: '4px' }}>
                      {driverStats.likes} <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>({driverStats.rating}★)</span>
                    </div>
                  </div>
                </div>

                {/* Sistema de Premios por Meta de Viajes */}
                <div style={{ background: 'var(--bg-main)', border: `1px solid ${driverStats.bonusClaimed ? '#10b981' : 'var(--border)'}`, padding: '10px', borderRadius: '2px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', color: driverStats.bonusClaimed ? '#10b981' : 'var(--text)' }}>
                      <Trophy size={13} color={driverStats.bonusClaimed ? '#10b981' : 'var(--accent)'} />
                      META DIARIA: BONO S/ {GOAL_REWARD.toFixed(2)}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                      {driverStats.tripsToday}/{DAILY_GOAL} VIAJES
                    </span>
                  </div>

                  <div style={{ width: '100%', height: '6px', background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <div
                      style={{
                        width: `${goalPct}%`,
                        height: '100%',
                        background: driverStats.bonusClaimed ? '#10b981' : 'var(--accent)',
                        transition: 'width 0.3s ease'
                      }}
                    />
                  </div>

                  <div style={{ fontSize: '0.66rem', color: driverStats.bonusClaimed ? '#10b981' : 'var(--text-muted)', marginTop: '6px' }}>
                    {driverStats.bonusClaimed
                      ? '¡PREMIO DESBLOQUEADO! +S/ 20.00 sumados a tus ganancias.'
                      : `Te falta ${Math.max(0, DAILY_GOAL - driverStats.tripsToday)} viaje para cobrar el bono.`}
                  </div>
                </div>

                {/* Solicitud entrante para probar desde el lado del conductor */}
                <div style={{ marginTop: 'auto', background: 'var(--bg-main)', border: '1px dashed var(--accent)', padding: '10px', borderRadius: '2px' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--accent)', fontWeight: 'bold', marginBottom: '4px' }}>
                    SOLICITUD ENTRANTE CERCANA
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text)', marginBottom: '8px' }}>
                    Destino: <strong>{selectedDest.name}</strong> • Oferta: <strong style={{ color: '#10b981' }}>S/ {offeredPrice.toFixed(2)}</strong>
                  </div>
                  <button
                    onClick={driverAcceptIncoming}
                    style={{
                      width: '100%',
                      background: 'var(--accent)',
                      color: 'var(--bg-main)',
                      border: 'none',
                      padding: '8px',
                      borderRadius: '2px',
                      fontWeight: 'bold',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    [ ACEPTAR Y COMPLETAR VIAJE ]
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}