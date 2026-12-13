import type { LocalizedText, SemanticColor } from "./protocol";

export type CampusZoneId =
  | "roof"
  | "control"
  | "offices"
  | "metering"
  | "hvac"
  | "factory";

export type BacsTier = 1 | 2 | 3 | 4;

export type CampusNodeRole =
  | "field"
  | "controller"
  | "gateway"
  | "backbone"
  | "supervisor"
  | "cloud";

export interface CampusNode {
  id: string;
  label: LocalizedText;
  sublabel: LocalizedText;
  zone: CampusZoneId;
  tier: BacsTier;
  role: CampusNodeRole;
  unlockedAtStage: number;
  accent: SemanticColor;
  /** Coordinates inside Building Cross-Section SVG (1000 x 560) */
  buildingPos: { x: number; y: number };
  /** Coordinates inside BACS Synoptic Pyramid SVG (1000 x 560) */
  synopticPos: { x: number; y: number };
  southboundProtocols: string[];
  northboundProtocols: string[];
  pointsCount: number;
  description: LocalizedText;
  translationChainId?: string;
}

export interface CampusLink {
  id: string;
  from: string;
  to: string;
  protocolId: string;
  protocolLabel: string;
  medium: "bus" | "ethernet" | "wireless" | "backbone";
  color: SemanticColor;
  unlockedAtStage: number;
  samplePayload: string;
}

export interface IntegrationStage {
  stage: number;
  code: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  narrative: LocalizedText;
  highlightNodeIds: string[];
  highlightLinkIds: string[];
  recommendedChainId: string;
  isoClass: "D" | "C" | "B" | "A";
  integratedPoints: number;
  campusPowerKw: number;
  pvSelfConsumptionPct: number;
}

export interface TranslationHop {
  step: number;
  tierLabel: LocalizedText;
  deviceName: LocalizedText;
  protocolId: string;
  protocolName: string;
  mediumAndPort: string;
  color: SemanticColor;
  rawRepresentation: string;
  whatHappens: LocalizedText;
}

export interface TranslationChain {
  id: string;
  title: LocalizedText;
  zoneLabel: LocalizedText;
  summary: LocalizedText;
  unlockedAtStage: number;
  hops: TranslationHop[];
}
