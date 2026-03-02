import React, { useState, useEffect, useRef } from 'react';
import { FlipperApp } from '../types';
import { Radio, CreditCard, Cpu, Wifi, Key, ChevronLeft, ChevronRight, Circle, Power, Battery, Disc, Zap, FileText, Signal, Play, Save } from 'lucide-react';

interface FlipperPanelProps {
  onLog: (content: string) => void;
  onInject?: (command: string) => void;
}

// Emulation Types
interface SavedFile {
  name: string;
  type: FlipperApp;
  data: string;
}

const FlipperPanel: React.FC<FlipperPanelProps> = ({ onLog, onInject }) => {
  const [currentApp, setCurrentApp] = useState<FlipperApp>(FlipperApp.MENU);
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  // App Specific States
  const [subGhzState, setSubGhzState] = useState<'IDLE' | 'SCANNING' | 'LIST' | 'EMULATING'>('LIST');
  const [badUsbState, setBadUsbState] = useState<'LIST' | 'RUNNING'>('LIST');
  const [nfcState, setNfcState] = useState<'READ' | 'SUCCESS' | 'EMULATING'>('READ');
  
  // Virtual Filesystem
  const [files, setFiles] = useState<SavedFile[]>([
    { name: 'Garage_Door.sub', type: FlipperApp.SUB_GHZ, data: 'Frq: 433.92MHz Key: 0x4A1B2C' },
    { name: 'Tesla_Charge.sub', type: FlipperApp.SUB_GHZ, data: 'Frq: 315.00MHz Key: 0xDEADBE' },
    { name: 'Office_Key.nfc', type: FlipperApp.NFC, data: 'UID: 04 1A 2B 3C' },
    { name: 'Demo_Payload.txt', type: FlipperApp.BAD_USB, data: 'whoami' },
    { name: 'RickRoll.txt', type: FlipperApp.BAD_USB, data: 'echo "NEVER GONNA GIVE YOU UP" | wall' },
    { name: 'Rev_Shell.txt', type: FlipperApp.BAD_USB, data: 'nc -e /bin/sh 10.0.0.1 1234' },
  ]);

  const [lastSignal, setLastSignal] = useState<string | null>(null);
  const [ledColor, setLedColor] = useState('bg-gray-800');

  const menuItems = [
    { id: FlipperApp.SUB_GHZ, icon: <Radio size={14} />, label: "Sub-GHz" },
    { id: FlipperApp.RFID, icon: <Key size={14} />, label: "125kHz RFID" },
    { id: FlipperApp.NFC, icon: <Wifi size={14} />, label: "NFC" },
    { id: FlipperApp.INFRARED, icon: <Power size={14} />, label: "Infrared" },
    { id: FlipperApp.GPIO, icon: <Cpu size={14} />, label: "GPIO" },
    { id: FlipperApp.BAD_USB, icon: <CreditCard size={14} />, label: "Bad USB" },
  ];

  // LED Effect Logic
  useEffect(() => {
    if (subGhzState === 'EMULATING' || nfcState === 'EMULATING' || badUsbState === 'RUNNING') {
        setLedColor('bg-red-500 animate-ping');
    } else if (subGhzState === 'SCANNING' || nfcState === 'READ') {
        setLedColor('bg-blue-500 animate-pulse');
    } else if (nfcState === 'SUCCESS') {
        setLedColor('bg-green-500');
    } else {
        setLedColor('bg-gray-800');
    }
  }, [subGhzState, nfcState, badUsbState]);

  // Controls Logic
  const getFilteredFiles = () => files.filter(f => f.type === currentApp);

  const handleUp = () => {
    if (currentApp === FlipperApp.MENU) {
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : menuItems.length - 1));
    } else if (currentApp === FlipperApp.SUB_GHZ && subGhzState === 'LIST') {
      const list = getFilteredFiles();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : list.length)); // +1 for "Read New"
    } else if (currentApp === FlipperApp.BAD_USB && badUsbState === 'LIST') {
      const list = getFilteredFiles();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : list.length - 1));
    }
  };

  const handleDown = () => {
    if (currentApp === FlipperApp.MENU) {
      setSelectedIndex(prev => (prev < menuItems.length - 1 ? prev + 1 : 0));
    } else if (currentApp === FlipperApp.SUB_GHZ && subGhzState === 'LIST') {
      const list = getFilteredFiles();
      setSelectedIndex(prev => (prev < list.length ? prev + 1 : 0));
    } else if (currentApp === FlipperApp.BAD_USB && badUsbState === 'LIST') {
      const list = getFilteredFiles();
      setSelectedIndex(prev => (prev < list.length - 1 ? prev + 1 : 0));
    }
  };
  
  const handleOk = async () => {
    if (currentApp === FlipperApp.MENU) {
      setCurrentApp(menuItems[selectedIndex].id);
      setSelectedIndex(0);
      setSubGhzState('LIST');
      setBadUsbState('LIST');
      setNfcState('READ');
      setLastSignal(null);
    } 
    // Sub-GHz Logic
    else if (currentApp === FlipperApp.SUB_GHZ) {
       const list = getFilteredFiles();
       if (subGhzState === 'LIST') {
         if (selectedIndex === list.length) {
            // "Read New" selected
            setSubGhzState('SCANNING');
            onLog('[Sub-GHz] Listening for 433/868MHz signals...');
            setTimeout(() => {
                const newSig = `Raw_Sig_${Math.floor(Math.random()*999)}.sub`;
                setFiles(prev => [...prev, { name: newSig, type: FlipperApp.SUB_GHZ, data: 'Frq: 433.92MHz RAW' }]);
                setSubGhzState('LIST');
                onLog(`[Sub-GHz] Captured: ${newSig}`);
            }, 3000);
         } else {
             // Emulate File
             setSubGhzState('EMULATING');
             setLastSignal(list[selectedIndex].name);
             onLog(`[Sub-GHz] Emulating ${list[selectedIndex].name}...`);
             setTimeout(() => {
                 setSubGhzState('LIST');
                 onLog(`[Sub-GHz] Transmission Complete.`);
             }, 2000);
         }
       }
    }
    // BadUSB Logic
    else if (currentApp === FlipperApp.BAD_USB) {
        if (badUsbState === 'LIST') {
            const list = getFilteredFiles();
            const file = list[selectedIndex];
            if (file) {
                setBadUsbState('RUNNING');
                onLog(`[BadUSB] Injecting payload: ${file.name}`);
                if (onInject) onInject(file.data);
                setTimeout(() => setBadUsbState('LIST'), 1500);
            }
        }
    }
    // NFC/RFID Logic
    else if (currentApp === FlipperApp.NFC || currentApp === FlipperApp.RFID) {
        if (nfcState === 'READ') {
            // Emulate a successful read
            setTimeout(() => {
                const prefix = currentApp === FlipperApp.RFID ? 'RF-ID' : 'UID';
                setLastSignal(`${prefix}: ${Math.random().toString(16).slice(2, 10).toUpperCase()}`);
                setNfcState('SUCCESS');
                onLog(`[${currentApp}] Read Successful.`);
            }, 1000);
        } else if (nfcState === 'SUCCESS') {
            setNfcState('EMULATING');
            onLog(`[${currentApp}] Emulating Captured Signal...`);
        } else {
            setNfcState('READ');
        }
    }
    // Infrared (Simple Fire)
    else if (currentApp === FlipperApp.INFRARED) {
        onLog('[Infrared] Sending NEC Protocol: Power Toggle');
        setLedColor('bg-red-500 animate-ping');
        setTimeout(() => setLedColor('bg-gray-800'), 500);
    }
  };

  const handleBack = () => {
    if (currentApp !== FlipperApp.MENU) {
      if (currentApp === FlipperApp.SUB_GHZ && subGhzState === 'SCANNING') {
          setSubGhzState('LIST');
      } else {
          setCurrentApp(FlipperApp.MENU);
          setSelectedIndex(0);
          setLastSignal(null);
      }
    }
  };

  // --- RENDERERS ---

  const renderSubGhz = () => {
      const list = getFilteredFiles();
      if (subGhzState === 'SCANNING') {
          return (
              <div className="flex flex-col items-center justify-center h-full w-full">
                  <div className="text-[10px] font-bold mb-2">Scanning 433.92MHz...</div>
                  <div className="flex items-end gap-1 h-12 w-32 border-b border-[#ff8c00]">
                      {[...Array(10)].map((_, i) => (
                          <div key={i} className="bg-[#ff8c00] w-2 animate-[bounce_0.5s_infinite]" style={{ height: `${Math.random()*100}%`, animationDelay: `${i*0.1}s`}}></div>
                      ))}
                  </div>
                  <div className="mt-2 text-[8px] animate-pulse">RSSI: -{40 + Math.floor(Math.random()*50)}dBm</div>
              </div>
          );
      }
      if (subGhzState === 'EMULATING') {
          return (
              <div className="flex flex-col items-center justify-center h-full animate-pulse">
                  <Radio size={32} />
                  <div className="mt-2 text-[10px] font-bold text-center">Broadcasting<br/>{lastSignal}</div>
              </div>
          );
      }
      return (
          <div className="w-full h-full flex flex-col">
              <div className="bg-black text-[#ff8c00] px-1 text-[10px] font-bold flex justify-between border-b border-[#333]">
                  <span>Saved Signals</span>
              </div>
              <div className="flex-1 overflow-y-auto p-1">
                  {list.map((f, i) => (
                      <div key={i} className={`text-[9px] px-1 rounded-sm ${i === selectedIndex ? 'bg-black text-[#ff8c00]' : 'text-black'}`}>
                          {f.name}
                      </div>
                  ))}
                  <div className={`text-[9px] px-1 rounded-sm ${selectedIndex === list.length ? 'bg-black text-[#ff8c00]' : 'text-black italic'}`}>
                      + Read Signal
                  </div>
              </div>
          </div>
      );
  };

  const renderBadUsb = () => {
      const list = getFilteredFiles();
      if (badUsbState === 'RUNNING') {
           return (
              <div className="flex flex-col items-center justify-center h-full">
                  <CreditCard size={32} className="animate-spin" />
                  <div className="mt-2 text-[10px] font-bold">Injecting Keystrokes...</div>
              </div>
          );
      }
      return (
          <div className="w-full h-full flex flex-col">
              <div className="bg-black text-[#ff8c00] px-1 text-[10px] font-bold flex justify-between border-b border-[#333]">
                  <span>/badusb/payloads</span>
              </div>
              <div className="flex-1 overflow-y-auto p-1">
                  {list.map((f, i) => (
                      <div key={i} className={`text-[9px] px-1 rounded-sm flex items-center gap-1 ${i === selectedIndex ? 'bg-black text-[#ff8c00]' : 'text-black'}`}>
                          <FileText size={8} /> {f.name}
                      </div>
                  ))}
              </div>
          </div>
      );
  };

  const renderRfidNfc = () => {
      const isRfid = currentApp === FlipperApp.RFID;
      const Icon = isRfid ? Key : Wifi; 

      if (nfcState === 'SUCCESS') {
           return (
              <div className="flex flex-col items-center justify-center h-full">
                  <Icon size={24} />
                  <div className="text-[10px] font-bold mt-1">{lastSignal?.split(' ')[0]}: {lastSignal?.split(' ')[1] || 'UNKNOWN'}</div>
                  <div className="mt-2 flex flex-col items-center gap-1">
                    <div className="text-[8px] uppercase font-bold text-[#ff8c00]">Read Success</div>
                    {/* The requested Emulate Option */}
                    <div className="text-[9px] bg-black text-[#ff8c00] px-2 py-0.5 rounded border border-[#ff8c00] animate-pulse cursor-pointer">
                        PRESS OK TO EMULATE
                    </div>
                  </div>
              </div>
          );
      }
      if (nfcState === 'EMULATING') {
           return (
              <div className="flex flex-col items-center justify-center h-full relative">
                  {/* Ripple Effect */}
                  <div className="absolute w-24 h-24 border-4 border-[#ff8c00]/30 rounded-full animate-ping"></div>
                  <div className="absolute w-16 h-16 border-2 border-[#ff8c00]/60 rounded-full animate-ping delay-75"></div>
                  
                  <Icon size={24} className="animate-pulse text-[#ff8c00]" />
                  <div className="text-[10px] font-bold mt-2 text-center uppercase">
                      Emulating<br/>{isRfid ? "125kHz Tag" : "NFC Device"}
                  </div>
                  <div className="text-[8px] mt-1 bg-[#ff8c00] text-black px-1 rounded font-bold">
                      BROADCASTING
                  </div>
              </div>
          );
      }
      return (
          <div className="flex flex-col items-center justify-center h-full">
              <div className="animate-bounce mb-2"><Icon size={24} /></div>
              <div className="text-[10px] font-bold text-center">
                  Reading {isRfid ? "RFID 125kHz" : "NFC"}...<br/>
                  <span className="text-[8px] font-normal opacity-70">Bring tag close</span>
              </div>
          </div>
      );
  };

  const renderInfrared = () => (
      <div className="grid grid-cols-3 gap-1 p-2 h-full content-center">
          <div className="col-span-3 text-center text-[10px] font-bold border-b border-black mb-1">Universal Remote</div>
          <div className="flex items-center justify-center border border-black rounded hover:bg-black hover:text-[#ff8c00] h-8"><Power size={12}/></div>
          <div className="flex items-center justify-center border border-black rounded hover:bg-black hover:text-[#ff8c00] h-8">VOL+</div>
          <div className="flex items-center justify-center border border-black rounded hover:bg-black hover:text-[#ff8c00] h-8">CH+</div>
          <div className="flex items-center justify-center border border-black rounded hover:bg-black hover:text-[#ff8c00] h-8 text-[8px]">MUTE</div>
          <div className="flex items-center justify-center border border-black rounded hover:bg-black hover:text-[#ff8c00] h-8">VOL-</div>
          <div className="flex items-center justify-center border border-black rounded hover:bg-black hover:text-[#ff8c00] h-8">CH-</div>
      </div>
  );

  return (
    <div className={`h-full bg-[#1a1a1a] border-4 rounded-xl p-4 flex flex-col items-center justify-between relative overflow-hidden transition-all duration-300 ${ledColor !== 'bg-gray-800' ? 'border-orange-500 shadow-[0_0_40px_rgba(255,80,0,0.3)]' : 'border-orange-600/30 shadow-[0_0_30px_rgba(255,100,0,0.1)]'}`}>
        {/* Decorative Screws */}
        <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-gray-600 shadow-inner"></div>
        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-gray-600 shadow-inner"></div>
        <div className="absolute bottom-2 left-2 w-2 h-2 rounded-full bg-gray-600 shadow-inner"></div>
        <div className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-gray-600 shadow-inner"></div>

        {/* Top Bar with LED */}
        <div className="w-full flex justify-between items-center mb-4 px-2">
            <div className={`text-[10px] font-bold tracking-widest transition-colors ${ledColor !== 'bg-gray-800' ? 'text-red-500' : 'text-orange-700'}`}>FLIPPER ZERO SIM</div>
            <div className={`w-3 h-3 rounded-full border border-black ${ledColor} shadow-[0_0_10px_currentColor] transition-all duration-300`}></div>
        </div>

      {/* Screen Container */}
      <div className="w-full aspect-[1.8/1] bg-black rounded-md p-1 border-2 border-[#333] shadow-inner relative">
        {/* LCD Backlight */}
        <div className={`w-full h-full relative overflow-hidden rounded-sm shadow-[inset_0_0_20px_rgba(0,0,0,0.2)] transition-colors duration-300 ${ledColor !== 'bg-gray-800' ? 'bg-[#ff6a00]' : 'bg-[#ff8c00]'}`}>
            {/* Pixel Grid Overlay */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/pixel-weave.png')] opacity-20 pointer-events-none z-10"></div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none z-10 opacity-50"></div>

            {/* Status Bar */}
            <div className="flex justify-between items-end text-black px-1 pt-0.5 border-b-2 border-black/80 pb-0.5 mx-1 mb-1 text-[9px] font-bold font-mono z-20 relative leading-none">
                 <span className="flex items-center gap-1"><Battery size={8} className="fill-black"/> 98%</span>
                 <span className="flex items-center gap-1"><Disc size={8}/> SD</span>
            </div>

            {/* Content Layer */}
            <div className="text-black font-mono h-[calc(100%-20px)] z-20 relative p-1">
                {currentApp === FlipperApp.MENU ? (
                <div className="grid grid-cols-2 gap-1 h-full content-start">
                    {menuItems.map((item, idx) => (
                    <div 
                        key={item.id} 
                        className={`flex items-center gap-1 px-1 py-0.5 text-[9px] font-bold border border-transparent rounded-sm transition-all ${selectedIndex === idx ? 'bg-black text-[#ff8c00] border-black' : 'text-black'}`}
                    >
                        {item.icon} <span className="truncate">{item.label}</span>
                    </div>
                    ))}
                </div>
                ) : (
                    <div className="h-full w-full">
                        {currentApp === FlipperApp.SUB_GHZ && renderSubGhz()}
                        {currentApp === FlipperApp.BAD_USB && renderBadUsb()}
                        {(currentApp === FlipperApp.NFC || currentApp === FlipperApp.RFID) && renderRfidNfc()}
                        {currentApp === FlipperApp.INFRARED && renderInfrared()}
                        {currentApp === FlipperApp.GPIO && <div className="text-center text-[10px] font-bold mt-4">GPIO Manual<br/>Control Active</div>}
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Controls Area */}
      <div className="flex flex-col items-center gap-4 w-full mt-4">
           {/* Soft Keys */}
           <div className="flex justify-between w-full px-4">
              <button 
                onClick={handleBack}
                className="w-12 h-6 rounded-t-lg bg-[#333] border-b-2 border-[#111] shadow-lg active:border-b-0 active:translate-y-0.5 transition-all text-[8px] text-gray-400 font-bold flex items-center justify-center uppercase tracking-wider hover:bg-[#444]"
              >
                Back
              </button>
              <button 
                 onClick={currentApp === FlipperApp.MENU ? undefined : handleOk}
                 className={`w-12 h-6 rounded-t-lg bg-[#333] border-b-2 border-[#111] shadow-lg active:border-b-0 active:translate-y-0.5 transition-all text-[8px] text-orange-400 font-bold flex items-center justify-center uppercase tracking-wider hover:bg-[#444] ${currentApp === FlipperApp.MENU ? 'opacity-30' : ''}`}
               >
                 OK
               </button>
           </div>

           {/* D-Pad Container */}
           <div className="relative w-36 h-36 bg-[#222] rounded-full border-4 border-[#111] shadow-[inset_0_5px_10px_rgba(0,0,0,0.5),0_5px_15px_rgba(0,0,0,0.3)] flex items-center justify-center">
              {/* D-Pad Buttons */}
              <div className="absolute top-2 w-8 h-10 bg-[#333] rounded-t-md hover:bg-[#444] active:bg-[#222] cursor-pointer flex justify-center pt-1 shadow-[0_2px_0_#000]" onClick={handleUp}><ChevronLeft className="rotate-90 text-orange-500" size={20}/></div>
              <div className="absolute bottom-2 w-8 h-10 bg-[#333] rounded-b-md hover:bg-[#444] active:bg-[#222] cursor-pointer flex justify-center pb-1 shadow-[0_2px_0_#000]" onClick={handleDown}><ChevronRight className="rotate-90 text-orange-500" size={20}/></div>
              <div className="absolute left-2 w-10 h-8 bg-[#333] rounded-l-md hover:bg-[#444] active:bg-[#222] cursor-pointer flex items-center pl-1 shadow-[0_2px_0_#000]" onClick={handleBack}><ChevronLeft className="text-orange-500" size={20}/></div>
              <div className="absolute right-2 w-10 h-8 bg-[#333] rounded-r-md hover:bg-[#444] active:bg-[#222] cursor-pointer flex items-center justify-end pr-1 shadow-[0_2px_0_#000]" onClick={handleOk}><ChevronRight className="text-orange-500" size={20}/></div>
              
              {/* Center OK Button */}
              <div onClick={handleOk} className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-700 rounded-full shadow-[inset_0_2px_5px_rgba(255,255,255,0.3),0_3px_5px_rgba(0,0,0,0.5)] cursor-pointer hover:brightness-110 active:scale-95 transition-all flex items-center justify-center border-4 border-[#222] z-10 group">
                <Circle size={8} className="fill-white text-white opacity-80 group-hover:scale-125 transition-transform"/>
              </div>
           </div>
      </div>
      
      <div className="mt-2 text-[8px] text-gray-600 text-center font-mono">
        HW.VER.3.0 // DO NOT DISTRIBUTE
      </div>
    </div>
  );
};

export default FlipperPanel;