// Pure React + Tailwind (sin TypeScript ni librerías externas)
// Pega todo esto como src/App.js (o en el archivo donde renderices el componente)
import React, { useMemo, useState } from "react";

// Iconos SVG sencillos (inline) para evitar dependencias
const Icon = {
  TrendingUp: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 3v18h18"/><path d="M19 7l-6 6-4-4-4 4"/></svg>
  ),
  Users: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  ),
  PieChart: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21.21 15.89A10 10 0 1 1 12 2v10z"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
  ),
  FileSpreadsheet: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <path d="M14 2v6h6"/>
      <path d="M8 13h8"/><path d="M8 17h8"/></svg>
  ),
  Scale: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7 20h10"/><path d="M12 4v16"/><path d="M3 7h6l-3 7-3-7Z"/><path d="M15 7h6l-3 7-3-7Z"/></svg>
  ),
  Mail: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 4h16v16H4z"/><path d="m22 6-10 7L2 6"/></svg>
  ),
  Shield: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
  ),
  Sparkles: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3l1.9 5.7L20 10l-6.1 1.3L12 17l-1.9-5.7L4 10l6.1-1.3L12 3z"/></svg>
  ),
  Lock: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
  ),
  Check: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 6L9 17l-5-5"/></svg>
  ),
  ArrowRight: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
  ),
  Star: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 2 3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>
  ),
};

// —— utilidades mock para la demo ——
const MOCK_FUNDS = [
  { isin: "IE00B5BMR087", nombre: "Vanguard FTSE All-World UCITS ETF", comision: 0.22, region: "Global", riesgo: 7 },
  { isin: "IE00BYWQWR46", nombre: "iShares Core MSCI World UCITS", comision: 0.20, region: "Desarrollados", riesgo: 6 },
  { isin: "IE00BKWQ0M75", nombre: "Amundi MSCI Emerging Markets", comision: 0.20, region: "Emergentes", riesgo: 7 },
  { isin: "LU0392494562", nombre: "Pictet Global Bonds Index", comision: 0.15, region: "Global Bonos", riesgo: 3 },
  { isin: "IE00B3XXRP09", nombre: "Xtrackers MSCI USA UCITS", comision: 0.07, region: "USA", riesgo: 6 },
  { isin: "IE00B4L5Y983", nombre: "iShares Core FTSE 100", comision: 0.07, region: "UK", riesgo: 5 },
];

function pickTop3(score, horizon, preferESG) {
  const base = [...MOCK_FUNDS];
  const filtered = base
    .filter(f => (score >= 70 ? f.riesgo >= 5 : score >= 40 ? f.riesgo <= 6 : f.riesgo <= 4))
    .filter(f => (horizon === "corto" ? f.riesgo <= 4 : true));
  const chosen = (filtered.length ? filtered : base).slice(0, 3);
  return chosen.map((f, i) => ({ ...f, rank: i + 1, esg: preferESG }));
}

export default function App() {
  const [submitting, setSubmitting] = useState(false);

  // —— estado del cuestionario ——
  const [age, setAge] = useState("");
  const [horizon, setHorizon] = useState("largo");
  const [knowledge, setKnowledge] = useState("intermedio");
  const [risk, setRisk] = useState(50); // 0-100
  const [monthly, setMonthly] = useState("");
  const [goal, setGoal] = useState("");
  const [preferESG, setPreferESG] = useState(false);

  // —— lead capture (solo en el último paso) ——
  const [email, setEmail] = useState("");
  const [accept, setAccept] = useState(true);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const score = useMemo(() => {
    let s = risk;
    if (horizon === "largo") s += 10;
    if (knowledge === "avanzado") s += 10;
    if (knowledge === "basico") s -= 10;
    return Math.max(0, Math.min(100, s));
  }, [risk, horizon, knowledge]);

  const top3 = useMemo(() => pickTop3(score, horizon, preferESG), [score, horizon, preferESG]);

  const onSubmitProfile = (e) => {
    e.preventDefault();
    if (!age) return window.alert("Selecciona tu edad");
    if (!horizon) return window.alert("Selecciona tu horizonte");
    if (!knowledge) return window.alert("Selecciona tus conocimientos");
    setShowEmailModal(true);
  };

  const onConfirmEmail = () => {
    if (!email) return window.alert("Añade un email para enviarte el Excel");
    if (!accept) return window.alert("Debes aceptar la política de privacidad");

    setSubmitting(true);
    // TODO: enviar payload a tu API para generar el Excel (3 filas) y enviarlo por email.
    setTimeout(() => {
      setSubmitting(false);
      setShowEmailModal(false);
      setShowSuccessModal(true);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* NAV */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-xl bg-white/10 grid place-items-center text-white">
              <Icon.TrendingUp className="w-5 h-5" />
            </div>
            <span className="font-semibold tracking-tight text-white">Flipados Capital</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#como" className="hover:text-white">Cómo funciona</a>
            <a href="#perfil" className="hover:text-white">Tu perfil</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
            <a href="#perfil" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 bg-white/10 border border-white/20 hover:bg-white/20">Empieza ahora <Icon.ArrowRight className="w-4 h-4"/></a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 [mask-image:radial-gradient(60%_60%_at_50%_0%,black,transparent)]">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[120rem] bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.25),transparent_40%)]" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-center">
            Los 3 mejores fondos indexados <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">para tu perfil</span>
          </h1>
          <p className="mt-6 text-center text-lg md:text-xl text-slate-300 max-w-3xl mx-auto">
            Analizamos <strong>+2.000 fondos</strong> con IA y seleccionamos los 3 que mejor encajan contigo. Sin humo. Sin rodeos. Con estilo.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/20 px-3 py-1 text-emerald-300 text-sm"><Icon.Shield className="w-3 h-3"/> Sin vender tus datos</span>
            <span className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/20 px-3 py-1 text-cyan-300 text-sm"><Icon.Sparkles className="w-3 h-3"/> IA + análisis humano</span>
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1 text-white text-sm"><Icon.Lock className="w-3 h-3"/> GDPR Ready</span>
          </div>
          <div className="mt-10 flex items-center justify-center">
            <a href="#perfil" className="inline-flex items-center justify-center h-12 px-6 rounded-xl bg-white text-slate-900 font-medium hover:bg-slate-200 transition">Calcula tu perfil</a>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section className="py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-4 opacity-80">
          {["Morningstar data", "UCITS", "MiFID-friendly", "+2k fondos"].map((tag, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-white/5 py-3 px-4 text-center text-sm text-white">{tag}</div>
          ))}
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6">
            {[{
              icon: <Icon.Users className="w-5 h-5" />, title: "1. Cuéntanos de ti", desc: "Edad, horizonte, experiencia y objetivos. 60 segundos."},
              { icon: <Icon.PieChart className="w-5 h-5" />, title: "2. Calculamos tu perfil", desc: "IA + reglas MiFID para estimar tolerancia al riesgo."},
              { icon: <Icon.FileSpreadsheet className="w-5 h-5" />, title: "3. Te enviamos un Excel", desc: "3 fondos indexados top, listos para invertir."}
            ].map((s, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/5">
                <div className="p-6">
                  <div className="w-10 h-10 rounded-xl bg-white/10 grid place-items-center mb-2 text-white">{s.icon}</div>
                  <h3 className="text-white font-semibold">{s.title}</h3>
                  <p className="text-slate-300 text-sm mt-1">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FORM PERFIL (sin pedir email aquí) */}
      <section id="perfil" className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-8 items-start">
            <div className="lg:col-span-3 rounded-2xl border border-white/10 bg-white/5">
              <div className="p-6">
                <h3 className="text-white text-xl font-semibold">Tu perfil de inversor</h3>
                <p className="text-slate-300 text-sm mt-1">Responde a estas preguntas para personalizar tus 3 fondos. El email te lo pediremos al final.</p>
                <form onSubmit={onSubmitProfile} className="grid gap-6 mt-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-white text-sm">Edad</label>
                      <select value={age} onChange={(e)=>setAge(e.target.value)} className="mt-2 w-full rounded-xl bg-slate-900/60 border border-white/10 text-white p-3">
                        <option value="">Selecciona</option>
                        <option>18-25</option>
                        <option>26-35</option>
                        <option>36-45</option>
                        <option>46-60</option>
                        <option>60</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-white text-sm">Horizonte temporal</label>
                      <select value={horizon} onChange={(e)=>setHorizon(e.target.value)} className="mt-2 w-full rounded-xl bg-slate-900/60 border border-white/10 text-white p-3">
                        <option value="corto">0-3 años (corto)</option>
                        <option value="medio">3-7 años (medio)</option>
                        <option value="largo">7+ años (largo)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-white text-sm">Conocimientos financieros</label>
                      <select value={knowledge} onChange={(e)=>setKnowledge(e.target.value)} className="mt-2 w-full rounded-xl bg-slate-900/60 border border-white/10 text-white p-3">
                        <option value="basico">Básico</option>
                        <option value="intermedio">Intermedio</option>
                        <option value="avanzado">Avanzado</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-white text-sm">Aportación mensual (€)</label>
                      <input inputMode="numeric" placeholder="p.ej. 200" className="mt-2 w-full rounded-xl bg-slate-900/60 border border-white/10 text-white placeholder-slate-400 p-3" value={monthly} onChange={e=>setMonthly(e.target.value)} />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-white text-sm">Tolerancia al riesgo</label>
                      <span className="text-sm text-slate-300">{score}/100</span>
                    </div>
                    <input type="range" min="0" max="100" value={risk} onChange={(e)=>setRisk(parseInt(e.target.value,10))} className="mt-3 w-full" />
                  </div>

                  <div>
                    <label className="text-white text-sm">Objetivo / comentarios</label>
                    <textarea placeholder="Jubilación, ahorro vivienda, estudios hijos…" className="mt-2 w-full rounded-xl bg-slate-900/60 border border-white/10 text-white placeholder-slate-400 p-3" value={goal} onChange={e=>setGoal(e.target.value)} />
                  </div>

                  <label className="inline-flex items-center gap-3 text-white">
                    <input type="checkbox" checked={preferESG} onChange={(e)=>setPreferESG(e.target.checked)} />
                    Preferencia por fondos ESG
                  </label>

                  <div className="flex items-center justify-end">
                    <button type="submit" className="h-12 px-6 rounded-xl bg-white text-slate-900 font-medium hover:bg-slate-200 transition inline-flex items-center gap-2">Generar selección</button>
                  </div>
                </form>
              </div>
            </div>

            {/* Vista previa/explicación */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-white/10 bg-white/5">
                <div className="p-6">
                  <h4 className="flex items-center gap-2 text-white font-semibold"><Icon.Star className="w-4 h-4"/> Tu selección (demo visual)</h4>
                  <p className="text-slate-300 text-sm mt-1">Así veríamos tus 3 fondos antes de enviarlos por email. En producción no es necesario mostrar esto.</p>
                  <div className="space-y-4 mt-4">
                    {top3.map(f => (
                      <div key={f.isin} className="rounded-xl p-4 border border-white/10 bg-gradient-to-br from-white/5 to-transparent">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm text-slate-400">#{f.rank} · {f.region}</div>
                            <div className="font-medium text-white">{f.nombre}</div>
                            <div className="text-xs text-slate-400 mt-1">ISIN {f.isin} · Comisión {f.comision}% · Riesgo {f.riesgo}/7 {f.esg && <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px]">ESG</span>}</div>
                          </div>
                          <button className="rounded-lg px-3 py-2 bg-white/10 border border-white/20 text-sm">Ficha</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-3">* Sustituye por tus resultados reales desde tu ranking de 2.000 fondos.</p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5">
                <div className="p-6">
                  <h4 className="flex items-center gap-2 text-white font-semibold"><Icon.Scale className="w-4 h-4"/> Importante</h4>
                  <p className="text-slate-300 text-sm mt-1">No es asesoramiento financiero. Te damos información para que decidas con cabeza.</p>
                  <p className="text-sm text-slate-300 mt-3">Nuestro algoritmo combina costes, diversificación, tracking difference y liquidez. Si empiezas, priorizamos sencillez y baja comisión.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-white">Preguntas frecuentes</h2>
          <div className="mt-8 grid md:grid-cols-2 gap-6">
            {[{
              q: "¿De dónde salen los datos?",
              a: "De proveedores públicos/privados y nuestro propio scraping/normalización."
            },{
              q: "¿Qué recibo exactamente?",
              a: "Un Excel con 3 filas: ISIN, nombre, comisión, región y notas."
            },{
              q: "¿Es gratis?",
              a: "Sí, por ahora. Puede haber planes premium con comparativas avanzadas."
            },{
              q: "¿Vendéis mis datos?",
              a: "No. Solo usamos tu email para enviarte el Excel."
            }].map((f, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <h5 className="text-white text-base font-semibold">{f.q}</h5>
                <p className="text-slate-300 mt-2 text-sm">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <Icon.TrendingUp className="w-4 h-4"/>
            <span>© {new Date().getFullYear()} Flipados Capital</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <a href="#" className="hover:text-white">Privacidad</a>
            <a href="#" className="hover:text-white">Términos</a>
            <a href="#" className="hover:text-white">Contacto</a>
          </div>
        </div>
      </footer>

      {/* MODAL: PEDIR EMAIL (último paso) */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur grid place-items-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-slate-950 border border-white/10">
            <div className="p-6">
              <h4 className="flex items-center gap-2 text-white font-semibold"><Icon.Mail className="w-5 h-5"/> Último paso</h4>
              <p className="text-slate-300 text-sm mt-1">Déjanos tu email y te enviamos el Excel con tus 3 fondos.</p>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-white text-sm">Email</label>
                  <input type="email" placeholder="tu@email.com" className="mt-2 w-full rounded-xl bg-slate-900/60 border border-white/10 text-white placeholder-slate-400 p-3" value={email} onChange={e=>setEmail(e.target.value)} />
                  <p className="mt-2 text-xs text-slate-400 inline-flex items-center gap-1"><Icon.Lock className="w-3 h-3"/> Usamos tu email solo para enviarte el Excel.</p>
                </div>
                <label className="inline-flex items-center gap-3 text-slate-300 text-sm">
                  <input type="checkbox" checked={accept} onChange={(e)=>setAccept(e.target.checked)} />
                  Acepto el tratamiento de datos según la <a className="underline" href="#">política de privacidad</a>.
                </label>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button className="px-4 py-2 rounded-xl border border-white/20 hover:bg-white/10" onClick={()=>setShowEmailModal(false)}>Cancelar</button>
                <button className="px-4 py-2 rounded-xl bg-white text-slate-900 font-medium hover:bg-slate-200 inline-flex items-center gap-2" onClick={onConfirmEmail} disabled={submitting}>
                  {submitting ? (
                    <span className="inline-flex items-center gap-2"><span className="animate-pulse">Preparando…</span></span>
                  ) : (
                    <><Icon.Mail className="w-4 h-4"/> Recibir mi Excel</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ÉXITO */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur grid place-items-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-slate-950 border border-white/10">
            <div className="p-6">
              <h4 className="flex items-center gap-2 text-emerald-300 font-semibold"><Icon.Check className="w-5 h-5"/> ¡Perfil recibido!</h4>
              <p className="text-slate-300 text-sm mt-1">Te enviaremos un Excel con tus 3 fondos a <span className="font-medium text-white">{email}</span>.</p>
              <div className="space-y-3 text-sm text-slate-300 mt-4">
                <p>Mientras, aquí tienes una vista rápida de la selección calculada:</p>
                <div className="space-y-2">
                  {top3.map(f => (
                    <div key={f.isin} className="flex items-center justify-between rounded-lg border border-white/10 p-3">
                      <div>
                        <div className="text-xs text-slate-400">#{f.rank} · {f.region}</div>
                        <div className="font-medium text-white">{f.nombre}</div>
                        <div className="text-xs text-slate-400">ISIN {f.isin} · Comisión {f.comision}%</div>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/10 text-xs">Riesgo {f.riesgo}/7</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button className="px-4 py-2 rounded-xl bg-white text-slate-900 font-medium hover:bg-slate-200 inline-flex items-center gap-2" onClick={()=>setShowSuccessModal(false)}>
                  Perfecto <Icon.ArrowRight className="w-4 h-4"/>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
