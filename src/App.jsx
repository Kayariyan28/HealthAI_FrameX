import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Plus, Activity, Shield, Database, LayoutGrid, CheckCircle2, X } from 'lucide-react';
import SwissToolkitPage from './SwissToolkitPage';
import ClaudeFrameworkPage from './ClaudeFrameworkPage';
import GovernanceModelPage from './GovernanceModelPage';

// --- STYLES & ANIMATIONS ---
const customStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&display=swap');
  
  body, html {
    font-family: 'Inter', sans-serif;
    background-color: #000;
    color: #fff;
    overflow-x: hidden;
    scroll-behavior: smooth;
    cursor: crosshair;
  }
  
  /* Prevent scroll when modal is open */
  body.modal-open {
    overflow: hidden;
  }

  .font-black { font-weight: 900; }
  
  /* Marquee Animation */
  .marquee-container {
    overflow: hidden;
    white-space: nowrap;
    border-top: 4px solid #000;
    border-bottom: 4px solid #000;
    position: relative;
  }
  
  .marquee-content {
    display: inline-block;
    animation: marquee 15s linear infinite;
    will-change: transform;
  }

  .marquee-container:hover .marquee-content {
    animation-play-state: paused;
  }
  
  @keyframes marquee {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }

  /* Brutalist Shadows & Borders */
  .brutalist-border {
    border: 4px solid #000;
  }

  .brutalist-shadow {
    box-shadow: 8px 8px 0px 0px #000;
    transition: all 0.15s cubic-bezier(0, 0, 0, 1);
  }

  .brutalist-shadow:hover {
    transform: translate(4px, 4px);
    box-shadow: 4px 4px 0px 0px #000;
  }
  
  .brutalist-shadow:active {
    transform: translate(8px, 8px);
    box-shadow: 0px 0px 0px 0px #000;
  }

  /* Spinners */
  .spin-slow {
    animation: spin 20s linear infinite;
  }
  .spin-fast-hover:hover {
    animation: spin 2s linear infinite;
  }
  .spin-reverse-slow {
    animation: spin-reverse 25s linear infinite;
  }

  @keyframes spin { 100% { transform: rotate(360deg); } }
  @keyframes spin-reverse { 100% { transform: rotate(-360deg); } }
  
  /* Scroll Reveals - Sharp Brutalist Spring */
  .reveal {
    opacity: 0;
    transform: translateY(40px) scale(0.98);
    transition: all 0.6s cubic-bezier(0.25, 1, 0.25, 1);
    will-change: transform, opacity;
  }
  .reveal.active {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  .delay-100 { transition-delay: 100ms; }
  .delay-200 { transition-delay: 200ms; }
  .delay-300 { transition-delay: 300ms; }

  /* Custom Scrollbar */
  ::-webkit-scrollbar { width: 14px; }
  ::-webkit-scrollbar-track { background: #000; border-left: 4px solid #333; }
  ::-webkit-scrollbar-thumb { background: #00e676; border: 4px solid #000; }
  ::-webkit-scrollbar-thumb:hover { background: #f48fb1; }

  /* Tab Content Animation */
  @keyframes slamDown {
    0% { opacity: 0; transform: translateY(-40px) scale(0.95); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  .animate-slam {
    animation: slamDown 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
  }

  /* Trailing Cursor */
  .cursor-follower {
    pointer-events: none;
    position: fixed;
    top: 0; left: 0;
    width: 24px; height: 24px;
    border: 4px solid #fff;
    mix-blend-mode: difference;
    border-radius: 50%;
    z-index: 99999;
    transform: translate(-50%, -50%);
    transition: width 0.2s, height 0.2s, border-radius 0.2s;
  }
  body:active .cursor-follower {
    width: 16px; height: 16px;
    border-radius: 0;
    background: #fff;
  }
`;

// --- DETAILED MODAL CONTENT (From PDFs) ---
const modalData = {
  buildingBlocks: {
    title: "Building Blocks: Governance & Architecture",
    color: "#ffffff",
    content: [
      { subtitle: "Core Guidance Pillars", text: "Systems must align with WHO (post-release auditing, disaggregated outcomes), FDA TPLC (drift monitoring, subgroup performance), ONC HTI-1 (FAVES framing), and Joint Commission RUAIH (7 elements including continuous monitoring and voluntary reporting)." },
      { subtitle: "Technical Primitives", text: "Governance is embedded at the architecture level via tool-use (function calling) with explicit JSON schemas, Retrieval-Augmented Generation (RAG) for grounding, and prompt templates treated as controlled configuration." },
      { subtitle: "Data Handling Constraints", text: "Prefer enterprise environments (e.g., Bedrock/Foundry) over consumer models. Zero data retention policies on APIs should be enabled where applicable to prevent PHI storage in secondary locations." }
    ]
  },
  team: {
    title: "Team: Human-in-the-Loop Roles",
    color: "#ffff00",
    content: [
      { subtitle: "The Human-AI Team", text: "Regulators emphasize human-AI team performance. Most current deployments utilize a 'hybrid intelligence' model—Al extraction/summarization combined with clinical expert validation." },
      { subtitle: "Key Accountabilities (RACI)", list: [
        "Executive Accountable Owner: Approves risk appetite, budget, and Go/No-go gates.",
        "Clinical Safety Owner (DCB0160 aligned): Maintains hazard logs, safety cases, and clinical sign-off.",
        "Privacy/Data Protection Owner (DPO): Oversees DPIA, consent, and cross-border data controls.",
        "Security Owner: Conducts HIPAA/DSPT risk analysis, logging, and incident containment."
      ] },
      { subtitle: "Role-Based Training", text: "Clinicians must be trained on output interpretation and escalation. IT/ModelOps train on monitoring, rollback, and change control. Training is a mandatory gate before scaling." }
    ]
  },
  cooperation: {
    title: "Cooperation: Interoperability & Vendor Ops",
    color: "#00e676",
    content: [
      { subtitle: "EHR Integration & APIs", text: "Systems should connect via standardized APIs (like HL7 FHIR Release 4) and SMART app launch with minimal OAuth 2.0 scopes (least privilege). Disallow 'free' network tools by default." },
      { subtitle: "Procurement Expectations", text: "Vendors must supply validation evidence (HTI-1 DSI 'source attributes'), subgroup performance data, and commit to update disciplines including advance notice and rollback support." },
      { subtitle: "Data Use Agreements", text: "Contracts must explicitly define permitted uses, data minimization, prohibit re-identification, and reserve explicit audit rights for the health system." }
    ]
  },
  impact: {
    title: "Impact: Monitoring, Equity & Safety",
    color: "#ff3d00",
    content: [
      { subtitle: "Continuous Drift Detection", text: "Monitoring programs track Input Drift (patient mix/coding), Context Drift (guideline changes), Model Drift (vendor updates), and Agent Behavior (anomaly tool-calls)." },
      { subtitle: "Fairness & Equity Monitoring", text: "Outcomes must be disaggregated. Track performance deltas across language groups and protected characteristics to identify structurally embedded disparities." },
      { subtitle: "Incident Learning System", text: "Healthcare AI events are categorized as clinical safety (wrong recommendation), operational, fairness, or reliability events. These tie into existing RCA/CAPA structures." }
    ]
  },
  phase1: {
    title: "Phase 1: Strategy & Intake (2-4 Weeks)",
    color: "#00e676",
    content: [
      { subtitle: "Objective", text: "Build the foundational governance, controls, and evaluation capability before any deployment occurs." },
      { subtitle: "Key Deliverables", list: [
        "Use-case inventory and classification (Admin vs. Documentation vs. CDS).",
        "Data flow maps and formal Threat Model (HIPAA/GDPR expectation).",
        "Draft governance charter aligned to national expectations (e.g., UK DCB0160/0129)."
      ] },
      { subtitle: "Baseline Resourcing", text: "0.2-0.5 FTE clinical lead, 0.2-0.5 FTE privacy, 0.2-0.5 FTE security, 1 product owner." },
      { subtitle: "Gate", text: "Board/Executive sign-off that governance structures and incident pathways exist." }
    ]
  },
  phase2: {
    title: "Phase 2: Design & Safety Case (4-8 Weeks)",
    color: "#00e676",
    content: [
      { subtitle: "Objective", text: "Choose the right first use cases, define measurable outcomes, and build the safety perimeter." },
      { subtitle: "Key Deliverables", list: [
        "Tool schema catalog and allowlists (e.g., 'no ordering medications' rule).",
        "Prompt templates mapped as controlled documents with regression tests.",
        "RAG source curation plan and precision/recall checks.",
        "Clinical safety artifacts: hazard log, mitigations, and acceptance criteria."
      ] },
      { subtitle: "Baseline Resourcing", text: "1-2 engineers (integration + retrieval), 0.5-1 clinical safety lead, 0.5 QA/test lead." },
      { subtitle: "Gate", text: "Clinical leadership approves intended use and the strict autonomy boundary." }
    ]
  },
  phase3: {
    title: "Phase 3: Build & Integrate",
    color: "#00e676",
    content: [
      { subtitle: "Objective", text: "Create a controlled 'agent runtime' with secure, least-privilege tool access." },
      { subtitle: "Key Deliverables", list: [
        "EHR Integration checklist completed.",
        "Least privilege access and OAuth scopes locked.",
        "Comprehensive audit logging for every tool call and write-back.",
        "Model and system transparency documentation generated."
      ] },
      { subtitle: "Gate", text: "Security and penetration tests passed; audit logging formally verified." }
    ]
  },
  phase4: {
    title: "Phase 4: Pilot (6-12 Weeks)",
    color: "#00e676",
    content: [
      { subtitle: "Objective", text: "Validate in a controlled environment progressing from shadow mode to assisted workflows." },
      { subtitle: "Pilot Progression", text: "Starts in Shadow Mode (agent observes, no user output). Progresses to Assisted Mode (drafts for human review). Limited execute mode is extremely restricted." },
      { subtitle: "Key Deliverables", list: [
        "Live monitoring dashboards implemented.",
        "Audit log review process established.",
        "Patient communication rollouts and portal messaging active."
      ] },
      { subtitle: "Baseline Resourcing", text: "1-2 trainers/super-users, 0.5 analyst, 0.5 security/IT ops." },
      { subtitle: "Gate", text: "Demonstrated performance meets designated safety and workflow thresholds." }
    ]
  },
  phase5: {
    title: "Phase 5: Scale & Expand (3-12 Months)",
    color: "#00e676",
    content: [
      { subtitle: "Objective", text: "Operationalize lifecycle management, continuous learning, and structured change control." },
      { subtitle: "Key Deliverables", list: [
        "Expand knowledge sources exclusively through formal change control.",
        "Intake new use cases mapped strictly by risk tier.",
        "Execute periodic re-validation and Annual DPIA refresh.",
        "Publish 'learning system' reports on safety interventions."
      ] },
      { subtitle: "Gate", text: "Sign-off for any higher-tier autonomy is granted only after sustained, verifiable safety performance." }
    ]
  }
};

// --- SVG COMPONENTS (Interactive & Animated) ---
const RadarSVG = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full spin-slow spin-fast-hover stroke-[#ff9100] transition-all duration-300 cursor-crosshair">
    <circle cx="50" cy="50" r="45" fill="none" strokeWidth="1.5" />
    <circle cx="50" cy="50" r="30" fill="none" strokeWidth="1.5" />
    <circle cx="50" cy="50" r="15" fill="none" strokeWidth="1.5" />
    <path d="M 50 5 L 50 95 M 5 50 L 95 50 M 18 18 L 82 82 M 18 82 L 82 18 M 28 8 L 72 92 M 8 28 L 92 72 M 72 8 L 28 92 M 92 28 L 8 72" strokeWidth="1" />
  </svg>
);

const StarburstSVG = () => {
  const points = 24;
  const outer = 45;
  const inner = 20;
  let d = "";
  for(let i=0; i<points; i++) {
    const angle = (i * Math.PI * 2) / points;
    const r = i % 2 === 0 ? outer : inner;
    const x = 50 + r * Math.cos(angle);
    const y = 50 + r * Math.sin(angle);
    d += (i === 0 ? `M ${x} ${y} ` : `L ${x} ${y} `);
  }
  d += "Z";
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full spin-reverse-slow hover:scale-110 transition-transform duration-500">
      <path d={d} fill="none" stroke="#f48fb1" strokeWidth="2" />
    </svg>
  );
};

// Interactive "Building Blocks" Grid
const CirclesGridSVG = () => {
  const [activeDots, setActiveDots] = useState([1, 5]); 
  const toggleDot = (index) => {
    setActiveDots(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
  };
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full cursor-pointer">
      {[16, 50, 84].map((y, i) => 
        [16, 38, 62, 84].map((x, j) => {
          const index = i * 4 + j;
          const isActive = activeDots.includes(index);
          return (
            <circle 
              key={index} cx={x} cy={y} r="10" 
              fill={isActive ? "#fff" : "none"} 
              stroke="#fff" strokeWidth="1.5"
              className="transition-all duration-300 hover:stroke-[#00e676]"
              onMouseEnter={() => toggleDot(index)}
            />
          );
        })
      )}
    </svg>
  );
};

const IntersectingCirclesSVG = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full group">
    <circle cx="50" cy="35" r="25" fill="none" stroke="#fff" strokeWidth="1.5" className="transition-all duration-500 origin-center hover:scale-110 hover:stroke-[#00e676]" />
    <circle cx="50" cy="65" r="25" fill="none" stroke="#fff" strokeWidth="1.5" className="transition-all duration-500 origin-center hover:scale-110 hover:stroke-[#f48fb1]" />
  </svg>
);

const OlympicCirclesSVG = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    {[25, 50, 75].map((x, i) => <circle key={`t-${i}`} cx={x} cy={40} r="18" fill="none" stroke="#fff" strokeWidth="1.5" className="hover:fill-[#ffff00] hover:stroke-black transition-colors duration-200 delay-75"/>)}
    {[37.5, 62.5].map((x, i) => <circle key={`b-${i}`} cx={x} cy={60} r="18" fill="none" stroke="#fff" strokeWidth="1.5" className="hover:fill-[#00e676] hover:stroke-black transition-colors duration-200"/>)}
  </svg>
);

// --- MAIN APPLICATION ---
export default function App() {
  const [activeToolkit, setActiveToolkit] = useState(0);
  const [activeModal, setActiveModal] = useState(null); // High-level interaction modal
  const heroRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });

  // Handle Modal Body Scroll & Escape Key
  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape') setActiveModal(null); };
    if (activeModal) {
      document.body.classList.add('modal-open');
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeModal]);

  // Custom Cursor Logic & Intersection Observer for Scroll Reveals
  useEffect(() => {
    const handleMouseMove = (e) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
      
      if (heroRef.current) {
        const { left, top, width, height } = heroRef.current.getBoundingClientRect();
        const x = (e.clientX - left - width / 2) / 25;
        const y = (e.clientY - top - height / 2) / 25;
        setMousePos({ x, y });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('active');
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <style>{customStyles}</style>
      
      {/* Custom Global Cursor */}
      <div className="cursor-follower" style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px` }}></div>

      {/* NEW TAB / MODAL OVERLAY */}
      {activeModal && modalData[activeModal] && (
        <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4 md:p-8">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer" 
            onClick={() => setActiveModal(null)}
          ></div>
          
          {/* Modal Container */}
          <div className="relative w-full max-w-6xl bg-white border-[8px] border-black brutalist-shadow h-[85vh] flex flex-col animate-slam overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center border-b-[8px] border-black p-6 md:p-8" style={{ backgroundColor: modalData[activeModal].color }}>
              <h2 className="text-4xl md:text-5xl font-black uppercase text-black tracking-tighter">{modalData[activeModal].title}</h2>
              <button 
                onClick={() => setActiveModal(null)} 
                className="bg-black text-white p-3 hover:bg-white hover:text-black border-4 border-transparent hover:border-black transition-all cursor-pointer"
              >
                <X size={40} strokeWidth={3} />
              </button>
            </div>
            
            {/* Content Body */}
            <div className="p-8 overflow-y-auto bg-[#f0f0f0] flex-1 text-black space-y-8">
              {modalData[activeModal].content.map((block, i) => (
                 <div key={i} className="border-4 border-black bg-white p-6 md:p-8 brutalist-shadow hover:translate-y-[-4px] transition-transform duration-300">
                   <h3 className="text-2xl md:text-3xl font-black uppercase mb-4 text-[#0d47a1] border-b-[4px] border-black pb-2 inline-block">
                     {block.subtitle}
                   </h3>
                   {block.text && <p className="text-lg md:text-xl font-medium leading-relaxed">{block.text}</p>}
                   {block.list && (
                     <ul className="mt-4 space-y-3 list-disc list-outside ml-6 font-medium text-lg border-l-8 border-[#00e676] pl-6 py-2 bg-gray-50">
                       {block.list.map((li, j) => <li key={j} className="pl-2">{li}</li>)}
                     </ul>
                   )}
                 </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-[#00e676] text-black">
        
        {/* HERO SECTION */}
        <header ref={heroRef} className="relative min-h-screen flex flex-col border-b-[8px] border-black overflow-hidden">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 relative z-10">
            <div className="p-8 md:p-16 flex flex-col justify-between border-b-4 md:border-b-0 md:border-r-4 border-black bg-[#00e676] reveal">
              <div>
                <h1 className="text-6xl md:text-8xl font-black leading-[0.85] tracking-tighter mb-6 uppercase origin-left hover:scale-105 transition-transform duration-300">
                  Agentic AI <br/>in <br/>Healthcare
                </h1>
                <p className="text-2xl md:text-3xl font-medium tracking-tight mb-8">
                  Implementation Playbook <br/>and Toolkit
                </p>
              </div>
              <a 
                href="https://www.linkedin.com/in/karan-chandra-dey-23392b1b9" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-block text-xl text-black font-bold brutalist-border p-4 w-max uppercase brutalist-shadow bg-white hover:bg-black hover:text-white cursor-pointer select-none no-underline transition-colors duration-300 relative z-50"
              >
                Karan Chandra Dey
              </a>
            </div>
            
            <div className="relative bg-[#5e35b1] flex items-center justify-center p-8 md:p-20 overflow-hidden">
              <div 
                className="w-full max-w-[400px] aspect-square brutalist-border bg-transparent flex items-center justify-center p-4 transition-transform duration-100 ease-linear reveal delay-200"
                style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
              >
                <RadarSVG />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border-t-4 border-black font-bold text-2xl uppercase tracking-wider relative z-10">
            <div 
              className="p-6 border-b-4 md:border-b-0 md:border-r-4 border-black flex items-center gap-4 bg-[#00e676] group cursor-pointer hover:bg-black hover:text-white transition-colors"
              onClick={() => setActiveModal('swissToolkit')}
            >
              <div className="w-8 h-8 rounded-full bg-black group-hover:bg-[#00e676] transition-colors"></div>
              TOOLKIT
            </div>
            <div 
              className="p-6 flex items-center gap-4 bg-[#ffff00] group cursor-pointer hover:bg-black hover:text-[#ffff00] transition-colors border-black"
              onClick={() => setActiveModal('governanceModel')}
            >
              <div className="w-8 h-8 rounded-full bg-black group-hover:bg-[#00e676] transition-colors"></div>
              View Playbook
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 border-t-4 border-black text-xl font-medium relative z-10">
            <div className="p-12 border-b-4 md:border-b-0 md:border-r-4 border-black flex items-center justify-center bg-[#00e676] group hover:bg-[#ffff00] transition-colors cursor-pointer">
               <div className="text-9xl font-black relative group-hover:scale-110 transition-transform duration-300">
                  +
                  <div className="absolute top-[80%] left-1/2 -translate-x-1/2 text-2xl whitespace-nowrap bg-black text-white px-2 py-1 group-hover:-translate-y-2 group-hover:bg-[#ff3d00] transition-all duration-300">[PLAY BOOK]</div>
               </div>
            </div>
            <div className="p-8 bg-[#00e676] flex flex-col justify-center">
              <ul className="space-y-4">
                {[
                  "Acute care hospitals and emergency care",
                  "Ambulatory and specialty clinics",
                  "Integrated delivery networks (IDNs)",
                  "Payer-provider or revenue-cycle contexts"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-4 group cursor-crosshair">
                    <ArrowRight className="mt-1 flex-shrink-0 group-hover:translate-x-2 transition-transform duration-200"/> 
                    <span className="group-hover:font-bold transition-all">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </header>

        {/* MARQUEE */}
        <div className="marquee-container bg-[#00e676] py-3 flex text-4xl font-black uppercase tracking-widest text-black cursor-wait">
          <div className="marquee-content flex gap-8">
            {Array(10).fill("SYSTEMS ENGINEERING SAFETY EQUITY GOVERNANCE").map((text, i) => (
              <span key={i} className="flex items-center gap-8 hover:text-[#5e35b1] transition-colors duration-200">
                {text} <Plus size={32} className="hover:rotate-90 transition-transform duration-300" />
              </span>
            ))}
          </div>
          <div className="marquee-content flex gap-8" aria-hidden="true">
            {Array(10).fill("SYSTEMS ENGINEERING SAFETY EQUITY GOVERNANCE").map((text, i) => (
              <span key={i} className="flex items-center gap-8">
                {text} <Plus size={32} />
              </span>
            ))}
          </div>
        </div>

        {/* SECTION 1: BLACK/WHITE GEOMETRIC (Matches Image 3) */}
        <section className="bg-black text-white border-b-4 border-black py-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-8">
            <h2 className="text-5xl md:text-7xl font-black mb-16 uppercase tracking-tighter reveal">Executive Summary</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              
              {/* Graphic Cards - Interactive (Now Clickable for Modal) */}
              <div className="grid grid-cols-2 gap-6 reveal delay-100">
                <div 
                  className="aspect-[3/4] brutalist-border p-6 flex flex-col justify-between hover:bg-white hover:text-black transition-all duration-300 group brutalist-shadow bg-black cursor-pointer relative"
                  onClick={() => setActiveModal('buildingBlocks')}
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-[#00e676] text-black text-xs font-bold px-2 py-1 uppercase">Expand</div>
                  <div className="w-full aspect-square pointer-events-none"><CirclesGridSVG /></div>
                  <h3 className="text-3xl font-bold tracking-tight lowercase group-hover:translate-x-2 transition-transform">Building<br/>Blocks</h3>
                </div>
                
                <div 
                  className="aspect-[3/4] brutalist-border p-6 flex flex-col justify-between hover:bg-[#ffff00] hover:text-black transition-all duration-300 group brutalist-shadow bg-black cursor-pointer relative"
                  onClick={() => setActiveModal('team')}
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black text-[#ffff00] text-xs font-bold px-2 py-1 uppercase border border-[#ffff00]">Expand</div>
                  <div className="w-full aspect-square pointer-events-none"><OlympicCirclesSVG /></div>
                  <h3 className="text-3xl font-bold tracking-tight lowercase group-hover:translate-x-2 transition-transform">Team</h3>
                </div>

                <div 
                  className="aspect-[3/4] brutalist-border p-6 flex flex-col justify-between hover:bg-[#00e676] hover:text-black transition-all duration-300 group brutalist-shadow bg-black cursor-pointer relative"
                  onClick={() => setActiveModal('cooperation')}
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black text-[#00e676] text-xs font-bold px-2 py-1 uppercase border border-[#00e676]">Expand</div>
                  <div className="w-full aspect-square pointer-events-none"><IntersectingCirclesSVG /></div>
                  <h3 className="text-3xl font-bold tracking-tight lowercase group-hover:translate-x-2 transition-transform">Cooperation</h3>
                </div>

                <div 
                  className="aspect-[3/4] brutalist-border p-6 flex flex-col justify-between overflow-hidden relative group hover:bg-[#ff3d00] hover:text-black transition-colors duration-300 brutalist-shadow bg-black cursor-pointer"
                  onClick={() => setActiveModal('impact')}
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black text-[#ff3d00] text-xs font-bold px-2 py-1 uppercase border border-[#ff3d00] z-20">Expand</div>
                  {/* Abstract Impact visual */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-50 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className="absolute border border-white group-hover:border-black rounded-full transition-all duration-700" style={{ width: `${100 + i*20}%`, height: `${100 + i*20}%`, transform: `translate(-${i*2}%, -${i*2}%)`, animation: `spin ${20 - i}s linear infinite` }}></div>
                    ))}
                  </div>
                  <h3 className="text-3xl font-bold tracking-tight lowercase mt-auto relative z-10 group-hover:translate-x-2 transition-transform">Impact</h3>
                </div>
              </div>

              {/* Text Content */}
              <div className="flex flex-col justify-center space-y-8 text-xl reveal delay-200">
                <p className="font-medium border-l-8 border-[#00e676] hover:border-[#f48fb1] transition-colors duration-300 pl-6 py-2">
                  Agentic AI in healthcare can be understood as AI-enabled systems that do more than generate text or predictions: they can plan multi-step tasks, invoke tools/APIs, write back to systems, and take constrained actions.
                </p>
                <p className="opacity-90 hover:opacity-100 transition-opacity">
                  Because these systems can influence workflows and clinical decisions, their risk profile looks less like "a chatbot" and more like a socio-technical clinical system. Safety, equity, cybersecurity, privacy, and governance must be engineered up front.
                </p>
                <div className="bg-[#111] brutalist-border p-8 space-y-4 hover:bg-[#1a1a1a] transition-colors brutalist-shadow relative overflow-hidden group">
                  <div className="absolute -right-10 -top-10 w-32 h-32 bg-[#00e676] rounded-full blur-3xl opacity-20 group-hover:opacity-50 transition-opacity duration-500"></div>
                  <h4 className="font-bold text-[#00e676] uppercase tracking-widest text-sm">Guidance Pillars</h4>
                  <ul className="space-y-4 text-lg relative z-10">
                    <li className="flex gap-4"><ArrowRight className="text-[#00e676] flex-shrink-0"/><span className="font-medium">WHO: Stresses stakeholder engagement, oversight, and disaggregated post-release auditing.</span></li>
                    <li className="flex gap-4"><ArrowRight className="text-[#00e676] flex-shrink-0"/><span className="font-medium">FDA TPLC: Emphasizes transparency, subgroup performance, and postmarket drift monitoring.</span></li>
                    <li className="flex gap-4"><ArrowRight className="text-[#00e676] flex-shrink-0"/><span className="font-medium">ONC HTI-1: FAVES framing (Fair, Appropriate, Valid, Effective, Safe).</span></li>
                    <li className="flex gap-4"><ArrowRight className="text-[#00e676] flex-shrink-0"/><span className="font-medium">Joint Commission RUAIH: 7 elements including privacy, security, continuous quality monitoring.</span></li>
                  </ul>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* SECTION 2: CLAUDE SPECIFIC FRAMEWORK */}
        <section className="flex flex-col lg:flex-row min-h-screen border-b-[8px] border-black">
          {/* Brown Sidebar */}
          <div 
            className="lg:w-1/3 bg-[#6d4c41] text-[#f48fb1] p-8 md:p-16 border-b-4 lg:border-b-0 lg:border-r-[8px] border-black flex flex-col reveal cursor-pointer hover:bg-black transition-colors duration-500 group"
            onClick={() => setActiveModal('claudeFramework')}
          >
            <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-4 leading-none hover:text-white transition-colors duration-300">
              Claude<br/>Specific<br/>Agentic AI
            </h2>
            <h3 className="text-3xl font-bold text-[#ffff00] uppercase mb-12 transform -rotate-2 hover:rotate-0 transition-transform duration-300 inline-block w-max bg-black p-2">
              Safe-Use Framework
            </h3>
            <div className="mt-auto space-y-4 font-medium text-lg text-[#f48fb1] uppercase tracking-widest group">
              {["In the", "USA,", "Canada,", "UK, and", "Ireland"].map((word, i) => (
                <p key={i} className={`transition-all duration-300 group-hover:translate-x-${i*2} group-hover:text-[#ffff00]`}>{word}</p>
              ))}
            </div>
          </div>

          {/* Blue Main Area */}
          <div className="lg:w-2/3 bg-[#0d47a1] text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 pointer-events-none flex">
              {[...Array(15)].map((_, i) => (
                <div key={i} className={`h-full w-4 bg-[#f48fb1] mx-auto border-x-2 border-black origin-bottom transform hover:scale-y-110 transition-transform duration-${i*100}`}></div>
              ))}
            </div>

            <div className="relative z-10 p-8 md:p-16 h-full flex flex-col justify-between">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                
                {/* Visual Elements Block */}
                <div className="aspect-square brutalist-border p-8 flex flex-col justify-between bg-[#0d47a1] brutalist-shadow hover:translate-y-[-8px] transition-transform duration-300 reveal delay-100 group">
                  <div className="grid grid-cols-2 gap-4 w-32 ml-auto">
                    {["#ff3d00", "#ffff00", "#ffff00", "#f48fb1"].map((color, i) => (
                      <div key={i} className="w-12 h-12 rounded-full border-2 border-black transition-transform duration-300 hover:scale-125" style={{backgroundColor: color, transitionDelay: `${i*50}ms`}}></div>
                    ))}
                  </div>
                  <div className="w-48 h-48 mx-auto relative mt-8 group-hover:scale-110 transition-transform duration-500">
                     <StarburstSVG />
                  </div>
                </div>

                {/* Claude specific text */}
                <div className="flex flex-col justify-center space-y-6 reveal delay-200">
                  <div className="bg-[#ff3d00] brutalist-border p-6 text-black brutalist-shadow hover:bg-white transition-colors cursor-pointer">
                     <h4 className="font-black text-2xl uppercase mb-2">Technical Primitives</h4>
                     <p className="font-medium">Claude deployments rely on three directly governable technical primitives:</p>
                  </div>
                  
                  {[
                    { title: "Tool-Use Restrictions", desc: "Define tools with explicit JSON schemas. Use 'tool_choice' to prevent unapproved actions. Allowlist approach: e.g., read_patient_context_fhir." },
                    { title: "Grounding via RAG", desc: "Implement RAG against curated, versioned sources: local policy, formularies, guidelines. Require 'source-aware responses'." },
                    { title: "Hallucination Containment", desc: "Enforce a two-pass pattern: Draft → Verify → Release. Require clinician attestation before EHR commit." }
                  ].map((ctrl, i) => (
                    <div key={i} className="border-l-4 border-[#f48fb1] pl-4 hover:border-[#ffff00] transition-colors duration-300 group">
                      <h5 className="font-bold text-[#ffff00] uppercase text-xl mb-1 group-hover:translate-x-2 transition-transform">{ctrl.title}</h5>
                      <p className="text-gray-200 group-hover:text-white transition-colors">{ctrl.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Autonomy Matrix */}
              <div className="bg-white text-black brutalist-border p-1 reveal delay-300 brutalist-shadow transition-transform hover:-translate-y-2">
                <div className="bg-[#ffff00] p-4 border-b-4 border-black font-black uppercase text-xl flex justify-between items-center cursor-pointer hover:bg-[#00e676] transition-colors">
                  <span>Autonomy Boundary Matrix</span>
                  <Shield className="animate-bounce" />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-100 uppercase text-sm">
                        <th className="p-4 border-b-4 border-r-2 border-black">Action Type</th>
                        <th className="p-4 border-b-4 border-r-2 border-black">Mode</th>
                        <th className="p-4 border-b-4 border-r-2 border-black">Sign-off</th>
                        <th className="p-4 border-b-4 border-black">Audit Req</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { action: "Read EHR data", mode: "0-4", signoff: "N/A", audit: "tool-call log" },
                        { action: "Draft documentation", mode: "1-4", signoff: "user must edit", audit: "draft & edit trail" },
                        { action: "Order proposal", mode: "2-4", signoff: "clinician must sign", audit: "order provenance" },
                        { action: "Constrained execute", mode: "3-4", signoff: "optional, per policy", audit: "full action log" },
                        { action: "High-risk execute", mode: "4", signoff: "always 2-person", audit: "full log + rollback" }
                      ].map((row, i) => (
                        <tr key={i} className="border-b-2 border-black hover:bg-[#000] hover:text-white transition-all cursor-crosshair group">
                          <td className="p-4 border-r-2 border-black font-bold group-hover:border-white">{row.action}</td>
                          <td className="p-4 border-r-2 border-black group-hover:border-white"><span className="bg-[#00e676] text-black px-2 py-1 font-bold group-hover:bg-[#ff3d00] transition-colors">{row.mode}</span></td>
                          <td className="p-4 border-r-2 border-black group-hover:border-white">{row.signoff}</td>
                          <td className="p-4 border-black font-mono text-sm group-hover:border-white">{row.audit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: ROADMAP & PLAYBOOK */}
        <section className="bg-white text-black py-24 border-b-[8px] border-black overflow-hidden">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b-[8px] border-black pb-8 reveal">
              <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter hover:text-[#5e35b1] transition-colors cursor-pointer">Roadmap</h2>
              <p className="text-2xl font-bold max-w-md text-right uppercase text-[#5e35b1] animate-pulse">Click Phases for Implementation Details</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-0 brutalist-border border-r-0 reveal delay-200">
              {[
                { phase: "Foundation", title: "Strategy & Intake", key: "phase1" },
                { phase: "Design", title: "Safety Case", key: "phase2" },
                { phase: "Build", title: "Agent Runtime", key: "phase3" },
                { phase: "Pilot", title: "Workflow Tests", key: "phase4" },
                { phase: "Scale", title: "Operate & Sustain", key: "phase5" }
              ].map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setActiveModal(item.key)}
                  className="border-r-4 border-black p-6 hover:bg-[#00e676] hover:text-black transition-all duration-300 group flex flex-col relative overflow-hidden bg-white cursor-pointer hover:pt-4 hover:pb-8"
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black text-[#00e676] text-xs font-bold px-2 py-1 uppercase border border-[#00e676] z-20">Expand</div>
                  <div className="absolute -right-4 -top-8 text-9xl font-black text-gray-100 group-hover:text-black transition-colors opacity-50 select-none group-hover:scale-110 duration-500">
                    {idx + 1}
                  </div>
                  <h3 className="text-3xl font-black uppercase mb-2 relative z-10 group-hover:-translate-y-1 transition-transform duration-200">{item.phase}</h3>
                  <h4 className="text-lg font-bold text-[#5e35b1] group-hover:text-black mb-6 relative z-10">{item.title}</h4>
                  <div className="border-t-4 border-black pt-4 relative z-10 group-hover:border-white transition-colors mt-auto">
                    <span className="text-xs font-black uppercase tracking-widest text-gray-500 group-hover:text-black block mb-1">Click to view</span>
                    <p className="text-sm font-bold bg-[#ffff00] p-2 border-2 border-black opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      Deliverables & Gates
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: TOOLKIT VIEWER */}
        <section className="bg-[#111] text-white py-24 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#f48fb1] rounded-full blur-[100px] opacity-20 pointer-events-none"></div>
          <div className="max-w-7xl mx-auto px-8 relative z-10">
             <div className="bg-[#00e676] text-black inline-flex items-center gap-4 px-6 py-3 border-4 border-black mb-12 brutalist-shadow hover:-translate-y-2 transition-transform cursor-pointer reveal">
               <Database size={32} className="animate-spin" style={{animationDuration: '3s'}} />
               <h2 className="text-4xl font-black uppercase">The Toolkit</h2>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 reveal delay-200">
               {/* Nav */}
               <div className="flex flex-col gap-4">
                  {["Use Case Intake Template", "Consent & Privacy", "Threat Model", "Continuous Monitoring"].map((item, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveToolkit(idx)}
                      className={`text-left p-6 border-4 border-black text-xl font-bold uppercase transition-all duration-200 flex justify-between items-center group overflow-hidden relative
                        ${activeToolkit === idx ? 'bg-[#5e35b1] text-white brutalist-shadow translate-y-[-4px] translate-x-[-4px]' : 'bg-white text-black hover:bg-[#ffff00] hover:brutalist-shadow hover:-translate-y-1 hover:-translate-x-1'}
                      `}
                    >
                      <span className="relative z-10">{item}</span>
                      {activeToolkit === idx && <ArrowRight className="relative z-10 animate-pulse" />}
                      <div className={`absolute inset-0 bg-black transition-transform duration-300 ease-out origin-left ${activeToolkit === idx ? 'scale-x-0' : 'scale-x-0 group-hover:scale-x-100 opacity-10'}`}></div>
                    </button>
                  ))}
               </div>

               {/* Content Display */}
               <div className="lg:col-span-2 bg-white text-black border-4 border-black p-8 brutalist-shadow min-h-[500px] relative overflow-hidden">
                  
                  {activeToolkit === 0 && (
                    <div className="animate-slam space-y-6">
                      <h3 className="text-4xl font-black border-b-[6px] border-black pb-4 uppercase text-[#ff3d00]">Use Case Intake & Scoping</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-sm">
                        <div className="border-4 border-black p-4 bg-[#ffff00] hover:bg-black hover:text-[#ffff00] transition-colors"><span className="font-bold text-lg block mb-1">Use case title:</span> [Input]</div>
                        <div className="border-4 border-black p-4 bg-gray-50 hover:bg-black hover:text-white transition-colors"><span className="font-bold text-lg block mb-1">Owner:</span> Business + Clinical</div>
                        <div className="border-4 border-black p-4 bg-gray-50 hover:bg-black hover:text-white transition-colors"><span className="font-bold text-lg block mb-1">Tier:</span> A (Admin) / B / C / D</div>
                        <div className="border-4 border-black p-4 bg-gray-50 hover:bg-black hover:text-white transition-colors"><span className="font-bold text-lg block mb-1">Patient impact:</span> Direct / Indirect / None</div>
                        <div className="border-4 border-black p-4 bg-gray-50 sm:col-span-2 hover:bg-black hover:text-white transition-colors"><span className="font-bold text-lg block mb-1">Data sources:</span> EHR / Claims / Imaging / Portal</div>
                        <div className="border-4 border-black p-4 bg-[#f48fb1] sm:col-span-2 hover:bg-black hover:text-[#f48fb1] transition-colors"><span className="font-bold text-lg block mb-1">Safety failure modes:</span> Document top 5 potential harms.</div>
                      </div>
                      <div className="bg-black text-[#00e676] p-6 border-4 border-black transform rotate-1 hover:rotate-0 transition-transform">
                        <h4 className="font-bold mb-2 flex items-center gap-2 text-xl uppercase tracking-widest"><CheckCircle2/> Go-live conditions</h4>
                        <p className="font-mono text-white">Validation thresholds, monitoring readiness, and training readiness must be explicitly defined before deployment.</p>
                      </div>
                    </div>
                  )}

                  {activeToolkit === 1 && (
                    <div className="animate-slam space-y-8">
                      <h3 className="text-4xl font-black border-b-[6px] border-black pb-4 uppercase text-[#5e35b1]">Patient Transparency & Consent</h3>
                      <p className="font-medium text-xl text-gray-800 bg-[#ffff00] p-4 border-4 border-black w-max brutalist-shadow">RUAIH calls for mechanisms to disclose AI tool use.</p>
                      
                      <div className="space-y-6">
                        <div className="border-l-8 border-black pl-6 py-2 hover:pl-8 transition-all duration-300">
                          <h4 className="font-black text-2xl uppercase mb-3 text-[#ff3d00]">General Notice</h4>
                          <p className="bg-black text-white p-6 font-mono text-lg brutalist-shadow">"We use AI-enabled software to support clinical and operational workflows. Your care team reviews decisions and remains responsible for your care."</p>
                        </div>
                        <div className="border-l-8 border-black pl-6 py-2 hover:pl-8 transition-all duration-300">
                          <h4 className="font-black text-2xl uppercase mb-3 text-[#00e676]">Point-of-Care Notice (Tier C/D)</h4>
                          <p className="bg-black text-white p-6 font-mono text-lg brutalist-shadow">"This recommendation was assisted by an AI-enabled tool. Your clinician will review it and determine the final decision."</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeToolkit === 2 && (
                    <div className="animate-slam space-y-6">
                      <h3 className="text-4xl font-black border-b-[6px] border-black pb-4 uppercase text-[#ff9100]">Threat Model</h3>
                      <div className="bg-[#ff3d00] text-black p-6 border-4 border-black font-black uppercase tracking-widest flex items-center justify-between text-2xl brutalist-shadow hover:-translate-y-1 transition-transform">
                        Asset Inventory
                        <Shield size={32}/>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         {["PHI/EHI, credentials", "Tool endpoints, logs", "Prompts, RAG store"].map((txt, i) =>(
                            <div key={i} className="bg-black text-white p-4 border-4 border-black font-mono font-bold hover:bg-[#00e676] hover:text-black transition-colors">{txt}</div>
                         ))}
                      </div>
                      
                      <h4 className="font-black text-2xl uppercase mt-8 border-b-4 border-black pb-2 inline-block">Attack Surfaces</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        <div className="border-4 border-black p-6 bg-[#f48fb1] brutalist-shadow hover:bg-black hover:text-[#f48fb1] transition-colors group">
                           <span className="font-black text-2xl block mb-2 group-hover:underline">Prompt injection</span> & tool manipulation
                        </div>
                        <div className="border-4 border-black p-6 bg-[#f48fb1] brutalist-shadow hover:bg-black hover:text-[#f48fb1] transition-colors group">
                           <span className="font-black text-2xl block mb-2 group-hover:underline">Data exfiltration</span> through outputs
                        </div>
                      </div>
                    </div>
                  )}

                  {activeToolkit === 3 && (
                    <div className="animate-slam space-y-6">
                      <h3 className="text-4xl font-black border-b-[6px] border-black pb-4 uppercase text-[#0d47a1]">Continuous Monitoring</h3>
                      <p className="font-bold text-xl bg-gray-100 p-4 border-l-8 border-[#ff3d00]">FDA notes AI-enabled devices may be sensitive to data drift.</p>
                      
                      <div className="space-y-6">
                        <div className="flex gap-6 items-center bg-white p-6 border-4 border-black brutalist-shadow hover:bg-[#00e676] transition-colors duration-300 group cursor-crosshair">
                          <Activity className="text-black group-hover:animate-pulse" size={48} strokeWidth={3}/>
                          <div>
                            <h4 className="font-black text-2xl uppercase mb-1">Input Drift</h4>
                            <p className="font-medium">Changes in patient mix, coding patterns, lab ranges.</p>
                          </div>
                        </div>
                        <div className="flex gap-6 items-center bg-white p-6 border-4 border-black brutalist-shadow hover:bg-[#ffff00] transition-colors duration-300 group cursor-crosshair">
                          <LayoutGrid className="text-black group-hover:animate-spin-slow" size={48} strokeWidth={3}/>
                          <div>
                            <h4 className="font-black text-2xl uppercase mb-1">Context Drift</h4>
                            <p className="font-medium">Workflow changes, vendor version changes, KB updates.</p>
                          </div>
                        </div>
                        <div className="bg-black text-white p-8 border-4 border-[#00e676] mt-8 brutalist-shadow transform -rotate-1 hover:rotate-0 transition-transform cursor-pointer">
                           <h4 className="font-black text-3xl uppercase text-[#00e676] mb-4 tracking-widest">Change Guardrail</h4>
                           <p className="font-mono text-lg border-l-4 border-[#00e676] pl-4">No change without <br/>(a) release note, <br/>(b) re-validation, <br/>(c) rollback plan.</p>
                        </div>
                      </div>
                    </div>
                  )}
               </div>
             </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="bg-black text-white border-t-[8px] border-white p-16 text-center uppercase tracking-widest font-black reveal">
           <div className="hover:scale-110 transition-transform duration-300 inline-block cursor-pointer">
              <p className="text-[#00e676] text-4xl mb-4 tracking-tighter hover:text-[#f48fb1] transition-colors">Agentic AI in Healthcare</p>
           </div>
           <p className="text-gray-500 text-sm mt-4 tracking-[0.3em]">Implementation Playbook & Toolkit • Compiled 2026</p>
        </footer>

      </div>

      {activeModal === 'swissToolkit' && <SwissToolkitPage onClose={() => setActiveModal(null)} />}
      {activeModal === 'claudeFramework' && <ClaudeFrameworkPage onClose={() => setActiveModal(null)} />}
      {activeModal === 'governanceModel' && <GovernanceModelPage onClose={() => setActiveModal(null)} />}
    </>
  );
}
