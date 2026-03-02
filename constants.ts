export const APP_VERSION = "v2.5.0-NETHUNTER-SIM";

export const MOCK_SSIDS = [
  "SKYNET_LINK_01",
  "XFINITY_SECURE_9X",
  "CORP_DATA_NODE",
  "SURVEILLANCE_V4",
  "NEIGHBOR_WIFI",
  "HIDDEN_NET_22",
  "BIOMETRIC_SENSOR_HUB"
];

export const MOCK_MACS = [
  "A1:B2:C3:D4:E5:F6",
  "12:34:56:78:90:AB",
  "DE:AD:BE:EF:CA:FE",
  "00:11:22:33:44:55"
];

export const HEX_CHARS = "0123456789ABCDEF";

export const generateHexDump = (length: number) => {
  let result = "";
  for (let i = 0; i < length; i++) {
    result += HEX_CHARS.charAt(Math.floor(Math.random() * HEX_CHARS.length));
    if (i % 2 === 1 && i !== length - 1) result += " ";
  }
  return result;
};