import type { Metadata } from "next";
import BuildingSimulator from "@/components/building/BuildingSimulator";

export const metadata: Metadata = {
  title:
    "Smart Campus Integrato BACS — AutomationLogics by BacsHelp | Giuliano Molon",
  description:
    "Simulazione interattiva di un edificio/campus misto in cui tutti i 18 protocolli di campo (DALI-2, KNX, M-Bus, Modbus, BACnet, IO-Link, PROFINET, EtherCAT, LoRaWAN) convergono nei DDC/PLC fino al sistema generale BMS/SCADA e Cloud MQTT.",
};

export default function BuildingPage() {
  return <BuildingSimulator />;
}
