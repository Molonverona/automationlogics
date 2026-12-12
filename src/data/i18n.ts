import type { Locale, ProtocolDomain, PyramidLevel } from "@/types/protocol";

export const UI_TEXT = {
  brandTitle: {
    it: "AUTOMATION LOGICS",
    en: "AUTOMATION LOGICS",
  },
  brandSubtitle: {
    it: "EXPLORER PROTOCOLLI BUILDING & INDUSTRIAL",
    en: "BUILDING & INDUSTRIAL PROTOCOL EXPLORER",
  },
  osiLayer: {
    it: "LIVELLO OSI",
    en: "OSI LAYER",
  },
  pyramidLevel: {
    it: "PIRAMIDE",
    en: "PYRAMID",
  },
  searchPlaceholder: {
    it: "Cerca protocolli, porte, passi...",
    en: "Search protocols, ports, steps...",
  },
  searchButton: {
    it: "Cerca protocolli",
    en: "Search protocols",
  },
  showList: {
    it: "Mostra/nascondi lista protocolli (L)",
    en: "Toggle protocol list (L)",
  },
  diagramOnly: {
    it: "Solo diagramma (D)",
    en: "Diagram only (D)",
  },
  compareMatrix: {
    it: "Confronta protocolli (C)",
    en: "Compare protocols (C)",
  },
  shortcuts: {
    it: "Scorciatoie da tastiera (?)",
    en: "Keyboard shortcuts (?)",
  },
  themeToggle: {
    it: "Cambia tema chiaro/scuro (T)",
    en: "Toggle light/dark theme (T)",
  },
  sidebarHeader: {
    it: "PROTOCOLLI AUTOMAZIONE",
    en: "AUTOMATION PROTOCOLS",
  },
  filterAll: {
    it: "TUTTI",
    en: "ALL",
  },
  filterBuilding: {
    it: "BUILDING",
    en: "BUILDING",
  },
  filterIndustrial: {
    it: "INDUSTRIAL",
    en: "INDUSTRIAL",
  },
  filterWireless: {
    it: "IIoT / WIRELESS",
    en: "IIoT / WIRELESS",
  },
  viewTopology: {
    it: "TOPOLOGIA",
    en: "TOPOLOGY",
  },
  viewSequence: {
    it: "SEQUENZA",
    en: "SEQUENCE",
  },
  viewCompare: {
    it: "MATRICE CONFRONTO",
    en: "COMPARE MATRIX",
  },
  overviewTab: {
    it: "PANORAMICA",
    en: "OVERVIEW",
  },
  stepDetailsTab: {
    it: "DETTAGLIO PASSO",
    en: "STEP DETAILS",
  },
  lessonSummaryTab: {
    it: "RIEPILOGO LEZIONE",
    en: "LESSON SUMMARY",
  },
  lessonComplete: {
    it: "LEZIONE COMPLETATA",
    en: "LESSON COMPLETE",
  },
  stepOf: {
    it: "PASSO",
    en: "STEP",
  },
  of: {
    it: "DI",
    en: "OF",
  },
  packetFlow: {
    it: "FLUSSO PACCHETTI / FRAME",
    en: "PACKET / FRAME FLOW",
  },
  legend: {
    it: "Legenda",
    en: "Colour key",
  },
  colNo: { it: "N.", en: "NO." },
  colTime: { it: "TEMPO", en: "TIME" },
  colSource: { it: "SORGENTE", en: "SOURCE" },
  colDest: { it: "DESTINAZIONE", en: "DESTINATION" },
  colProto: { it: "PROTOCOLLO", en: "PROTOCOL" },
  colInfo: { it: "INFO", en: "INFO" },
  colSize: { it: "DIM.", en: "SIZE" },
  play: { it: "PLAY", en: "PLAY" },
  pause: { it: "PAUSA", en: "PAUSE" },
  replay: { it: "RIPETI", en: "REPLAY" },
  step: { it: "PASSO", en: "STEP" },
  reset: { it: "Reset", en: "Reset" },
  prevStep: { it: "Passo precedente", en: "Previous step" },
  inspectFrameHint: {
    it: "Clicca per aprire l'ispettore byte/hex",
    en: "Click to open byte/hex inspector",
  },
  bytesInFrame: {
    it: "byte in questo frame",
    en: "bytes in this frame",
  },
  bytesTitle: {
    it: "BYTE",
    en: "BYTES",
  },
  exampleBadge: {
    it: "ES.",
    en: "E.G.",
  },
  exampleLegend: {
    it: "valore d'esempio: cambia in ogni cattura reale",
    en: "example value: differs in every real capture",
  },
  specs: {
    osi: { it: "Livelli OSI", en: "OSI Layers" },
    medium: { it: "Mezzo fisico", en: "Physical Medium" },
    speed: { it: "Velocità", en: "Data Rate" },
    distance: { it: "Distanza max", en: "Max Distance" },
    nodes: { it: "Nodi max", en: "Max Nodes" },
    topology: { it: "Topologia", en: "Topology" },
    determinism: { it: "Determinismo", en: "Determinism" },
    port: { it: "Porta / EtherType", en: "Port / EtherType" },
    standard: { it: "Standard", en: "Standard" },
  },
  pros: { it: "Punti di forza", en: "Strengths" },
  cons: { it: "Limiti", en: "Limitations" },
  whenToChoose: { it: "Quando sceglierlo", en: "When to choose it" },
  nextProtocol: { it: "Prossimo protocollo", en: "Next protocol" },
  openCompare: { it: "Confronta nella matrice", en: "Compare in matrix" },
  close: { it: "Chiudi", en: "Close" },
  clickNodeHint: {
    it: "Clicca su un nodo per evidenziare i frame collegati · Clicca un pacchetto nella tabella per ispezionare i byte",
    en: "Click a node to highlight related frames · Click any packet row to inspect raw bytes",
  },
  busTerminator: {
    it: "120 Ω EOL",
    en: "120 Ω EOL",
  },
  compareTitle: {
    it: "Matrice Comparativa Protocolli Building & Industrial",
    en: "Building & Industrial Protocol Comparison Matrix",
  },
  compareSubtitle: {
    it: "Seleziona fino a 4 protocolli per un confronto affiancato oppure filtra l'intera tabella.",
    en: "Select up to 4 protocols for side-by-side comparison or filter the full table.",
  },
  compareFocusClear: {
    it: "Mostra tutti",
    en: "Show all",
  },
  compareSelectHint: {
    it: "Selezionati",
    en: "Selected",
  },
  openInExplorer: {
    it: "Apri simulazione",
    en: "Open simulation",
  },
  protocolsCount: {
    it: "protocolli",
    en: "protocols",
  },
} as const;

export const DOMAIN_LABELS: Record<ProtocolDomain, { it: string; en: string }> = {
  building: { it: "Building", en: "Building" },
  industrial: { it: "Industrial", en: "Industrial" },
  wireless: { it: "IIoT / Wireless", en: "IIoT / Wireless" },
};

export const PYRAMID_LABELS: Record<PyramidLevel, { it: string; en: string }> = {
  field: { it: "Campo (Field)", en: "Field Level" },
  control: { it: "Controllo (PLC/DDC)", en: "Control Level" },
  supervision: { it: "Supervisione (BMS/SCADA)", en: "Supervision (BMS/SCADA)" },
  cloud: { it: "IT / Cloud", en: "IT / Cloud" },
};

export function t(
  obj: { it: string; en: string },
  locale: Locale,
): string {
  return obj[locale];
}
