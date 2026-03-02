import { GoogleGenAI } from "@google/genai";
import { NetworkPacket } from "../types";

const initGemini = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzePacketData = async (packet: NetworkPacket, bioReading: string): Promise<string> => {
  const ai = initGemini();
  if (!ai) return "ERROR: AI MODULE NOT FOUND. CHECK API KEY.";

  const prompt = `
    Role: You are an elite cybersecurity specialist and bio-digital signal analyst using a Kali Linux based toolset.
    
    Task: Analyze the following intercepted network packet and correlated bio-metric signal. 
    The user is performing a "WiFi Sensing" scan where WiFi CSI (Channel State Information) is used to detect biological presence.
    
    Input Data:
    - Protocol: ${packet.protocol}
    - Flag: ${packet.flag}
    - Payload Snippet (Hex): ${packet.payload}
    - Current Bio-Metric State: ${bioReading}
    - Source IP: ${packet.source}
    
    Output Requirement:
    - Provide a short, technical "Analysis Log" (max 3 sentences).
    - Identify what information might be passing (e.g., "Encrypted telemetry," "Heartbeat keep-alive," "Video stream fragment").
    - Mention if the bio-signal indicates stress or calm, and if it correlates with the data burst.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "NO ANALYSIS DATA RETURNED.";
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return "ANALYSIS FAILED: CONNECTION RESET BY PEER.";
  }
};

export const runTerminalCommand = async (command: string, target: string, context?: string): Promise<string> => {
  const ai = initGemini();
  if (!ai) return "ERROR: SHELL DISCONNECTED.";

  const prompt = `
    Role: You are the kernel of a specialized Kali NetHunter OS running on a cyberdeck.
    Task: Generate the RAW TERMINAL OUTPUT for the following command. Do not explain the command, just show the output.
    
    Command: ${command} ${target}
    Context: Target is a node in a ${context || "secure corporate network"}.
    
    Rules:
    - If command is 'ping', show 4-5 lines of ping output with realistic latency.
    - If command is 'whois', generate a realistic redacted WHOIS record for a fictional surveillance company or government agency.
    - If command is 'nmap', show an Nmap scan result with open ports (e.g., 22, 80, 443, 8080) and service versions.
    - If command is 'tracepath' or 'traceroute', show hops.
    - If command is 'exploit', show a Metasploit-style console output attempting a safe check.
    
    Make it look cool, technical, and authentic. No markdown code blocks, just the raw text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "COMMAND FAILED.";
  } catch (error) {
    return "SHELL ERROR: PIPE BROKEN.";
  }
};

export const generateFlipperSignal = async (appType: string): Promise<string> => {
  const ai = initGemini();
  if (!ai) return "RAW_DATA_ERROR";

  const prompt = `
    Role: You are a hardware hacking multi-tool (like a Flipper Zero).
    Task: Generate a short, realistic "Captured Signal" description for the ${appType} module.
    
    Rules:
    - For Sub-GHz: Return something like "Freq: 433.92MHz | Mod: AM650 | Protocol: Princeton | Data: 0x4B2E1 (24bit)"
    - For RFID: Return a 125kHz card ID like "EM4100: [04 1A 42 F9 11]"
    - For NFC: Return "Mifare Classic 1K | UID: 5A 22 F1 9C"
    - For Infrared: Return "Samsung TV | Power | Protocol: NEC | Addr: 0x07"
    - Keep it strictly technical and concise (under 15 words).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "NO SIGNAL DETECTED";
  } catch (error) {
    return "HARDWARE TIMEOUT";
  }
};