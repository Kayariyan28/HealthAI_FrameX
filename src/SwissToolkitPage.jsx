import React, { useState, useEffect } from 'react';
import { ArrowLeft, X, MoveUpRight, Library, FileText, ActivitySquare, ShieldCheck, Cog } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const swissToolkitData = [
  { 
    id: 'appendixA', title: 'Intake & Scoping', subtitle: 'Appendix A: Use Case Intake', 
    description: 'Framework to evaluate and scope AI use cases before any deployment occurs.',
    sections: [
      { heading: 'Basic Metadata', items: ['Use case title', 'Owner (business + clinical)', 'Tier (A-D classification)', 'Intended users', 'Patient impact surface (direct / indirect / none)'] },
      { heading: 'Technical Requirements', items: ['Data sources (EHR / claims / imaging / patient portal)', 'Tool access required (read-only / write drafts / execute constrained actions)', 'Autonomy mode requested (0-4)'] },
      { heading: 'Safety & Governance', items: ['Out-of-scope / contraindications', 'Baseline KPI(s) and target improvement', 'Safety failure modes (top 5)', 'Fairness risks and protected subgroups to monitor', 'Privacy posture (PHI present? de-identification plan?)', 'Go-live conditions (validation thresholds, monitoring readiness)'] }
    ]
  },
  { 
    id: 'appendixB', title: 'Autonomy Boundary', subtitle: 'Appendix B: Matrix',
    description: 'Defines the levels of AI autonomy and corresponding human oversight required.',
    sections: [
      { heading: 'Mode 0: Read EHR Data', items: ['Action: meds, labs, notes', 'Sign-off: N/A', 'Audit Requirement: tool-call log'] },
      { heading: 'Mode 1: Draft Documentation', items: ['Action: note draft, summary', 'Sign-off: user must sign', 'Audit Requirement: draft & edit trail', 'Rollback: revert draft'] },
      { heading: 'Mode 2: Order Proposal', items: ['Action: labs, imaging', 'Sign-off: clinician must sign', 'Audit Requirement: order provenance'] },
      { heading: 'Mode 3: Constrained Execute', items: ['Action: route message, schedule', 'Sign-off: optional, per policy', 'Audit Requirement: full action log'] },
      { heading: 'Mode 4: High-Risk Execute', items: ['Action: med changes', 'Sign-off: always 2-person review', 'Audit Requirement: full log + immediate rollback'] }
    ]
  },
  { 
    id: 'appendixC', title: 'Transparency', subtitle: 'Appendix C: Templates',
    description: 'Patient transparency and consent templates compliant with RUAIH mechanisms.',
    sections: [
      { heading: 'C1. General Notice', items: ['"We use AI-enabled software to support clinical and operational workflows. Your care team reviews decisions and remains responsible for your care."'] },
      { heading: 'C2. Point-of-care Notice', items: ['For Tier C/D Use Cases:', '"This recommendation was assisted by an AI-enabled tool. Your clinician will review it and determine the final decision."'] },
      { heading: 'C3. Consent Addendum', items: ['Purpose and intended benefits', 'What data is used (minimum necessary)', 'Whether data leaves the organization', 'How to opt out (if offered)', 'Contact for questions and reporting concerns'] },
    ]
  },
  { 
    id: 'appendixD', title: 'Privacy & Data', subtitle: 'Appendix D: Checklist',
    description: 'Privacy and data-use agreement checklist protecting patient data boundaries.',
    sections: [
      { heading: 'Data Rights', items: ['Permitted uses explicitly defined (handling of outputs and local performance data)', 'Prohibited uses (including re-identification; secondary commercialization)', 'Data minimization and retention limits'] },
      { heading: 'Security Controls', items: ['Encryption in transit and at rest', 'Access control (least privilege), logging, periodic access review', 'Incident response SLAs and breach notification requirements'] },
      { heading: 'Vendor Obligations', items: ['Third-party subcontractor flow-down clauses', 'Audit rights and penalties for non-compliance'] }
    ]
  },
  { 
    id: 'appendixE', title: 'Threat Model', subtitle: 'Appendix E: Agentic Agents',
    description: 'Comprehensive cybersecurity threat modeling tailored to autonomous AI agents.',
    sections: [
      { heading: 'Asset Inventory', items: ['PHI/EHI', 'Credentials, tokens', 'Tool endpoints, logs', 'Prompts, RAG store'] },
      { heading: 'Attack Surfaces', items: ['Prompt injection and tool manipulation', 'Credential/token theft for tool execution', 'Data exfiltration through outputs or logs', 'Poisoning of retrieval/knowledge base', 'Supply-chain attack via model updates'] },
      { heading: 'Core Controls', items: ['Zero trust principles: least privilege per request', 'Tool allowlists + schema validation + hard deny actions', 'Scoped, time-bound credentials for tool calls', 'Segmentation of agent runtime from core EHR'] }
    ]
  },
  { 
    id: 'appendixF', title: 'Interoperability', subtitle: 'Appendix F: EHR Checklist',
    description: 'Technical integration checklist for FHIR and native EHR API connections.',
    sections: [
      { heading: 'Integration Methods', items: ['Integration method selected (FHIR/SMART vs vendor-native)', 'API scopes defined and minimized; separate service accounts for backend'] },
      { heading: 'Testing', items: ['Test environment with synthetic patients established', 'Conformance tests run (e.g., Inferno test kit simulated API where relevant)'] },
      { heading: 'Resilience & Audit', items: ['Logging: request IDs, user context, patient context, action IDs', 'Downtime plan and safe failure behavior', 'Data provenance tags for AI-assisted outputs'] }
    ]
  },
  { 
    id: 'appendixG', title: 'Validation Protocol', subtitle: 'Appendix G: Pre-deploy to Pilot',
    description: 'IMDRF-aligned clinical validation protocols to execute before scaling.',
    sections: [
      { heading: 'Evaluation Elements', items: ['Intended use statement and contraindications documented', 'Valid clinical association, analytical validation, clinical validation'] },
      { heading: 'Performance & Fairness', items: ['External validation evidence reviewed (HTI-1 DSI attribute category)', 'Subgroup metrics and fairness evaluation plan complete'] },
      { heading: 'Pilot Phasing', items: ['Pilot protocol: shadow → assisted → limited execute', 'Stopping rules defined', 'Post-deployment monitoring frequency and update schedules defined'] }
    ]
  },
  { 
    id: 'appendixH', title: 'Continuous Monitor', subtitle: 'Appendix H: Drift Runbook',
    description: 'Runbook to detect and alert on data, context, and model drift in production.',
    sections: [
      { heading: 'Drift Detectors', items: ['Input drift: changes in patient mix, coding patterns, lab ranges', 'Context drift: workflow changes, clinical guideline changes', 'Model drift: vendor version changes, prompt updates', 'Agent behavior drift: tool-call patterns, action attempts, increased retries'] },
      { heading: 'Operational Guardrails', items: ['Dashboards and alert thresholds configured', 'Periodic audits and impact assessments for scaled deployments'] },
      { heading: 'Change Control', items: ['No production change without release note', 'Re-validation subset required for every change', 'Rollback plan'] }
    ]
  },
  { 
    id: 'appendixI', title: 'Procurement', subtitle: 'Appendix I: Questionnaire',
    description: 'Vendor assessment questionnaire aligned with RUAIH and HTI-1 source attributes.',
    sections: [
      { heading: 'Model Profile', items: ['Intended use and cautioned out-of-scope use', 'Training data representativeness and input features', 'External validation: where tested, by whom, and results'] },
      { heading: 'Bias & Equity', items: ['Fairness process and bias mitigation approach', 'Local tuning and validation support'] },
      { heading: 'Lifecycle & Security', items: ['Monitoring responsibilities and dashboard availability', 'Update policy: notice periods, versioning, rollback support', 'Security: encryption, access controls, assessments, incident response, audit rights'] }
    ]
  },
  { 
    id: 'appendixJ', title: 'Change Management', subtitle: 'Appendix J: Training Plan',
    description: 'Educational and change management rubrics to manage human-AI interactions safely.',
    sections: [
      { heading: 'Role-Based Training', items: ['Clinicians: interpreting outputs, limits, escalation rules', 'Nurses/Care coordinators: workflow integration, routing, safe use boundaries', 'IT/ModelOps: monitoring, rollback, incident triage, change control', 'Patient-facing staff: explaining AI use and confidentiality protections'] },
      { heading: 'Competency Checks', items: ['Scenario-based simulation ("what would you do?") for Tier C/D', 'Annual refresh required', 'Mandatory refresh training after major model/tool updates'] }
    ]
  },
  { 
    id: 'safety', title: 'Safety KPIs', subtitle: 'Operational & Fairness Metrics',
    description: 'Key performance indicators to track across the operational lifecycle.',
    sections: [
      { heading: 'Operational Metrics', items: ['Adoption rate: % eligible encounters/users where tool is used', 'Time saved: Median minutes saved per workflow step'] },
      { heading: 'Safety & Fairness Metrics', items: ['Harmful error rate: # confirmed harmful errors / 1,000 uses', 'Override/abstain rate: % outputs overridden by clinician', 'Escalation compliance: % cases where required escalation occurred', 'Subgroup performance delta', 'Benefit equity time saved'] },
      { heading: 'Reliability Metrics', items: ['PHI exposure incidents', 'Tool misuse attempts', 'Unauthorized access', 'Downtime & Latency'] }
    ]
  },
  { 
    id: 'governance', title: 'Governance Roles', subtitle: 'RACIs & Decision Rights',
    description: 'Defined accountabilities for the AI Steering Committee and Safety Boards.',
    sections: [
      { heading: 'AI Steering Committee', items: ['Tier assignment and intended use approval', 'Model/tool change approval (vendor update, prompt changes)'] },
      { heading: 'Safety & Governance Boards', items: ['Clinical Safety Review Board: Autonomy boundary (allow/deny actions)', 'Data Governance & Privacy Council: Data use + data sharing approval', 'Quality & Patient Safety lead: Safety event classification + RCA/CAPA initiation'] },
      { heading: 'Operations', items: ['ModelOps lead: Production release and rollback criteria', 'Legal/compliance lead: External reporting decision'] }
    ]
  },
];

const SVGs = [
  ({className}) => <svg viewBox="0 0 100 100" className={className} strokeWidth="4"><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="20"/><circle cx="50" cy="50" r="10"/></svg>,
  ({className}) => <svg viewBox="0 0 100 100" className={className}><circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" /><g fill="currentColor"><circle cx="50" cy="20" r="8"/><circle cx="30" cy="35" r="12"/><circle cx="70" cy="30" r="10"/><circle cx="50" cy="50" r="15"/><circle cx="30" cy="65" r="8"/><circle cx="70" cy="60" r="12"/><circle cx="50" cy="80" r="10"/><circle cx="20" cy="50" r="6"/><circle cx="80" cy="45" r="7"/><circle cx="40" cy="30" r="5"/><circle cx="60" cy="75" r="6"/><circle cx="85" cy="65" r="4"/><circle cx="15" cy="65" r="5"/></g></svg>,
  ({className}) => <svg viewBox="0 0 100 100" className={className} fill="currentColor"><circle cx="50" cy="50" r="40" /></svg>,
  ({className}) => {
    const lines = [];
    for(let i=0; i<36; i++) lines.push(<line key={i} x1="50" y1="20" x2="50" y2="5" transform={`rotate(${i*10} 50 50)`} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />);
    return <svg viewBox="0 0 100 100" className={className}><circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="4" />{lines}</svg>;
  },
  ({className}) => <svg viewBox="0 0 100 100" className={className} fill="currentColor"><circle cx="35" cy="35" r="25" /><circle cx="65" cy="65" r="15" /><circle cx="85" cy="85" r="8" /></svg>,
  ({className}) => <svg viewBox="0 0 100 100" className={className}><clipPath id="circleClip"><circle cx="50" cy="50" r="40" /></clipPath><g clipPath="url(#circleClip)">{[...Array(20)].map((_, i) => <line key={i} x1="0" y1={5+i*5} x2="100" y2={5+i*5} stroke="currentColor" strokeWidth="2" />)}</g></svg>,
  ({className}) => <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="2"><circle cx="50" cy="50" r="45" /></svg>,
  ({className}) => <svg viewBox="0 0 100 100" className={`${className} mix-blend-screen opacity-90`}><circle cx="50" cy="35" r="30" fill="gray" /><circle cx="50" cy="65" r="30" fill="#ddd" /></svg>,
  ({className}) => <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="2"><circle cx="50" cy="35" r="25" /><circle cx="50" cy="65" r="25" /></svg>,
  ({className}) => <svg viewBox="0 0 100 100" className={className} fill="currentColor">{[20, 40, 60, 80].map(y => [20, 40, 60, 80].map(x => <circle key={`${x}-${y}`} cx={x} cy={y} r="6" />))}</svg>,
  ({className}) => <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="3"><circle cx="35" cy="35" r="20" /><circle cx="65" cy="35" r="20" /><circle cx="35" cy="65" r="20" /><circle cx="65" cy="65" r="20" /><circle cx="50" cy="50" r="20" /></svg>,
  ({className}) => {
     const r = 20, cx = 50, cy = 50, circles = [];
     for(let i=0; i<6; i++) {
        const a = (i * Math.PI) / 3;
        circles.push(<circle key={i} cx={cx + r*Math.cos(a)} cy={cy + r*Math.sin(a)} r={r} />);
     }
     return <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="2"><circle cx={cx} cy={cy} r={r} />{circles}</svg>;
  }
];

export default function SwissToolkitPage({ onClose }) {
  const [activeItem, setActiveItem] = useState(null);

  // Prevent background scrolling globally while Toolkit is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] bg-[#050505] text-white overflow-y-auto selection:bg-white selection:text-black" style={{ fontFamily: "'Inter', sans-serif" }}>
      
      {/* Dynamic Header */}
      <motion.div 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-0 z-[10010] bg-[#050505]/80 backdrop-blur-xl border-b border-white/10 p-4 md:p-6 lg:px-12 flex justify-between items-center"
      >
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center animate-spin-slow">
            <Cog className="w-6 h-6 text-black" />
          </div>
          <div>
            <h1 className="text-xl md:text-3xl font-black uppercase tracking-tighter text-white">Advanced Interactive Toolkit</h1>
            <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-[#888] mt-1">Agentic AI in Healthcare · A circle is a geometric figure</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-3 md:p-4 border border-white/20 hover:bg-white hover:text-black transition-all duration-300 rounded-full group cursor-pointer"
        >
          <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </motion.div>

      {/* Shared Layout Grid Canvas */}
      <div className="max-w-[1800px] mx-auto p-4 md:p-8 lg:p-12 pb-24 relative min-h-screen">
         
         <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6"
         >
            <AnimatePresence>
              {swissToolkitData.map((item, idx) => {
                const SvgComponent = SVGs[idx % SVGs.length];
                
                // Hide grid items if an activeItem is taking full screen space.
                if (activeItem && activeItem.id !== item.id) return null;

                return (
                  <motion.div 
                    layoutId={`card-${item.id}`}
                    key={item.id}
                    onClick={() => !activeItem && setActiveItem(item)}
                    initial={{ opacity: 0, scale: 0.9, y: 50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ 
                      type: 'spring', stiffness: 300, damping: 30,
                      opacity: { duration: 0.4 },
                      layout: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } 
                    }}
                    className={`flex flex-col bg-[#0a0a0a] cursor-pointer relative overflow-hidden group
                      ${activeItem?.id === item.id 
                        ? 'col-span-full border-2 border-white min-h-[85vh] z-50 rounded-xl cursor-default shadow-[0_0_80px_rgba(255,255,255,0.15)]' 
                        : 'border border-white/10 hover:border-white/50 min-h-[450px] shadow-lg hover:shadow-2xl hover:scale-[1.02]'}
                    `}
                  >
                    
                    {/* Collapsed Poster View */}
                    {!activeItem && (
                      <motion.div layoutId={`content-${item.id}`} className="absolute inset-0 flex flex-col justify-between">
                        <div className="p-6 md:p-8 z-10 flex justify-between items-start">
                          <div>
                            <h2 className="text-2xl font-medium tracking-tight leading-tight">{item.title}</h2>
                            <p className="text-xs uppercase tracking-widest text-[#aaa] mt-2 group-hover:text-white transition-colors">{item.subtitle}</p>
                          </div>
                          <MoveUpRight className="text-[#444] group-hover:text-white transition-colors" />
                        </div>

                        <motion.div layoutId={`svg-${item.id}`} className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none">
                          <div className="w-full max-w-[220px] aspect-square transition-transform duration-1000 group-hover:scale-110 opacity-80 group-hover:opacity-100">
                             <SvgComponent className="w-full h-full fill-none stroke-white" />
                          </div>
                        </motion.div>

                        <div className="p-6 md:p-8 text-[#666] text-[10px] uppercase tracking-widest flex justify-between z-10 mt-auto bg-gradient-to-t from-black to-transparent">
                          <span>Fig. {idx + 1}</span>
                          <span className="group-hover:text-white transition-colors">Expand Details</span>
                        </div>
                      </motion.div>
                    )}

                    {/* Expanded Detail View */}
                    {activeItem?.id === item.id && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="flex flex-col md:flex-row h-full absolute inset-0 bg-[#0a0a0a]"
                      >
                         {/* Sidebar Aesthetic Pane */}
                         <div className="md:w-[35%] lg:w-[30%] bg-[#000] border-b md:border-b-0 md:border-r border-white/20 p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
                            <motion.div layoutId={`svg-${item.id}`} className="absolute -right-20 -top-20 w-80 h-80 opacity-20 pointer-events-none rotate-45">
                               <SvgComponent className="w-full h-full fill-none stroke-white" />
                            </motion.div>
                            
                            <motion.div layoutId={`content-${item.id}`} className="relative z-10">
                              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[0.9] text-white">
                                {item.title}
                              </h2>
                              <div className="mt-6 inline-block bg-white text-black px-3 py-1 text-sm font-bold uppercase tracking-widest">
                                {item.subtitle}
                              </div>
                              <p className="mt-8 text-lg font-medium text-gray-400 leading-relaxed border-l-4 border-[#00e676] pl-4">
                                {item.description}
                              </p>
                            </motion.div>
                            
                            <div className="mt-12 relative z-10">
                              <button 
                                onClick={(e) => { e.stopPropagation(); setActiveItem(null); }}
                                className="group flex items-center gap-3 bg-white text-black px-6 py-4 font-bold uppercase tracking-widest hover:bg-[#00e676] transition-colors"
                              >
                                <ArrowLeft size={20} className="group-hover:-translate-x-2 transition-transform" />
                                Return to Grid
                              </button>
                            </div>
                         </div>

                         {/* Rich Content Pane */}
                         <div className="flex-1 p-8 md:p-12 lg:p-16 overflow-y-auto custom-scrollbar relative bg-[#0a0a0a]">
                            <motion.div 
                              initial="hidden"
                              animate="visible"
                              variants={{
                                visible: { transition: { staggerChildren: 0.1, delayChildren: 0.4 } }
                              }}
                              className="max-w-4xl mx-auto space-y-12"
                            >
                               {item.sections.map((sec, sIdx) => (
                                 <motion.div 
                                    key={sIdx}
                                    variants={{
                                      hidden: { opacity: 0, x: 20 },
                                      visible: { opacity: 1, x: 0, transition: { type: 'spring', damping: 20 } }
                                    }}
                                    className="border-t-2 border-white/10 pt-8 group hover:border-[#00e676] transition-colors duration-500"
                                 >
                                    <h3 className="text-2xl font-black uppercase tracking-widest mb-6 flex items-center gap-4 text-white">
                                       <span className="text-[#ff3d00] opacity-50 text-sm">{String(sIdx + 1).padStart(2, '0')}</span> 
                                       {sec.heading}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                       {sec.items.map((bullet, bIdx) => (
                                          <div key={bIdx} className="bg-[#111] p-5 border border-white/5 hover:border-white/30 hover:bg-[#1a1a1a] transition-all flex gap-4">
                                             <div className="mt-1 flex-shrink-0">
                                                {sIdx % 3 === 0 ? <ShieldCheck className="text-[#00e676]" size={18} /> : 
                                                 sIdx % 3 === 1 ? <ActivitySquare className="text-[#ffff00]" size={18} /> : 
                                                 <FileText className="text-[#f48fb1]" size={18} />}
                                             </div>
                                             <span className="text-[#ddd] text-sm md:text-base leading-relaxed font-medium">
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
                    )}

                  </motion.div>
                );
              })}
            </AnimatePresence>
         </motion.div>
      </div>
      
      {/* Footer */}
      <div className="fixed bottom-0 left-0 right-0 p-4 text-center text-xs tracking-[0.3em] uppercase opacity-50 pointer-events-none mix-blend-difference text-white">
          Agentic AI - Compliance System Architecture
      </div>
    </div>
  );
}
