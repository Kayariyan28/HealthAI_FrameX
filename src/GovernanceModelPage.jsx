import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Shield, ShieldCheck, Database, Key, Briefcase } from 'lucide-react';

const governanceRoles = [
  {
    id: "exec_owner",
    title: "Executive Accountable Owner",
    example: "COO / CMO / CIO",
    description: "Executive oversight, risk appetite approval, budget management, and final authority on go/no-go delivery gates.",
    icon: <Briefcase size={48} strokeWidth={1.5} />,
    color: "#2952ff" // The striking blue from the image
  },
  {
    id: "clinical_safety",
    title: "Clinical Safety Owner",
    example: "Chief Medical/Quality Officer",
    description: "Aligns with DCB0160/0129 standards. Maintains clinical hazard logs, builds safety cases, and defines clinical sign-off paths.",
    icon: <ShieldCheck size={48} strokeWidth={1.5} />,
    color: "#111"
  },
  {
    id: "privacy_dpo",
    title: "Data Protection Owner",
    example: "Privacy Officer / DPO",
    description: "Oversight of Data Protection Impact Assessments (DPIAs), patient consent templates, and vendor contract boundaries.",
    icon: <Database size={48} strokeWidth={1.5} />,
    color: "#ffffff"
  },
  {
    id: "security_owner",
    title: "Security Owner",
    example: "CISO / IT Security Director",
    description: "Responsible for HIPAA/GDPR security risk analysis, system logging configuration, and incident containment strategies.",
    icon: <Shield size={48} strokeWidth={1.5} />,
    color: "#2952ff"
  },
  {
    id: "ai_product",
    title: "AI Product Owner",
    example: "Operational/Technical Lead",
    description: "Manages prompt versioning, tool schema changes, regression testing plans, and real-time operational dashboard monitoring.",
    icon: <Key size={48} strokeWidth={1.5} />,
    color: "#111"
  }
];

/* --- PURE BAUHAUS / SWISS GEOMETRY SVGS --- */
const SVGPieChart = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-4">
    <circle cx="50" cy="50" r="45" fill="#111" />
    <path d="M50,50 L50,5 A45,45 0 0,1 95,50 Z" fill="#ffffff" />
    <path d="M50,50 L5,50 A45,45 0 0,0 50,95 Z" fill="#2952ff" />
  </svg>
);

const SVGArrowDownRight = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-6">
    <path d="M20,20 L80,20 L80,80 L60,80 L60,40 L20,80 Z" fill="#111" />
    <circle cx="20" cy="80" r="6" fill="#2952ff" />
    <circle cx="40" cy="80" r="6" fill="#fff" />
  </svg>
);

const SVGSustainedLineChart = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <polyline points="10,40 30,50 40,45 60,70 70,60 90,80" fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="miter" />
    <text x="10" y="30" fontSize="12" fontWeight="bold" fill="#111">2026</text>
    <rect x="70" y="10" width="20" height="20" fill="#111" />
  </svg>
);

const SVGDotMatrix = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-8">
    {[20, 50, 80].map(y => 
      [20, 50, 80].map(x => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill={(x===80 && y===50) || (x===20 && y===80) ? "#2952ff" : (x===80 && y===20) || (x===50 && y===80) ? "#ffffff" : "#111"} />
      ))
    )}
  </svg>
);

const SVGCrosshair = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-6">
    <circle cx="50" cy="50" r="40" fill="#e6e6e6" stroke="#111" strokeWidth="2" />
    <circle cx="50" cy="50" r="15" fill="#2952ff" />
    <line x1="50" y1="50" x2="100" y2="50" stroke="#111" strokeWidth="2" />
    <rect x="75" y="45" width="25" height="4" fill="#111" />
    <rect x="75" y="55" width="15" height="2" fill="#111" />
    <rect x="75" y="60" width="20" height="2" fill="#111" />
  </svg>
);

const SVGHalfCircleTexture = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <defs>
      <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="4" stroke="#111" strokeWidth="1" />
      </pattern>
    </defs>
    <path d="M0,100 A100,100 0 0,1 100,100 Z" fill="url(#lines)" />
  </svg>
);

const SVGCentralLiquid = () => (
  <svg viewBox="0 0 200 200" className="w-full h-full opacity-90 mix-blend-multiply">
    <defs>
      <filter id="liquidTexture">
        <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="4" result="noise" />
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 15 -7" result="contrast" />
        <feBlend mode="multiply" in="SourceGraphic" in2="contrast" />
      </filter>
    </defs>
    <rect width="100%" height="100%" filter="url(#liquidTexture)" fill="#111" />
    <circle cx="150" cy="30" r="10" fill="#2952ff" />
    <circle cx="50" cy="40" r="4" fill="#fff" />
  </svg>
);

const SVGMinimalLines = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-8">
    {[10, 25, 40, 55, 70, 85].map((y, i) => (
      <line key={y} x1="0" y1={y} x2={i%2===0 ? "60" : "100"} y2={y} stroke={i > 3 ? "#2952ff" : "#111"} strokeWidth={i > 3 ? "6" : "2"} />
    ))}
  </svg>
);

// Map the grid cells (using a rigid 4x4 or 6x4 structure depending on breakpoint)
// `type: 'role'` elements are interactive
const gridLayout = [
  { type: 'accent', content: <SVGMinimalLines />, col: 'col-span-1', row: 'row-span-1' },
  { type: 'accent', content: <svg viewBox="0 0 100 100" className="w-full h-full p-4"><circle cx="40" cy="60" r="30" fill="#111"/><circle cx="70" cy="30" r="15" fill="#2952ff"/><circle cx="20" cy="80" r="5" fill="#2952ff"/></svg>, col: 'col-span-1', row: 'row-span-1' },
  { type: 'accent', content: <svg viewBox="0 0 100 100" className="w-full h-full p-6"><rect x="60" y="20" width="20" height="20" fill="#fff"/><polygon points="80,20 100,20 80,40" fill="#2952ff"/></svg>, col: 'col-span-1', row: 'row-span-1' },
  { type: 'accent', content: <SVGSustainedLineChart />, col: 'col-span-1', row: 'row-span-1' },
  { type: 'accent', content: <SVGPieChart />, col: 'col-span-1', row: 'row-span-1 bg-[#d5d5d5]' },
  { type: 'accent', content: <SVGArrowDownRight />, col: 'col-span-1', row: 'row-span-1' },
  
  // Big liquid texture
  { type: 'accent', content: <SVGCentralLiquid />, col: 'col-span-2', row: 'row-span-2' },
  
  // Role 1
  { type: 'role', roleIndex: 0, col: 'col-span-2', row: 'row-span-2' },
  
  { type: 'accent', content: <SVGMinimalLines />, col: 'col-span-1', row: 'row-span-1' },
  { type: 'role', roleIndex: 1, col: 'col-span-1', row: 'row-span-1' },
  
  { type: 'accent', content: <SVGDotMatrix />, col: 'col-span-1', row: 'row-span-1 bg-[#d5d5d5]' },
  { type: 'accent', content: <SVGCrosshair />, col: 'col-span-1', row: 'row-span-1' },
  
  // Role 2
  { type: 'role', roleIndex: 2, col: 'col-span-2', row: 'row-span-2' },
  
  { type: 'accent', content: <svg viewBox="0 0 100 100" className="w-full h-full"><rect x="80" y="20" width="20" height="20" fill="#111"/><rect x="80" y="50" width="20" height="20" fill="#2952ff"/></svg>, col: 'col-span-1', row: 'row-span-1' },
  { type: 'accent', content: <SVGHalfCircleTexture />, col: 'col-span-2', row: 'row-span-1' },
  
  // Role 3
  { type: 'role', roleIndex: 3, col: 'col-span-1', row: 'row-span-1' },
  { type: 'accent', content: <svg viewBox="0 0 100 100" className="w-full h-full p-6"><rect x="20" y="45" width="60" height="10" rx="5" fill="#111"/><circle cx="25" cy="50" r="3" fill="#fff"/><circle cx="40" cy="50" r="3" fill="#2952ff"/><circle cx="55" cy="50" r="3" fill="#fff"/><line x1="30" y1="80" x2="60" y2="80" stroke="#111" strokeWidth="2"/><circle cx="30" cy="80" r="5" fill="#2952ff"/><circle cx="60" cy="80" r="5" fill="#111"/></svg>, col: 'col-span-1', row: 'row-span-1' },
  
  // Role 4
  { type: 'role', roleIndex: 4, col: 'col-span-1', row: 'row-span-1' },
  { type: 'accent', content: <SVGMinimalLines />, col: 'col-span-1', row: 'row-span-1' },
  { type: 'accent', content: <svg viewBox="0 0 100 100" className="w-full h-full p-6"><rect x="60" y="70" width="30" height="10" rx="5" fill="#111"/></svg>, col: 'col-span-1', row: 'row-span-1' },
  
];

export default function GovernanceModelPage({ onClose }) {
  const [activeRole, setActiveRole] = useState(null);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] bg-[#e6e6e6] text-[#111] overflow-y-auto font-['Inter',_sans-serif]">
      
      {/* Header spanning top */}
      <div className="sticky top-0 z-50 bg-[#e6e6e6] border-b border-[#bdc3c7] flex justify-between items-center px-6 py-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tighter">Governance Model</h1>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2952ff] mt-1">Agentic AI Safe-Use Framework</p>
        </div>
        <button 
          onClick={onClose}
          className="text-sm font-black uppercase tracking-widest border-2 border-[#111] px-4 py-2 hover:bg-[#111] hover:text-white transition-colors flex items-center gap-2 group"
        >
          Close <ArrowLeft className="group-hover:-translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Bauhaus Grid Layout */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 auto-rows-[150px] md:auto-rows-[180px] w-full min-h-full border-x border-[#bdc3c7]">
        {gridLayout.map((cell, idx) => {
          if (cell.type === 'accent') {
            return (
              <div key={idx} className={`${cell.col} ${cell.row} border-r border-b border-[#bdc3c7] relative overflow-hidden flex items-center justify-center`}>
                {cell.content}
              </div>
            );
          }

          if (cell.type === 'role') {
            const role = governanceRoles[cell.roleIndex];
            return (
              <motion.div 
                key={idx} 
                layoutId={`role-container-${role.id}`}
                className={`${cell.col} ${cell.row} border-r border-b border-[#bdc3c7] relative overflow-hidden group cursor-pointer flex flex-col justify-between p-6 hover:shadow-[inset_0_0_0_4px_#2952ff] transition-all`}
                style={{ backgroundColor: role.id === 'clinical_safety' || role.id === 'ai_product' ? '#111' : role.id === 'privacy_dpo' ? '#ffffff' : '#e6e6e6', color: role.id === 'clinical_safety' || role.id === 'ai_product' ? '#ffffff' : '#111' }}
                onClick={() => setActiveRole(role)}
              >
                 <div className="flex justify-between items-start">
                    <motion.div layoutId={`role-icon-${role.id}`} className={role.id === 'clinical_safety' || role.id === 'ai_product' ? 'text-[#2952ff]' : 'text-[#111]'}>
                      {role.icon}
                    </motion.div>
                    <ArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                 </div>
                 <div>
                    <motion.h3 layoutId={`role-title-${role.id}`} className="text-xl md:text-2xl font-black uppercase leading-tight tracking-tighter">
                      {role.title.split(' ').map((w,i) => <span key={i} className="block">{w}</span>)}
                    </motion.h3>
                 </div>
                 {role.id === 'exec_owner' && (
                   <div className="absolute top-0 right-0 w-32 h-32 bg-[#2952ff] rounded-full blur-[40px] opacity-20 group-hover:opacity-60 transition-opacity"></div>
                 )}
              </motion.div>
            );
          }
        })}
      </div>

      {/* Expanded Role Overlay */}
      <AnimatePresence>
        {activeRole && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#e6e6e6]/80 backdrop-blur-md flex items-center justify-center p-4 md:p-12 overflow-y-auto"
          >
            <div className="absolute inset-0" onClick={() => setActiveRole(null)}></div>
            
            <motion.div
              layoutId={`role-container-${activeRole.id}`}
              className="relative w-full max-w-4xl bg-white shadow-2xl border-4 border-[#111] overflow-hidden flex flex-col md:flex-row h-[85vh] md:h-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Left Header Box */}
              <div 
                className="md:w-1/3 p-8 flex flex-col justify-between"
                style={{ backgroundColor: activeRole.color, color: activeRole.color === '#111' || activeRole.color === '#2952ff' ? '#fff' : '#111' }}
              >
                 <div>
                    <motion.div layoutId={`role-icon-${activeRole.id}`} className="mb-8 p-4 bg-white/10 inline-block rounded-none">
                      {activeRole.icon}
                    </motion.div>
                    <motion.h2 layoutId={`role-title-${activeRole.id}`} className="text-4xl lg:text-5xl font-black uppercase tracking-tighter leading-none mb-4">
                      {activeRole.title}
                    </motion.h2>
                    <span className="inline-block px-3 py-1 bg-black text-white text-xs font-bold uppercase tracking-widest mt-4">
                      {activeRole.example}
                    </span>
                 </div>
              </div>
              
              {/* Right Content Box */}
              <div className="md:w-2/3 p-8 md:p-12 bg-white flex flex-col overflow-y-auto">
                 <h3 className="text-3xl font-black uppercase tracking-tighter text-[#111] mb-6">Core Responsibilities</h3>
                 
                 <div className="text-lg font-medium text-gray-700 leading-relaxed mb-8 border-l-4 border-[#2952ff] pl-6">
                   {activeRole.description}
                 </div>

                 <div className="space-y-4 flex-1">
                   {governanceRoles.find(r => r.id === activeRole.id).description.split(',').map((item, idx) => (
                     <motion.div 
                       initial={{ opacity: 0, x: 20 }}
                       animate={{ opacity: 1, x: 0 }}
                       transition={{ delay: 0.2 + idx * 0.1 }}
                       key={idx} 
                       className="border-2 border-[#111] p-4 flex gap-4 items-start bg-[#f9f9f9] hover:bg-[#e6e6e6] transition-colors"
                     >
                        <div className="w-8 h-8 flex items-center justify-center bg-[#111] text-white flex-shrink-0 font-black">
                          {idx + 1}
                        </div>
                        <p className="font-bold text-[#111] pt-1">{item.trim().replace(/^and /, '')}</p>
                     </motion.div>
                   ))}
                 </div>
                 
                 <div className="mt-8 pt-8 border-t-2 border-black flex justify-end">
                    <button 
                      onClick={() => setActiveRole(null)}
                      className="px-6 py-3 bg-[#111] text-white font-black uppercase tracking-widest hover:bg-[#2952ff] transition-colors"
                    >
                      Close View
                    </button>
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
