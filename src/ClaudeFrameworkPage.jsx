import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, ShieldCheck, Database, Layers, CheckSquare, Eye, Briefcase, FileCode, X } from 'lucide-react';

const claudeData = [
  {
    id: "executive_summary",
    title: "Executive Summary",
    subtitle: "Agentic AI vs Chatbots",
    description: "Agentic AI shifts from 'chatbot answers' toward workflow-embedded systems.",
    icon: <Eye size={32} />,
    pos: { top: '20%', left: '55%' },
    sections: [
      { heading: "Clinical Scope", items: ["Retrieves data from electronic sources.", "Transforms it into drafts, recommendations, or structured artifacts.", "Routes outputs into human checkpoints (clinician sign-off, coding review, etc.)."] },
      { heading: "Regulator Convergence", items: ["Define intended use and manage risk.", "Validate clinically and ensure transparency.", "Monitor post-deployment and maintain auditability.", "Follow Good Machine Learning Practice (GMLP)."] },
      { heading: "Device Definition", items: ["Not every agentic workflow is a 'medical device'.", "Regulated if outputs 'drive' or 'treat/diagnose' instead of 'inform/support'.", "Administrative/EHR workflows are generally outside device regulation."] }
    ]
  },
  {
    id: "implementation_patterns",
    title: "Implementation Patterns",
    subtitle: "Bounded Agents in Practice",
    description: "Current implementations cluster into four specific adoption patterns.",
    icon: <Layers size={32} />,
    pos: { top: '25%', left: '80%' },
    sections: [
      { heading: "Pattern 1: Ambient Scribing", items: ["High adoption, Medium safety risk.", "Draft note generation with linked evidence.", "Auditability via 'Draft for review'."] },
      { heading: "Pattern 2: Data Abstraction", items: ["Medium adoption, High leverage.", "'Hybrid intelligence' combining AI extraction with clinical expert validation."] },
      { heading: "Pattern 3: Life-Sciences Ops", items: ["Document-heavy, multi-step operations.", "Draft -> cite -> check -> revise -> approve workflows with strict traceability."] },
      { heading: "Pattern 4: High-Risk CDS", items: ["Regulated, Safety-critical.", "FDA AI-Enabled Medical Device list compliance."] }
    ]
  },
  {
    id: "technical_primitives",
    title: "Technical Primitives",
    subtitle: "Governable AI Operations",
    description: "Claude deployments rely on three strictly governable technical capabilities.",
    icon: <FileCode size={32} />,
    pos: { top: '55%', left: '20%' },
    sections: [
      { heading: "1. Tool-Use Restrictions", items: ["Define tools with explicit JSON schemas.", "Use 'tool_choice' to prevent unapproved actions.", "Adopt allowlist approaches (e.g., read_patient_context)."] },
      { heading: "2. Grounding via RAG", items: ["Implement RAG against curated, versioned local sources.", "Limits outputs to known sources and supports citations.", "Requires 'source-aware responses'."] },
      { heading: "3. Prompt Constraints", items: ["Treat prompts as tested configuration, not ad hoc user behavior.", "Implement 'prompt change control' aligned to clinical governance.", "Enforce 2-pass patterns: Draft -> Verify -> Release."] }
    ]
  },
  {
    id: "data_handling",
    title: "Data Handling & Retention",
    subtitle: "HIPAA Boundary Controls",
    description: "Data retention policies are a critical healthcare governance lever.",
    icon: <Database size={32} />,
    pos: { top: '65%', left: '75%' },
    sections: [
      { heading: "Commercial Boundaries", items: ["Requires commercial/enterprise environments over consumer models.", "Enforce centralized retention and training controls.", "Ensure consumer training opt-ins are disabled by default."] },
      { heading: "Zero Data Retention", items: ["Apply zero retention properties on API layers where supported.", "Ensure internal logging does not accidentally create a secondary PHI store."] },
      { heading: "Logging Infrastructure", items: ["Audit: prompt template version, user identity, retrieval document IDs.", "Log final user action (accepted/edited/rejected) as clinical defense."] }
    ]
  },
  {
    id: "roles_responsibilities",
    title: "Governance Roles",
    subtitle: "RACI for Agentic AI",
    description: "Safe-use programs require named owners, not abstract committees.",
    icon: <Briefcase size={32} />,
    pos: { top: '80%', left: '25%' },
    sections: [
      { heading: "Executive & Safety Roles", items: ["Executive Accountable Owner (COO/CMO): approves risk appetite and go/no-go gates.", "Clinical Safety Owner: maintains hazard logs and safety cases."] },
      { heading: "Privacy & Tech Roles", items: ["Privacy Owner (DPO): DPIA/PIA oversight and cross-border vendor controls.", "Security Owner: HIPAA Security risk analysis and incident containment.", "AI Product Owner: prompt change control and evaluation plan management."] }
    ]
  },
  {
    id: "defense_in_depth",
    title: "Defense in Depth",
    subtitle: "Control Stack Mitigation",
    description: "A defense layer tuned to typical healthcare failure modes.",
    icon: <ShieldCheck size={32} />,
    pos: { top: '85%', left: '85%' },
    sections: [
      { heading: "Environment Layer", items: ["Rely on enterprise endpoints to prevent unauthorized training.", "Use API endpoints equipped with Business Associate Agreements (BAAs)."] },
      { heading: "Capability Sandboxing", items: ["Disable 'free' network tools.", "Enforce time-bound credentials for read vs write tokens."] },
      { heading: "Hallucination Containment", items: ["Require clinician attestation before any EHR commit.", "Design the interface so the AI only 'drafts', transferring liability securely."] }
    ]
  }
];

// Aesthetic SVG background that mimics the uploaded image's brutalist 3D blocks
const IsometricBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="smallGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#000" strokeWidth="1" opacity="0.1" />
        </pattern>
        <linearGradient id="cyberGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bf80ff" />
          <stop offset="100%" stopColor="#ff7a00" />
        </linearGradient>
        <linearGradient id="cyberGradientDark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7a2ebb" />
          <stop offset="100%" stopColor="#cc5500" />
        </linearGradient>
        <linearGradient id="cyberGradientLight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0b3ff" />
          <stop offset="100%" stopColor="#ffb84d" />
        </linearGradient>
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="1 0 0 0 0, 0 1 0 0 0, 0 0 1 0 0, 0 0 0 0.15 0" />
          <feBlend mode="overlay" in2="SourceGraphic" result="blend" />
        </filter>
      </defs>

      {/* Main Floor Grid */}
      <rect width="200%" height="200%" fill="url(#smallGrid)" transform="translate(-500,-500) rotate(-30) skewX(30)" />
      
      {/* Dark Checkerboard Block Background */}
      <g transform="translate(200, 150) rotate(-30) skewX(30) scale(1.5)">
         <rect x="0" y="0" width="200" height="200" fill="#111" />
         <path d="M 0 0 L 200 0 L 200 200 L 0 200 Z" fill="none" stroke="#fff" strokeWidth="2" opacity="0.5" />
         <pattern id="checkers" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="#333" />
            <rect x="10" y="10" width="10" height="10" fill="#333" />
         </pattern>
         <rect x="0" y="0" width="200" height="200" fill="url(#checkers)" />
      </g>

      {/* Isometric 3D Blocks Structure centered */}
      <g style={{ transform: 'translate(60%, 50%) scale(2.5)' }} filter="url(#noiseFilter)">
         {/* Block 1 */}
         <g transform="translate(-50, 0)">
            <polygon points="0,-43 75,-86 150,-43 75,0" fill="url(#cyberGradientLight)" />
            <polygon points="0,-43 75,0 75,150 0,107" fill="url(#cyberGradientDark)" />
            <polygon points="75,0 150,-43 150,107 75,150" fill="url(#cyberGradient)" />
         </g>
         {/* Block 2 */}
         <g transform="translate(25, -43)">
            <polygon points="0,-20 40,-43 80,-20 40,0" fill="url(#cyberGradientLight)" />
            <polygon points="0,-20 40,0 40,200 0,180" fill="url(#cyberGradientDark)" />
            <polygon points="40,0 80,-20 80,180 40,200" fill="url(#cyberGradient)" />
         </g>
      </g>
      
      {/* Decorative Connection lines */}
      <g stroke="#000" strokeWidth="2" strokeDasharray="10,10" opacity="0.2" className="animate-pulse">
        <line x1="15%" y1="20%" x2="60%" y2="50%" />
        <line x1="80%" y1="25%" x2="60%" y2="50%" />
        <line x1="10%" y1="50%" x2="60%" y2="50%" />
        <line x1="75%" y1="65%" x2="60%" y2="50%" />
        <line x1="25%" y1="80%" x2="60%" y2="50%" />
        <line x1="85%" y1="85%" x2="60%" y2="50%" />
      </g>
    </svg>
  </div>
);

// Inner Wireframes for the black circular nodes
const WireframeCube = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none opacity-80" strokeWidth="2">
     <polygon points="25,35 50,20 75,35 50,50" />
     <polygon points="25,35 50,50 50,80 25,65" />
     <polygon points="50,50 75,35 75,65 50,80" />
  </svg>
);

const WireframeGrid = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none opacity-80" strokeWidth="2">
     <path d="M 20 40 L 50 20 L 80 40 L 50 60 Z" />
     <path d="M 20 40 L 20 60 L 50 80 L 50 60" />
     <path d="M 80 40 L 80 60 L 50 80" />
     <path d="M 35 30 L 65 50" strokeDasharray="2,2"/>
     <path d="M 35 50 L 65 30" strokeDasharray="2,2"/>
  </svg>
);

export default function ClaudeFrameworkPage({ onClose }) {
  const [activeItem, setActiveItem] = useState(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] bg-[#f9ebd8] text-black overflow-hidden font-['Inter',_sans-serif]">
      
      {/* Background Graphic System */}
      <IsometricBackground />

      {/* Header Overlay */}
      <motion.div 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="absolute top-0 left-0 right-0 z-50 p-6 md:p-12 flex justify-between items-start pointer-events-none"
      >
        <div>
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-[0.85] text-[#111]">
            Claude<br/>Safe-Use<br/>Framework
          </h1>
          <p className="font-bold text-sm tracking-[0.2em] uppercase mt-6 text-[#ff7a00] bg-black inline-block px-3 py-1 pointer-events-auto">
            Agentic AI · Healthcare
          </p>
        </div>
        <button 
          onClick={onClose}
          className="p-4 bg-[#111] text-white hover:bg-[#ff7a00] hover:text-black transition-colors rounded-full pointer-events-auto group shadow-2xl"
        >
          <X size={32} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </motion.div>

      {/* Floating Interactive Nodes */}
      <div className="absolute inset-0 z-10 pointer-events-none">
         <AnimatePresence>
            {!activeItem && claudeData.map((node, idx) => (
              <motion.div
                key={node.id}
                layoutId={`container-${node.id}`}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200, delay: idx * 0.1 }}
                style={{ top: node.pos.top, left: node.pos.left }}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer pointer-events-auto group"
                onClick={() => setActiveItem(node)}
              >
                {/* Visual Circle Node */}
                <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-[#111] relative shadow-2xl flex items-center justify-center border-4 border-transparent group-hover:border-[#ff7a00] transition-colors overflow-hidden">
                   {/* Technical Wireframe Inside */}
                   <div className="absolute inset-4 opacity-50 group-hover:scale-110 transition-transform duration-700">
                      {idx % 2 === 0 ? <WireframeCube /> : <WireframeGrid />}
                   </div>
                   
                   {/* Icon overlay */}
                   <div className="text-white relative z-10 group-hover:text-[#ff7a00] group-hover:scale-125 transition-transform duration-300 bg-black/50 p-3 rounded-full backdrop-blur-sm">
                      {node.icon}
                   </div>
                </div>
                
                {/* Node Label */}
                <div className="absolute top-full mt-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-center">
                   <h3 className="text-xl font-black uppercase tracking-tighter bg-white/90 backdrop-blur-md px-3 py-1 border-2 border-[#111]">{node.title}</h3>
                   <span className="text-xs font-bold tracking-widest uppercase text-[#5e35b1] mt-1 block">{node.subtitle}</span>
                </div>
              </motion.div>
            ))}
         </AnimatePresence>
      </div>

      {/* Expanded Details Layout */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="absolute inset-0 z-[60] bg-[#111]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-hidden"
          >
             {/* Escape layer */}
             <div className="absolute inset-0 cursor-pointer" onClick={() => setActiveItem(null)}></div>

             <motion.div 
               layoutId={`container-${activeItem.id}`}
               className="relative w-full max-w-7xl bg-[#f9ebd8] h-[95vh] shadow-[0_40px_100px_rgba(0,0,0,0.5)] flex flex-col md:flex-row overflow-hidden border-8 border-[#111]"
               onClick={(e) => e.stopPropagation()}
             >
                {/* Left Panel: Aesthetic Sidebar */}
                <div className="md:w-[35%] bg-[#111] text-white p-6 md:p-12 flex flex-col justify-between relative overflow-y-auto">
                   <div className="absolute -right-20 -top-20 w-80 h-80 opacity-10 pointer-events-none">
                      <WireframeCube />
                   </div>
                   
                   <div className="relative z-10">
                      <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-[#ff7a00] mb-6 flex items-center gap-4 border-2 border-[#ff7a00] p-4 inline-block shadow-[4px_4px_0_0_#ff7a00]"
                      >
                         {activeItem.icon}
                      </motion.div>
                      <h2 className="text-5xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.9] text-white">
                        {activeItem.title}
                      </h2>
                      <div className="mt-6 inline-block bg-[#ff7a00] text-black px-3 py-1 text-sm font-bold uppercase tracking-widest border border-white">
                        {activeItem.subtitle}
                      </div>
                      <p className="mt-8 text-xl font-medium text-gray-400 leading-relaxed border-l-4 border-[#ff7a00] pl-6">
                        {activeItem.description}
                      </p>
                   </div>
                   
                   <div className="mt-12 relative z-10">
                      <button 
                        onClick={() => setActiveItem(null)}
                        className="group flex items-center gap-3 bg-white text-black px-6 py-4 font-black uppercase tracking-widest hover:bg-[#ff7a00] border-4 border-transparent hover:border-white transition-all w-max shadow-[8px_8px_0_0_rgba(255,122,0,1)] hover:shadow-none hover:translate-x-2 hover:translate-y-2"
                      >
                        <ArrowLeft size={24} className="group-hover:-translate-x-2 transition-transform" />
                        Acknowledge
                      </button>
                   </div>
                </div>

                {/* Right Panel: Content Text */}
                <div className="flex-1 p-8 md:p-12 lg:p-16 overflow-y-auto bg-transparent relative">
                   {/* Background watermark */}
                   <div className="absolute inset-0 opacity-5 pointer-events-none grid grid-cols-6 grid-rows-6">
                      {[...Array(36)].map((_,i) => <div key={i} className="border border-black"></div>)}
                   </div>

                   <motion.div 
                     initial="hidden"
                     animate="visible"
                     variants={{ visible: { transition: { staggerChildren: 0.15, delayChildren: 0.3 } } }}
                     className="max-w-3xl mx-auto space-y-12 relative z-10"
                   >
                     {activeItem.sections.map((sec, sIdx) => (
                        <motion.div 
                           key={sIdx}
                           variants={{
                             hidden: { opacity: 0, x: 20 },
                             visible: { opacity: 1, x: 0, transition: { type: 'spring', damping: 20 } }
                           }}
                        >
                           <h3 className="text-2xl font-black uppercase tracking-widest mb-6 border-b-4 border-[#111] pb-2 inline-block">
                              <span className="text-[#a052ff] mr-3">{String(sIdx + 1).padStart(2, '0')}</span> 
                              {sec.heading}
                           </h3>
                           <div className="space-y-4">
                              {sec.items.map((bullet, bIdx) => (
                                 <div key={bIdx} className="bg-white p-5 border-4 border-[#111] shadow-[4px_4px_0_0_#111] hover:-translate-y-1 transition-transform flex gap-4">
                                    <div className="mt-1 flex-shrink-0 text-[#a052ff]">
                                       <CheckSquare size={20} strokeWidth={3} />
                                    </div>
                                    <span className="text-[#111] font-bold text-lg leading-snug">
                                       {bullet}
                                    </span>
                                 </div>
                              ))}
                           </div>
                        </motion.div>
                     ))}
                   </motion.div>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
