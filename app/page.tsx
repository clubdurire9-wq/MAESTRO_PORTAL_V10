"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Globe, Calendar, Zap, MessageSquare, Send, Crown, 
  Loader2, Power, ShieldCheck, QrCode, Smartphone, 
  CheckCircle2, AlertCircle, CreditCard, User, BarChart3
} from 'lucide-react';
import QRCode from 'react-qr-code';

const RAILWAY_URL = "https://maestrobackendv10-production.up.railway.app";
const MON_NUMERO = "243835600516"; 

export default function MaestroDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{role: string, text: string}[]>([]);
  
  const [connectMethod, setConnectMethod] = useState<'none' | 'qr' | 'code'>('none');
  const [qrValue, setQrValue] = useState("");
  const [pairingCode, setPairingCode] = useState("");

  useEffect(() => {
    const token = localStorage.getItem('maestro_token');
    if (!token) { router.push('/login'); return; }

    const fetchAll = async () => {
      try {
        const res = await fetch(`${RAILWAY_URL}/api/settings`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setSettings(data);
      } catch (e) { console.error("Erreur de synchro"); }
      setLoading(false);
    };
    fetchAll();
  }, [router]);

  const handleChat = async () => {
    if (!chatInput) return;
    const token = localStorage.getItem('maestro_token');
    setChatHistory(prev => [...prev, { role: 'user', text: chatInput }]);
    const currentInput = chatInput;
    setChatInput("");

    try {
      const res = await fetch(`${RAILWAY_URL}/api/web-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ number: MON_NUMERO, message: currentInput })
      });
      const data = await res.json();
      setChatHistory(prev => [...prev, { role: 'ai', text: data.reply }]);
    } catch (e) { alert("L'IA est hors-ligne sur Railway."); }
  };

  const generateQR = async () => {
    setConnectMethod('qr');
    const token = localStorage.getItem('maestro_token');
    try {
        const res = await fetch(`${RAILWAY_URL}/api/connect/qr`, { headers: { 'Authorization': `Bearer ${token}` } });
        const data = await res.json();
        setQrValue(data.qr);
    } catch (e) { alert("Erreur QR"); }
  };

  const generatePairing = async () => {
    setConnectMethod('code');
    const token = localStorage.getItem('maestro_token');
    try {
        const res = await fetch(`${RAILWAY_URL}/api/connect/pairing-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setPairingCode(data.code);
    } catch (e) { alert("Erreur Code"); }
  };

  const handleToggle = async (key: string) => {
    if (!settings) return;
    setSyncing(true);
    const token = localStorage.getItem('maestro_token');
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings); 
    try {
      await fetch(`${RAILWAY_URL}/api/update-settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ sender: MON_NUMERO + "@s.whatsapp.net", newSettings: newSettings })
      });
    } catch (e) { console.error("Erreur de liaison"); }
    setSyncing(false);
  };

  if (loading) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-6">
      <Loader2 className="text-[#00D1FF] animate-spin" size={50} />
      <p className="text-[10px] tracking-[1em] text-white uppercase italic">Maestro Giga-Sync...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-[#00D1FF]/30">
      <nav className="border-b border-white/5 bg-black/50 backdrop-blur-xl px-6 h-20 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-[#00D1FF] to-[#D4AF37] rounded-xl flex items-center justify-center shadow-lg"><Zap size={24} className="text-black" /></div>
          <h1 className="text-xl font-bold tracking-tighter uppercase italic">WhatsApp <span className="text-[#00D1FF]">Maestro</span> AI</h1>
        </div>
        <div className="flex items-center gap-3 bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20 text-green-500 text-[10px] font-bold">ALLIÉ CONNECTÉ</div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* CHAT VISIBLE AVEC L'IA */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-[#111] border border-white/10 rounded-[3rem] flex flex-col h-[700px] overflow-hidden shadow-2xl shadow-black">
            <div className="p-8 border-b border-white/5 bg-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#00D1FF] to-[#D4AF37] flex items-center justify-center shadow-lg"><Crown size={24} className="text-black"/></div>
                    <div>
                        <p className="font-bold text-md tracking-widest uppercase">{settings?.ai_name || "LE_MAESTRO"}</p>
                        <p className="text-[10px] text-green-400 font-black uppercase italic tracking-widest italic">"Je suis votre allié WhatsApp"</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide">
                {chatHistory.length === 0 && <p className="text-center text-gray-600 text-sm italic mt-20">"Maestro, je suis à votre service. De quoi souhaiteriez-vous discuter ?"</p>}
                {chatHistory.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-5 rounded-3xl text-sm ${m.role === 'user' ? 'bg-[#00D1FF] text-black font-bold' : 'bg-white/5 border border-white/10'}`}>{m.text}</div>
                    </div>
                ))}
            </div>

            <div className="p-8 bg-black/40 border-t border-white/5 flex gap-4">
                <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleChat()} className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-sm outline-none focus:border-[#00D1FF] transition-all" placeholder="Donnez un ordre à votre allié Maestro..." />
                <button onClick={handleChat} className="bg-[#00D1FF] text-black p-5 rounded-2xl shadow-lg"><Send size={24}/></button>
            </div>
          </div>
        </div>

        {/* RÉGLAGES ET CONNEXION */}
        <aside className="lg:col-span-5 space-y-8">
            {/* BOÎTE DE CONNEXION */}
            <div className="bg-[#111] p-10 rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden group">
                <h3 className="text-[#00D1FF] font-black text-xs uppercase tracking-[0.5em] mb-8 italic">Liaison de votre Compte</h3>
                <div className="grid grid-cols-2 gap-4 mb-10">
                    <button onClick={generateQR} className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 ${connectMethod === 'qr' ? 'border-[#00D1FF] bg-[#00D1FF]/5' : 'border-white/5 bg-white/5 hover:border-white/10'}`}>
                        <QrCode size={30} /><span className="text-[10px] font-bold uppercase">QR Code</span>
                    </button>
                    <button onClick={generatePairing} className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 ${connectMethod === 'code' ? 'border-[#D4AF37] bg-[#D4AF37]/5' : 'border-white/5 bg-white/5 hover:border-white/10'}`}>
                        <Smartphone size={30} /><span className="text-[10px] font-bold uppercase">Code 8-D</span>
                    </button>
                </div>
                {connectMethod === 'qr' && qrValue && <div className="bg-white p-6 rounded-3xl flex justify-center"><QRCode value={qrValue} size={180} /></div>}
                {connectMethod === 'code' && pairingCode && <div className="bg-black border border-[#D4AF37]/30 p-8 rounded-3xl text-center"><p className="text-3xl font-mono font-black text-[#D4AF37] tracking-[0.4em]">{pairingCode}</p></div>}
            </div>

            {/* GRILLE DES OPTIONS */}
            <div className="grid grid-cols-1 gap-4">
                {[
                  { id: 'web_search', label: 'Web Intelligence', icon: Globe },
                  { id: 'calendar_enabled', label: 'Agenda Pro', icon: Calendar },
                  { id: 'document_expert', label: 'Analyse PDF/Word', icon: MessageSquare },
                  { id: 'daily_report', label: 'Daily Digest (22h)', icon: BarChart3 },
                ].map((item) => (
                  <div key={item.id} className="bg-[#111] border border-white/5 p-6 rounded-2xl flex justify-between items-center hover:border-white/10 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-white/5 text-[#00D1FF]"><item.icon size={24} /></div>
                      <span className="font-bold text-xs uppercase tracking-widest">{item.label}</span>
                    </div>
                    <button onClick={() => handleToggle(item.id)} className={`w-12 h-6 rounded-full transition-all ${settings?.[item.id] ? 'bg-[#00D1FF]' : 'bg-gray-800'}`}>
                      <div className={`w-4 h-4 bg-white rounded-full m-1 transition-all ${settings?.[item.id] ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </button>
                  </div>
                ))}
            </div>

            <p className="text-[10px] text-gray-700 text-center uppercase tracking-[1em] font-black mt-20">Engined by : LE_MAESTRO</p>
        </aside>
      </main>
    </div>
  );
}
