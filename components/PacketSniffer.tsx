import React, { useRef, useEffect, useState } from 'react';
    import { NetworkPacket, TerminalLog } from '../types';
    import { Terminal, Cpu, Search, Activity, Shield, Command } from 'lucide-react';
    
    interface PacketSnifferProps {
      packets: NetworkPacket[];
      logs: TerminalLog[];
      isAnalyzing: boolean;
      onRunTool: (tool: string, packet: NetworkPacket) => void;
    }
    
    const PacketSniffer: React.FC<PacketSnifferProps> = ({ packets, logs, isAnalyzing, onRunTool }) => {
      const packetEndRef = useRef<HTMLDivElement>(null);
      const terminalEndRef = useRef<HTMLDivElement>(null);
      const [selectedPacketId, setSelectedPacketId] = useState<string | null>(null);
    
      useEffect(() => {
        packetEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, [packets]);
    
      useEffect(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, [logs]);
    
      const selectedPacket = packets.find(p => p.id === selectedPacketId);
    
      return (
        <div className="h-full flex flex-col gap-4">
          {/* Packet Stream List */}
          <div className="border border-green-800 bg-black/80 flex-1 flex flex-col overflow-hidden min-h-[40%]">
            <h2 className="text-xl font-bold p-3 border-b border-green-800 flex items-center text-green-400 bg-green-900/10">
              <Activity className="mr-2" size={18} /> TRAFFIC INTERCEPT
            </h2>
            <div className="flex-1 overflow-y-auto font-mono text-xs">
              <div className="flex bg-green-900/20 text-green-600 p-1 font-bold sticky top-0">
                <span className="w-16">TIME</span>
                <span className="w-12">PROTO</span>
                <span className="w-32">SOURCE</span>
                <span className="w-32">DEST</span>
                <span className="flex-1">PAYLOAD</span>
              </div>
              {packets.map((pkt) => (
                <div 
                  key={pkt.id} 
                  className={`p-1 border-b border-green-900/30 flex gap-2 cursor-pointer transition-colors ${
                    selectedPacketId === pkt.id ? 'bg-green-900/60' : 'hover:bg-green-900/30'
                  } ${pkt.riskLevel === 'CRITICAL' ? 'text-red-400' : 'text-green-500'}`}
                  onClick={() => setSelectedPacketId(pkt.id)}
                >
                  <span className="w-16 opacity-50">{pkt.timestamp.split('T')[1].split('.')[0]}</span>
                  <span className="w-12 font-bold">{pkt.protocol}</span>
                  <span className="w-32 truncate">{pkt.source}</span>
                  <span className="w-32 truncate opacity-70">{pkt.destination}</span>
                  <span className="truncate flex-1 opacity-50 font-mono">{pkt.payload}</span>
                </div>
              ))}
              <div ref={packetEndRef} />
            </div>
          </div>
    
          {/* Toolkit & Controls */}
          <div className="border-t border-b border-green-800 bg-black/90 p-2 flex items-center gap-2 overflow-x-auto">
            <span className="text-xs text-green-700 font-bold whitespace-nowrap px-2">TOOLKIT //</span>
            {selectedPacket ? (
               <>
                 <button onClick={() => onRunTool('ANALYZE', selectedPacket)} className="px-3 py-1 bg-blue-900/30 border border-blue-500 text-blue-400 text-xs hover:bg-blue-900/50 flex items-center gap-1"><Cpu size={12}/> AI SCAN</button>
                 <button onClick={() => onRunTool('whois', selectedPacket)} className="px-3 py-1 bg-green-900/30 border border-green-500 text-green-400 text-xs hover:bg-green-900/50 flex items-center gap-1"><Search size={12}/> WHOIS</button>
                 <button onClick={() => onRunTool('ping -c 4', selectedPacket)} className="px-3 py-1 bg-green-900/30 border border-green-500 text-green-400 text-xs hover:bg-green-900/50 flex items-center gap-1"><Command size={12}/> PING</button>
                 <button onClick={() => onRunTool('nmap -sV -T4', selectedPacket)} className="px-3 py-1 bg-green-900/30 border border-green-500 text-green-400 text-xs hover:bg-green-900/50 flex items-center gap-1"><Shield size={12}/> NMAP</button>
                 <button onClick={() => onRunTool('msfconsole -x "use exploit/multi/handler"', selectedPacket)} className="px-3 py-1 bg-red-900/30 border border-red-500 text-red-400 text-xs hover:bg-red-900/50 flex items-center gap-1 font-bold">EXPLOIT</button>
               </>
            ) : (
              <span className="text-xs text-green-800 italic">Select a packet to engage countermeasures...</span>
            )}
          </div>
    
          {/* Terminal Output */}
          <div className="border border-green-800 bg-[#0a0a0a] flex-1 flex flex-col shadow-[0_0_15px_rgba(0,255,65,0.05)] overflow-hidden min-h-[40%]">
            <h2 className="text-xl font-bold p-2 border-b border-green-800 flex items-center text-green-400 bg-green-900/10">
              <Terminal className="mr-2" size={18} /> KALI TERMINAL
            </h2>
            <div className="flex-1 overflow-y-auto font-mono text-sm p-3 font-medium">
              {logs.length === 0 && (
                <div className="opacity-30 text-green-500">
                  root@nethunter:~# waiting for input...<br/>
                  {">_"}
                </div>
              )}
              {logs.map((log) => (
                <div key={log.id} className="mb-2 break-words">
                  {log.type === 'COMMAND' && (
                    <div className="text-white">
                      <span className="text-green-500">root@nethunter:~#</span> {log.content}
                    </div>
                  )}
                  {log.type === 'OUTPUT' && (
                    <div className="text-green-300 opacity-90 whitespace-pre-wrap pl-2 border-l-2 border-green-900/50 mt-1">
                      {log.content}
                    </div>
                  )}
                  {log.type === 'AI_ANALYSIS' && (
                    <div className="text-blue-300 whitespace-pre-wrap pl-2 border-l-2 border-blue-500 mt-1 bg-blue-900/10 p-2">
                      <span className="text-blue-500 text-xs font-bold">[AI LAYER]</span> {log.content}
                    </div>
                  )}
                  {log.type === 'SYSTEM' && (
                    <div className="text-yellow-500 text-xs italic">
                      {"> "}{log.content}
                    </div>
                  )}
                  {log.type === 'FLIPPER' && (
                    <div className="text-orange-500 text-xs border-l-2 border-orange-500 pl-2 bg-orange-900/10 p-1">
                      <span className="font-bold">[FLIPPER]</span> {log.content}
                    </div>
                  )}
                </div>
              ))}
               {isAnalyzing && (
                 <div className="animate-pulse text-green-500 mt-2">
                   <span className="inline-block w-2 h-4 bg-green-500 mr-1 align-middle"></span>
                   PROCESSING...
                 </div>
               )}
               <div ref={terminalEndRef} />
            </div>
          </div>
        </div>
      );
    };
    
    export default PacketSniffer;