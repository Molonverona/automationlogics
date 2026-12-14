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
  showMore: { it: "Mostra tutto", en: "Show more" },
  showLess: { it: "Mostra meno", en: "Show less" },
  copyLink: { it: "Copia link a questo passo", en: "Copy link to this step" },
  linkCopied: { it: "Link copiato!", en: "Link copied!" },
  copyHex: { it: "Copia HEX", en: "Copy hex" },
  hexCopied: { it: "Copiato!", en: "Copied!" },
  zoomIn: { it: "Zoom avanti", en: "Zoom in" },
  zoomOut: { it: "Zoom indietro", en: "Zoom out" },
  zoomFit: { it: "Adatta alla vista (doppio clic)", en: "Fit to view (double-click)" },
  panHint: {
    it: "Trascina per spostare · Rotella per zoom · Clic su un nodo per filtrare i frame",
    en: "Drag to pan · Wheel to zoom · Click a node to filter frames",
  },
  collapse: { it: "Riduci pannello", en: "Collapse panel" },
  expand: { it: "Espandi pannello", en: "Expand panel" },
  resizeHint: { it: "Trascina per ridimensionare", en: "Drag to resize" },
  tabExplain: { it: "Spiegazione", en: "Explanation" },
  tabPackets: { it: "Pacchetti", en: "Packets" },
  tabSpecs: { it: "Specifiche", en: "Specs" },
  progressLabel: { it: "Completati", en: "Completed" },
  sidebarSearch: { it: "Filtra protocolli, porte…", en: "Filter protocols, ports…" },
  noProtocolMatch: { it: "Nessun protocollo trovato", en: "No protocol found" },
  colProtocol: { it: "Protocollo", en: "Protocol" },
  colDomain: { it: "Dominio", en: "Domain" },
  nextStep: { it: "Passo successivo", en: "Next step" },
  goToStep: { it: "Vai al passo", en: "Go to step" },
  quickGuide: { it: "Guida rapida", en: "Quick guide" },
  welcomeTitle: { it: "Benvenuto in AutomationLogics", en: "Welcome to AutomationLogics" },
  welcomeSubtitle: {
    it: "Impara come comunicano davvero i dispositivi di building e industrial automation: frame, byte e topologie, passo dopo passo.",
    en: "Learn how building & industrial automation devices really talk: frames, bytes and topologies, step by step.",
  },
  welcomeTip1Title: { it: "Scegli un protocollo", en: "Pick a protocol" },
  welcomeTip1: {
    it: "Dalla lista a sinistra, filtrando per Building, Industrial o IIoT.",
    en: "From the left list, filtering by Building, Industrial or IIoT.",
  },
  welcomeTip2Title: { it: "Segui la simulazione", en: "Follow the simulation" },
  welcomeTip2: {
    it: "Premi PLAY o usa ← → per vedere i frame viaggiare sul bus.",
    en: "Press PLAY or use ← → to watch frames travel on the bus.",
  },
  welcomeTip3Title: { it: "Apri i byte", en: "Open the bytes" },
  welcomeTip3: {
    it: "Clicca un pacchetto per l'ispettore HEX campo per campo.",
    en: "Click a packet for the field-by-field HEX inspector.",
  },
  welcomeQuickStart: { it: "Inizia da un dominio", en: "Start from a domain" },
  welcomeStart: { it: "Inizia da Modbus RTU", en: "Start with Modbus RTU" },
  bacsPlatformLabel: {
    it: "Piattaforma BacsHelp",
    en: "BacsHelp Platform",
  },
  bacsPlatformDesc: {
    it: "Scopri oltre 25 calcolatori gratuiti per Building Automation, ISO 52120, SRI, punti I/O ed efficienza energetica.",
    en: "Explore 25+ free engineering calculators for Building Automation, ISO 52120, SRI, I/O sizing & energy efficiency.",
  },
  createdByLabel: {
    it: "Ideato da",
    en: "Created by",
  },
  authorRole: {
    it: "Founder BacsHelp · Smart Building & Automation Engineering (Verona)",
    en: "Founder of BacsHelp · Smart Building & Automation Engineering (Verona)",
  },
  curatedByNote: {
    it: "Scheda tecnica a cura di Giuliano Molon · Ecosistema BacsHelp",
    en: "Technical sheet curated by Giuliano Molon · BacsHelp Ecosystem",
  },
  openBacsCalculators: {
    it: "Calcolatori BACS & ISO 52120",
    en: "BACS & ISO 52120 Calculators",
  },
  aboutFounder: {
    it: "Chi è Giuliano Molon",
    en: "About Giuliano Molon",
  },
  compareCuratedBy: {
    it: "Matrice tecnica a cura di Giuliano Molon — BacsHelp Engineering Platform (www.bacshelp.com)",
    en: "Technical matrix curated by Giuliano Molon — BacsHelp Engineering Platform (www.bacshelp.com)",
  },
  playgroundButton: {
    it: "Calcolatori Live (P)",
    en: "Live Calculators (P)",
  },
  wizardButton: {
    it: "Wizard Scelta (W)",
    en: "Protocol Wizard (W)",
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
