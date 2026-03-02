import React, { useEffect, useRef, useState, useMemo } from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { BioData } from '../types';
import { Activity, Heart, Wind, Radio } from 'lucide-react';

interface BioMonitorProps {
  data: BioData[];
}

// Simple point type for our wireframe
type Point = { x: number; y: number };

const BioMonitor: React.FC<BioMonitorProps> = ({ data }) => {
  const current = data[data.length - 1] || { heartRate: 70, respiration: 18, movementIndex: 0 };
  const [wavePhase, setWavePhase] = useState(0);
  
  // Animation frame loop for smooth wave/jitter animation
  useEffect(() => {
    let frameId: number;
    const animate = () => {
      setWavePhase(prev => (prev + 0.1) % (Math.PI * 2));
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // --- Visualization Logic ---

  // 1. Calculate Human Geometry based on interference (movement) and physiology
  const skeleton = useMemo(() => {
    // Base Human Model (Normalized 0-100 coordinate space)
    const basePoints: Record<string, Point> = {
      head: { x: 50, y: 15 },
      neck: { x: 50, y: 25 },
      lShoulder: { x: 35, y: 28 },
      rShoulder: { x: 65, y: 28 },
      chest: { x: 50, y: 35 }, // Breathing center
      hips: { x: 50, y: 55 },
      lKnee: { x: 40, y: 75 },
      rKnee: { x: 60, y: 75 },
      lFoot: { x: 35, y: 95 },
      rFoot: { x: 65, y: 95 },
      lElbow: { x: 30, y: 40 },
      rElbow: { x: 70, y: 40 },
      lHand: { x: 25, y: 50 },
      rHand: { x: 75, y: 50 },
    };

    // Apply Breathing Expansion to Chest/Shoulders
    // Breathing cycle: 0 to 1 based on time (simulated by wavePhase for smoothness relative to rate)
    // Note: In a real app we'd integrate `current.respiration` into the phase speed, 
    // but here we map a sine wave to the expansion for visual feedback.
    const breathFactor = Math.sin(Date.now() / (60000 / current.respiration) * Math.PI * 2) * 0.5 + 0.5; // 0..1
    const chestExpansion = 2 * breathFactor;
    
    // Apply Movement Noise (Interference Jitter)
    // Higher movement = more noise in the vertices
    const jitter = current.movementIndex * 0.1; 
    
    const distort = (p: Point, xMod = 0, yMod = 0) => ({
      x: p.x + (Math.random() - 0.5) * jitter + xMod,
      y: p.y + (Math.random() - 0.5) * jitter + yMod
    });

    return {
      head: distort(basePoints.head),
      neck: distort(basePoints.neck),
      // Shoulders/Chest expand with breath
      lShoulder: distort(basePoints.lShoulder, -chestExpansion, 0),
      rShoulder: distort(basePoints.rShoulder, chestExpansion, 0),
      chest: distort(basePoints.chest), 
      hips: distort(basePoints.hips),
      lKnee: distort(basePoints.lKnee),
      rKnee: distort(basePoints.rKnee),
      lFoot: distort(basePoints.lFoot),
      rFoot: distort(basePoints.rFoot),
      lElbow: distort(basePoints.lElbow, -chestExpansion/2, 0),
      rElbow: distort(basePoints.rElbow, chestExpansion/2, 0),
      lHand: distort(basePoints.lHand),
      rHand: distort(basePoints.rHand),
    };
  }, [current, wavePhase]); // Re-calc on every frame/data update

  // Generate WiFi Wave Lines (Background Interference Field)
  const renderWiFiWaves = () => {
    const waves = [];
    for (let i = 0; i < 5; i++) {
      const yOffset = i * 20;
      // Calculate a path that bends slightly around the center (x=50) to simulate refraction
      // Simple sine wave logic
      let d = `M 0 ${yOffset + 10} `;
      for(let x = 0; x <= 100; x+=5) {
        // Interference calculation:
        // Disturbance is highest near x=50 (human)
        const distFromCenter = Math.abs(x - 50);
        const interference = Math.max(0, 1 - distFromCenter / 20) * (current.movementIndex / 5);
        
        const y = yOffset + 10 + Math.sin(x * 0.1 + wavePhase + i) * 5 + (Math.random() * interference);
        d += `L ${x} ${y} `;
      }
      waves.push(
        <path 
          key={i} 
          d={d} 
          stroke="rgba(0, 255, 65, 0.2)" 
          strokeWidth="1" 
          fill="none" 
          vectorEffect="non-scaling-stroke" 
        />
      );
    }
    return waves;
  };

  return (
    <div className="border border-green-800 bg-black/80 h-full flex flex-col relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-2 bg-green-900/10 border-b border-green-800 flex justify-between items-center z-10">
         <h2 className="text-sm font-bold flex items-center text-green-400">
           <Activity className="mr-2" size={16}/> CSI BIO-SENSING
         </h2>
         <div className="text-[10px] text-green-600 font-mono animate-pulse">
            SIGNAL: -{Math.floor(40 + Math.random() * 10)}dBm
         </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row pt-8 relative">
        
        {/* VISUALIZER PANE (Left/Top) */}
        <div className="flex-1 relative border-b md:border-b-0 md:border-r border-green-900/50 min-h-[200px]">
          {/* SVG Canvas */}
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
             <defs>
               <filter id="glow">
                 <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
                 <feMerge>
                   <feMergeNode in="coloredBlur"/>
                   <feMergeNode in="SourceGraphic"/>
                 </feMerge>
               </filter>
               <linearGradient id="scan-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="50%" stopColor="#00ff41" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="transparent" />
               </linearGradient>
             </defs>

             {/* 1. Background WiFi Waves */}
             {renderWiFiWaves()}

             {/* 2. Human Wireframe */}
             <g filter="url(#glow)" stroke="#00ff41" strokeWidth="0.5" fill="none" opacity={0.8 + Math.random() * 0.2}>
               {/* Torso */}
               <path d={`M ${skeleton.neck.x} ${skeleton.neck.y} L ${skeleton.chest.x} ${skeleton.chest.y} L ${skeleton.hips.x} ${skeleton.hips.y}`} />
               {/* Shoulders */}
               <path d={`M ${skeleton.lShoulder.x} ${skeleton.lShoulder.y} L ${skeleton.neck.x} ${skeleton.neck.y} L ${skeleton.rShoulder.x} ${skeleton.rShoulder.y}`} />
               {/* Arms */}
               <path d={`M ${skeleton.lShoulder.x} ${skeleton.lShoulder.y} L ${skeleton.lElbow.x} ${skeleton.lElbow.y} L ${skeleton.lHand.x} ${skeleton.lHand.y}`} />
               <path d={`M ${skeleton.rShoulder.x} ${skeleton.rShoulder.y} L ${skeleton.rElbow.x} ${skeleton.rElbow.y} L ${skeleton.rHand.x} ${skeleton.rHand.y}`} />
               {/* Legs */}
               <path d={`M ${skeleton.hips.x} ${skeleton.hips.y} L ${skeleton.lKnee.x} ${skeleton.lKnee.y} L ${skeleton.lFoot.x} ${skeleton.lFoot.y}`} />
               <path d={`M ${skeleton.hips.x} ${skeleton.hips.y} L ${skeleton.rKnee.x} ${skeleton.rKnee.y} L ${skeleton.rFoot.x} ${skeleton.rFoot.y}`} />
               
               {/* Head (Circle) */}
               <circle cx={skeleton.head.x} cy={skeleton.head.y} r="5" fill="rgba(0, 255, 65, 0.1)" />
             </g>

             {/* 3. Heart Node (Pulse Animation) */}
             <circle 
               cx={skeleton.chest.x - 2} 
               cy={skeleton.chest.y - 2} 
               r={current.heartRate > 0 ? (2 + Math.sin(Date.now() / (60000/current.heartRate) * Math.PI * 2)) : 0} 
               fill="#ff3333" 
               opacity="0.8"
               filter="url(#glow)"
             />

             {/* 4. Scanning Effect Overlay */}
             <rect x="0" y="0" width="100" height="100" fill="url(#scan-gradient)" opacity="0.1">
                <animate attributeName="y" from="-100" to="100" dur="3s" repeatCount="indefinite" />
             </rect>
          </svg>

          {/* Detection Status Overlay */}
          <div className="absolute bottom-2 left-2">
             <div className="text-[10px] font-bold text-green-400 bg-black/50 px-1 border border-green-900">
                SUBJECT DETECTED
             </div>
             <div className="text-[9px] text-green-600 font-mono">
                CONFIDENCE: {(90 + Math.random() * 10).toFixed(1)}%
             </div>
          </div>
        </div>

        {/* DATA PANE (Right/Bottom) */}
        <div className="w-full md:w-1/3 p-2 flex flex-col gap-2 bg-black/40">
           
           {/* Metric: Heart Rate */}
           <div className="flex items-center justify-between border-b border-green-900/50 pb-1">
             <div className="flex items-center gap-2 text-green-600">
               <Heart size={12} /> <span className="text-[10px] font-bold">HR</span>
             </div>
             <div className="text-xl font-bold text-green-400 font-mono">
               {current.heartRate.toFixed(0)} <span className="text-[10px] text-green-700">BPM</span>
             </div>
           </div>

           {/* Metric: Respiration */}
           <div className="flex items-center justify-between border-b border-green-900/50 pb-1">
             <div className="flex items-center gap-2 text-green-600">
               <Wind size={12} /> <span className="text-[10px] font-bold">RESP</span>
             </div>
             <div className="text-xl font-bold text-blue-400 font-mono">
               {current.respiration.toFixed(0)} <span className="text-[10px] text-green-700">RPM</span>
             </div>
           </div>

           {/* Metric: Interference (Movement) */}
           <div className="flex items-center justify-between border-b border-green-900/50 pb-1">
             <div className="flex items-center gap-2 text-green-600">
               <Radio size={12} /> <span className="text-[10px] font-bold">CSI NOISE</span>
             </div>
             <div className={`text-xl font-bold font-mono ${current.movementIndex > 20 ? 'text-red-400' : 'text-gray-400'}`}>
               {current.movementIndex.toFixed(1)}%
             </div>
           </div>

           {/* Mini Chart */}
           <div className="flex-1 min-h-[60px] opacity-70">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.slice(-20)}>
                   <YAxis hide domain={['auto', 'auto']} />
                   <Line type="monotone" dataKey="heartRate" stroke="#00ff41" strokeWidth={1} dot={false} isAnimationActive={false} />
                   <Line type="monotone" dataKey="respiration" stroke="#3b82f6" strokeWidth={1} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
           </div>
        </div>

      </div>
      
      <div className="p-1 text-[9px] text-green-800 text-center font-mono border-t border-green-900/30 bg-black">
        ANALYZING 5GHZ CSI SUB-CARRIER AMPLITUDE VARIANCE
      </div>
    </div>
  );
};

export default BioMonitor;