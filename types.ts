export interface SignalData {
  time: string;
  strength: number;
  noise: number;
}

export interface BioData {
  time: string;
  heartRate: number;
  respiration: number;
  movementIndex: number;
}

export interface NetworkPacket {
  id: string;
  timestamp: string;
  protocol: 'TCP' | 'UDP' | 'ICMP' | '802.11' | 'ARP';
  source: string;
  destination: string;
  payload: string;
  flag: 'SYN' | 'ACK' | 'FIN' | 'RST' | 'DATA';
  riskLevel: 'LOW' | 'MED' | 'HIGH' | 'CRITICAL';
}

export interface TerminalLog {
  id: string;
  type: 'COMMAND' | 'OUTPUT' | 'ERROR' | 'SYSTEM' | 'AI_ANALYSIS' | 'FLIPPER';
  content: string;
  timestamp: string;
}

export enum ScanStatus {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  ANALYZING = 'ANALYZING',
  LOCKED = 'TARGET_LOCKED',
  AUTO_HUNT = 'AUTO_HUNT_ENGAGED'
}

export enum FlipperApp {
  MENU = 'MENU',
  SUB_GHZ = 'Sub-GHz',
  RFID = '125 kHz RFID',
  NFC = 'NFC',
  INFRARED = 'Infrared',
  GPIO = 'GPIO',
  IBUTTON = 'iButton',
  BAD_USB = 'Bad USB'
}