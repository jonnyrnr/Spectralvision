import React, { useState, useEffect, useRef } from 'react';
import ScannerPanel from './components/ScannerPanel';
import BioMonitor from './components/BioMonitor';
import PacketSniffer from './components/PacketSniffer';
import FlipperPanel from './components/FlipperPanel';
import { ScanStatus, BioData, NetworkPacket, TerminalLog } from './types';
import { analyzePacketData, runTerminalCommand } from './services/geminiService';
import { generateHexDump } from './constants';
import { Play, Square, Eye, AlertTriangle, Radio } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<ScanStatus>(ScanStatus.IDLE);
  const [bioData, setBioData] = useState<BioData[]>([]);
  const [packets, setPackets] = useState<NetworkPacket[]>([]);
  const [logs, setLogs] = useState<TerminalLog[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [autoHunt, setAutoHunt] = useState(false);
  const [targetSSID, setTargetSSID] = useState<string | null>(null);
  
  // New State for Hardware/Flipper Mode
  const [isFlipperMode, setIsFlipperMode] = useState(false);

  // Simulation Refs for async access
  const packetsRef = useRef<NetworkPacket[]>([]);
  const bioDataRef = useRef<BioData[]>([]);
  const autoHuntRef = useRef(autoHunt);

  // Sync ref with state
  useEffect(() => {
    autoHuntRef.current = autoHunt;
  }, [autoHunt]);

  // Add Log Helper
  const addLog = (type: TerminalLog['type'], content: string) => {
    setLogs(prev => [...prev, {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      type,
      content
    }]);
  };

  // Toggle Scanning
  const toggleScan = () => {
    if (status === ScanStatus.IDLE) {
      setStatus(ScanStatus.SCANNING);
      addLog('SYSTEM', "INITIALIZING MONITOR MODE ON WLAN0...");
      addLog('SYSTEM', "AIRMON-NG START WLAN0");
      addLog('OUTPUT', "Interface wlan0mon created.");
    } else {
      setStatus(ScanStatus.IDLE);
      setTargetSSID(null);
      setAutoHunt(false);
      addLog('SYSTEM', "MONITOR MODE DISABLED.");
    }
  };

  // Generic Command Executor (Used by Flipper BadUSB and Tools)
  const executeCommand = async (fullCommand: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    
    // Simulate typing speed if coming from Flipper?
    // For now, just instant.
    addLog('COMMAND', fullCommand);
    
    const parts = fullCommand.trim().split(/\s+/);
    const cmdBase = parts[0] === 'msfconsole' ? 'exploit' : parts[0];
    const last = parts[parts.length - 1];
    const target = parts.length > 1 && !last.startsWith('-') && !last.endsWith('"') ? last : 'localhost';

    try {
      const output = await runTerminalCommand(cmdBase, target);
      addLog('OUTPUT', output);
    } catch (e) {
      addLog('ERROR', 'Execution failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Automated Attack Sequence
  const triggerAutoHunt = async (packet: NetworkPacket) => {
    if (isProcessing) return; // Prevent overlapping automated tasks
    setIsProcessing(true);

    try {
      addLog('SYSTEM', `[AUTO-HUNT] CRITICAL THREAT DETECTED: ${packet.source}`);
      addLog('SYSTEM', `[AUTO-HUNT] ENGAGING AUTOMATED COUNTERMEASURES...`);

      // Phase 1: Reconnaissance
      addLog('COMMAND', `tracepath -n ${packet.source}`);
      await new Promise(r => setTimeout(r, 1500));
      const traceOutput = await runTerminalCommand('tracepath', packet.source);
      addLog('OUTPUT', traceOutput);

      // Phase 2: Vulnerability Scan
      addLog('COMMAND', `nmap -sV --script=vuln ${packet.source}`);
      await new Promise(r => setTimeout(r, 2000));
      const nmapOutput = await runTerminalCommand('nmap', packet.source);
      addLog('OUTPUT', nmapOutput);

      // Phase 3: AI Analysis & Mitigation
      addLog('COMMAND', `ai-sentinel --analyze-threat ${packet.id}`);
      
      const currentBio = bioDataRef.current[bioDataRef.current.length - 1];
      const bioString = currentBio 
        ? `HR:${currentBio.heartRate.toFixed(0)} RESP:${currentBio.respiration.toFixed(0)}` 
        : "N/A";
        
      const analysis = await analyzePacketData(packet, bioString);
      addLog('AI_ANALYSIS', analysis);

      addLog('SYSTEM', `[AUTO-HUNT] THREAT MITIGATED. RESUMING PATROL.`);

    } catch (err) {
      addLog('ERROR', 'AUTO-HUNT SEQUENCE ABORTED DUE TO TIMEOUT.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Execute Tool Command (Manual)
  const handleRunTool = async (tool: string, packet: NetworkPacket) => {
    if (tool === 'ANALYZE') {
       if (isProcessing) return;
       setIsProcessing(true);
      addLog('COMMAND', `ai-analyze --target ${packet.id} --proto ${packet.protocol}`);
      
      const currentBio = bioData[bioData.length - 1];
      const bioString = currentBio 
        ? `HR:${currentBio.heartRate.toFixed(0)} RES:${currentBio.respiration.toFixed(0)}` 
        : "N/A";

      const result = await analyzePacketData(packet, bioString);
      addLog('AI_ANALYSIS', result);
      setIsProcessing(false);
    } else {
      // Use the generic executor
      const cmd = `${tool} ${packet.source}`;
      executeCommand(cmd);
    }
  };

  // Simulated Data Generation Loop
  useEffect(() => {
    if (status === ScanStatus.IDLE) return;

    const interval = setInterval(() => {
      const now = new Date();
      
      // Generate Bio Data (Simulating CSI Breathing/Heart)
      const newBio: BioData = {
        time: now.toLocaleTimeString(),
        heartRate: 60 + Math.random() * 40 + (Math.sin(now.getTime() / 1000) * 10),
        respiration: 16 + Math.random() * 4,
        movementIndex: Math.random() * 100
      };

      setBioData(prev => {
        const updated = [...prev.slice(-30), newBio];
        bioDataRef.current = updated;
        return updated;
      });

      // Generate Packet Data
      if (Math.random() > 0.6) {
        const protocols = ['TCP', 'UDP', '802.11', 'ICMP', 'ARP'] as const;
        const flags = ['SYN', 'ACK', 'DATA', 'FIN', 'RST'] as const;
        const newPacket: NetworkPacket = {
          id: crypto.randomUUID(),
          timestamp: now.toISOString(),
          protocol: protocols[Math.floor(Math.random() * protocols.length)],
          source: `192.168.1.${Math.floor(Math.random() * 255)}`,
          destination: `10.0.0.${Math.floor(Math.random() * 255)}`,
          payload: generateHexDump(12),
          flag: flags[Math.floor(Math.random() * flags.length)],
          riskLevel: Math.random() > 0.85 ? 'CRITICAL' : (Math.random() > 0.5 ? 'MED' : 'LOW')
        };
        
        setPackets(prev => {
           const updated = [...prev.slice(-40), newPacket];
           packetsRef.current = updated;
           return updated;
        });

        // AUTO-HUNT LOGIC
        if (autoHuntRef.current && newPacket.riskLevel === 'CRITICAL') {
           triggerAutoHunt(newPacket);
        }
      }
    }, 900);

    return () => clearInterval(interval);
  }, [status]); 

  return (
    <div className="min-h-screen bg-black text-green-500 p-2 sm:p-4 flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center mb-4 border-b border-green-800 pb-2 bg-black z-10">
        <div className="flex items-center gap-3">
          <Eye className="w-8 h-8 text-green-400 animate-pulse" />
          <div>
            <h1 className="text-2xl font-bold tracking-widest text-white">SPECTRAL NETHUNTER</h1>
            <p className="text-xs text-green-600">v3.2.0 // AUTOMATION CORE ONLINE</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          
          {/* Flipper Toggle */}
          <button
            onClick={() => setIsFlipperMode(!isFlipperMode)}
            className={`flex items-center gap-2 px-3 py-1 text-xs border transition-all rounded ${isFlipperMode ? 'bg-orange-600/20 border-orange-500 text-orange-500' : 'bg-gray-900 border-gray-700 text-gray-500'}`}
          >
            <Radio size={14} />
            {isFlipperMode ? 'HARDWARE MODE' : 'SOFTWARE MODE'}
          </button>

          <div className="w-px h-8 bg-green-900 mx-1 hidden sm:block"></div>

          <div className="text-right hidden sm:block">
             <div className="text-xs text-green-700">AUTOMATION</div>
             <button 
               onClick={() => status !== ScanStatus.IDLE && setAutoHunt(!autoHunt)}
               disabled={status === ScanStatus.IDLE}
               className={`text-xs font-bold px-2 py-0.5 border transition-all ${autoHunt ? 'border-red-500 bg-red-900/20 text-red-500 animate-pulse shadow-[0_0_10px_rgba(255,0,0,0.3)]' : 'border-green-800 text-green-800 hover:border-green-500 hover:text-green-500'}`}
             >
               {autoHunt ? 'AUTO-HUNT: ENGAGED' : 'AUTO-HUNT: OFF'}
             </button>
          </div>
          
          <button 
            onClick={toggleScan}
            className={`flex items-center gap-2 px-6 py-2 font-bold transition-all border ${
              status === ScanStatus.IDLE 
                ? 'bg-green-900/20 border-green-500 hover:bg-green-500 hover:text-black' 
                : 'bg-red-900/20 border-red-500 hover:bg-red-500 hover:text-black text-red-500'
            }`}
          >
            {status === ScanStatus.IDLE ? <Play size={18} /> : <Square size={18} />}
            {status === ScanStatus.IDLE ? 'INITIATE SCAN' : 'ABORT'}
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 overflow-hidden">
        
        {/* Left Col: Network Scanner OR Flipper Panel (3 cols) */}
        <div className="md:col-span-3 h-full">
          {isFlipperMode ? (
            <FlipperPanel 
              onLog={(msg) => addLog('FLIPPER', msg)} 
              onInject={executeCommand}
            />
          ) : (
            <ScannerPanel 
              status={status} 
              onTargetSelect={(ssid) => {
                setTargetSSID(ssid);
                addLog('SYSTEM', `TARGET ACQUIRED: ${ssid}`);
                addLog('COMMAND', `airodump-ng --bssid ${ssid} wlan0mon`);
              }} 
            />
          )}
        </div>

        {/* Mid Col: Bio-Metrics (4 cols) */}
        <div className="md:col-span-4 h-full flex flex-col gap-4">
          <div className="h-full">
             <BioMonitor data={bioData} />
          </div>
        </div>

        {/* Right Col: Packet Sniffer & Terminal (5 cols) */}
        <div className="md:col-span-5 h-full">
          <PacketSniffer 
            packets={packets}
            logs={logs}
            isAnalyzing={isProcessing}
            onRunTool={handleRunTool}
          />
        </div>
      </div>

      {/* Footer Disclaimer */}
      <footer className="mt-2 text-[10px] text-green-900 flex justify-between items-center border-t border-green-900/30 pt-1">
        <div className="flex items-center gap-2">
           <AlertTriangle size={10} />
           <span>WARNING: USE OF NETHUNTER TOOLS ON UNAUTHORIZED NETWORKS IS ILLEGAL.</span>
        </div>
        <div>SIMULATION MODE ACTIVE // KALI KERNEL V5.10.0-kali7-amd64</div>
      </footer>
    </div>
  );
};

export default App;