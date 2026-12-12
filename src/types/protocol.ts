export type Locale = "it" | "en";

export interface LocalizedText {
  it: string;
  en: string;
}

export type ProtocolDomain = "building" | "industrial" | "wireless";

export type PyramidLevel = "field" | "control" | "supervision" | "cloud";

export type DeviceKind =
  | "plc"
  | "bms"
  | "hmi"
  | "sensor"
  | "actuator"
  | "gateway"
  | "switch"
  | "meter"
  | "lamp"
  | "antenna"
  | "cloud"
  | "drive";

export type LinkKind = "bus" | "ethernet" | "wireless" | "ring" | "point";

export type SemanticColor =
  | "blue"
  | "green"
  | "amber"
  | "purple"
  | "cyan"
  | "rose";

export interface TopologyNode {
  id: string;
  label: string;
  sublabel?: LocalizedText;
  kind: DeviceKind;
  /** Logical grid coordinates inside SVG viewBox 880x430 */
  x: number;
  y: number;
  address?: string;
}

export interface TopologyLink {
  id: string;
  from: string;
  to: string;
  kind: LinkKind;
  label?: string;
  terminated?: boolean;
}

export interface FrameField {
  name: LocalizedText;
  value: string;
  isExample?: boolean;
  description: LocalizedText;
}

export interface FrameLayer {
  id: string;
  name: string;
  color: SemanticColor;
  /** Exact raw bytes for this layer; used for both proportional bar & hex dump */
  bytes: number[];
  summary: string;
  fields: FrameField[];
}

export interface ProtocolFrame {
  id: string;
  no: number;
  time: string;
  fromNodeId: string;
  toNodeId: string;
  /** Optional multi-hop path through intermediate nodes for topologies like EtherCAT or LoRaWAN */
  pathNodeIds?: string[];
  sourceLabel: string;
  destLabel: string;
  protocolTag: string;
  messageTitle: string;
  info: LocalizedText;
  color: SemanticColor;
  vantagePoint: LocalizedText;
  layers: FrameLayer[];
}

export interface ProtocolStep {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  explanation: LocalizedText;
  activeFrameId: string;
  activeNodeIds: string[];
  activeLinkIds: string[];
  callout?: {
    nodeId: string;
    text: string;
  };
  keyFacts: Array<{
    label: LocalizedText;
    value: string;
  }>;
}

export interface ProtocolSpec {
  osiLayers: number[];
  osiLabel: LocalizedText;
  pyramidLevels: PyramidLevel[];
  medium: LocalizedText;
  speed: string;
  maxDistance: string;
  maxNodes: string;
  topology: LocalizedText;
  determinism: LocalizedText;
  portOrEtherType: string;
  standard: string;
  pros: LocalizedText[];
  cons: LocalizedText[];
  whenToChoose: LocalizedText;
}

export interface ProtocolDefinition {
  id: string;
  name: string;
  shortName: string;
  tagline: LocalizedText;
  primaryDomain: ProtocolDomain;
  domains: ProtocolDomain[];
  accent: SemanticColor;
  summary: LocalizedText;
  specs: ProtocolSpec;
  nodes: TopologyNode[];
  links: TopologyLink[];
  frames: ProtocolFrame[];
  steps: ProtocolStep[];
  legend: Array<{
    color: SemanticColor;
    label: LocalizedText;
  }>;
  completionMetrics: Array<{
    label: LocalizedText;
    value: string;
  }>;
}
