// AI text for the simulated NetHunter console. Uses the visitor's Gemini key when one is
// saved (🔑 button); otherwise returns built-in simulated output, clearly labelled.
// Nothing here touches a real network: every target, packet and result is simulated.
import { NetworkPacket } from "../types";
import { geminiText, hasGeminiKey, errorText } from "../lib/gemini";

const DEMO = '[SIMULATED · no AI key: built-in demo output]';
const h = (s: string) => { let x = 0; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
const pick = <T,>(arr: T[], seed: number, i = 0) => arr[(seed + i * 7) % arr.length];

function localCommand(cmd: string, target: string): string {
  const s = h(cmd + target);
  const ms = (i: number) => (8 + ((s >>> i) % 40) + i * 0.37).toFixed(1);
  switch (cmd) {
    case 'ping': return `PING ${target} 56(84) bytes of data.\n` + [1, 2, 3, 4].map(i => `64 bytes from ${target}: icmp_seq=${i} ttl=${54 + (s % 8)} time=${ms(i)} ms`).join('\n') + `\n--- ${target} ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss`;
    case 'tracepath': case 'traceroute': return [1, 2, 3, 4, 5].map(i => ` ${i}: 10.${i}.${(s >>> i) % 255}.1  ${ms(i)}ms`).join('\n') + `\n 6: ${target}  ${ms(6)}ms reached`;
    case 'nmap': {
      const ports = [[22, 'ssh', 'OpenSSH 8.9p1'], [80, 'http', 'nginx 1.24'], [443, 'https', 'nginx 1.24'], [8080, 'http-proxy', 'Jetty 9.4'], [1883, 'mqtt', 'Mosquitto 2.0'], [3389, 'ms-wbt-server', 'xrdp']];
      const open = ports.filter((_, i) => ((s >>> i) & 1) || i < 2);
      return `Starting Nmap 7.94 ( https://nmap.org )\nNmap scan report for ${target}\nHost is up (0.0${s % 90}s latency).\nPORT     STATE SERVICE       VERSION\n` + open.map(p => `${String(p[0] + '/tcp').padEnd(9)}open  ${String(p[1]).padEnd(13)} ${p[2]}`).join('\n') + `\nNmap done: 1 IP address (1 host up) scanned in ${(3 + (s % 9)).toFixed(2)} seconds`;
    }
    case 'whois': return `% WHOIS (redacted)\nNetRange: ${target}/24\nOrgName: ${pick(['Sentinel Grid Holdings', 'Northwind Telemetry LLC', 'Obsidian Relay Networks'], s)}\nCountry: US\nAbuse: REDACTED FOR PRIVACY`;
    case 'exploit': return `msf6 > use auxiliary/scanner/http/http_version\nmsf6 auxiliary(http_version) > set RHOSTS ${target}\n[*] ${target}:80 nginx 1.24 (safe check only)\n[*] Auxiliary module execution completed`;
    default: return `bash: ${cmd}: simulated shell supports ping, tracepath, nmap, whois, exploit`;
  }
}

function localAnalysis(p: NetworkPacket, bio: string): string {
  const what = p.protocol === '802.11' ? 'a Wi-Fi management/beacon burst' : p.protocol === 'ICMP' ? 'an ICMP echo (reachability probe)'
    : p.protocol === 'ARP' ? 'an ARP who-has broadcast (host discovery)' : p.flag === 'SYN' ? 'a TCP connection attempt (SYN)' : p.flag === 'RST' ? 'a reset (refused or closed port)' : 'an encrypted data fragment';
  const hr = Number((bio.match(/HR:(\d+)/) || [])[1]);
  const state = !hr ? 'no bio reading' : hr > 95 ? `elevated heart rate (${hr} bpm) suggesting stress` : `steady heart rate (${hr} bpm)`;
  return `Packet ${p.id} from ${p.source} looks like ${what}; risk ${p.riskLevel}. Bio channel shows ${state}${p.riskLevel === 'HIGH' || p.riskLevel === 'CRITICAL' ? ', coinciding with the burst' : ''}.`;
}

async function ask(prompt: string, fallback: () => string): Promise<string> {
  if (!hasGeminiKey()) return `${DEMO}\n${fallback()}`;
  try { return (await geminiText(prompt, { temperature: 0.7, maxOutputTokens: 600 })).replace(/```[a-z]*\n?|```/g, '').trim(); }
  catch (e) { return `[AI ERROR] ${errorText(e)}\n${DEMO}\n${fallback()}`; }
}

export const analyzePacketData = (packet: NetworkPacket, bioReading: string) => ask(
  `You are a network and bio-signal analyst inside a SIMULATED training console. Packet: protocol ${packet.protocol}, flag ${packet.flag}, payload ${packet.payload}, source ${packet.source}. Bio reading: ${bioReading}. In at most 3 sentences, say what the packet likely is and whether the bio signal suggests stress or calm.`,
  () => localAnalysis(packet, bioReading));

export const runTerminalCommand = (command: string, target: string, context?: string) => ask(
  `You simulate the terminal of a training cyberdeck. Print only realistic RAW output (no markdown, no explanation) for: ${command} ${target}. Context: fictional ${context || 'lab network'}. Supported: ping, whois, nmap, tracepath, exploit (safe check only).`,
  () => localCommand(command, target));

export const generateFlipperSignal = (appType: string) => ask(
  `Give one short (under 15 words) realistic captured-signal line for a ${appType} module of a Flipper-style multitool, technical only.`,
  () => ({ 'Sub-GHz': 'Freq: 433.92MHz | Mod: AM650 | Protocol: Princeton | Data: 0x4B2E1', RFID: 'EM4100: [04 1A 42 F9 11]', NFC: 'Mifare Classic 1K | UID: 5A 22 F1 9C', Infrared: 'Samsung TV | Power | NEC | Addr: 0x07' } as Record<string, string>)[appType] || 'Signal captured (simulated)');
