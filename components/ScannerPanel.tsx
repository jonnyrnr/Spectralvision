import React, { useEffect, useState } from 'react';
import { Wifi, Lock, Activity, Radio } from 'lucide-react';
import { MOCK_SSIDS, MOCK_MACS } from '../constants';
import { ScanStatus } from '../types';

interface ScannerPanelProps {
  status: ScanStatus;
  onTargetSelect: (ssid: string) => void;
}

const ScannerPanel: React.FC<ScannerPanelProps> = ({ status, onTargetSelect }) => {
  const [networks, setNetworks] = useState<any[]>([]);

  useEffect(() => {
    if (status === ScanStatus.SCANNING) {
      const interval = setInterval(() => {
        const newNet = {
          ssid: MOCK_SSIDS[Math.floor(Math.random() * MOCK_SSIDS.length)],
          mac: MOCK_MACS[Math.floor(Math.random() * MOCK_MACS.length)],
          rssi: -Math.floor(Math.random() * 60 + 30),
          channel: Math.floor(Math.random() * 11 + 1),
          security: Math.random() > 0.3 ? 'WPA2' : 'WEP',
        };
        setNetworks(prev => [newNet, ...prev].slice(0, 8));
      }, 1200);
      return () => clearInterval(interval);
    }
  }, [status]);

  return (
    <div className="border border-green-800 bg-black/80 h-full p-4 flex flex-col relative overflow-hidden">
      <div className="absolute top-0 right-0 p-2 text-xs text-green-700">WLAN0: MONITOR MODE</div>
      <h2 className="text-xl font-bold mb-4 flex items-center text-green-400">
        <Radio className="mr-2 animate-pulse" /> SPECTRUM SCANNER
      </h2>
      
      <div className="flex-1 overflow-y-auto space-y-2">
        {networks.length === 0 && (
          <div className="text-green-900 text-center mt-10 animate-pulse">
            Waiting for beacon frames...
          </div>
        )}
        {networks.map((net, idx) => (
          <div 
            key={idx} 
            onClick={() => onTargetSelect(net.ssid)}
            className="border border-green-900/50 p-2 hover:bg-green-900/20 cursor-pointer transition-all flex justify-between items-center group"
          >
            <div>
              <div className="font-bold text-sm text-green-300 group-hover:text-green-100">{net.ssid}</div>
              <div className="text-xs text-green-700 font-mono">{net.mac}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-green-500">CH {net.channel}</div>
              <div className="text-xs font-bold flex items-center gap-1">
                {net.rssi}dBm <Wifi size={12} />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 border-t border-green-900 pt-2 text-xs text-green-600 font-mono">
        <div className="flex justify-between">
          <span>INTERFACES:</span>
          <span>wlan0, eth0, lo</span>
        </div>
        <div className="flex justify-between">
          <span>TX POWER:</span>
          <span>30dBm (BOOSTED)</span>
        </div>
      </div>
    </div>
  );
};

export default ScannerPanel;