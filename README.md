# AutomationLogics

Explorer interattivo stile *engineering blueprint* per comprendere e confrontare i protocolli di **Building Automation (BMS)**, **Industrial Automation (OT)** e **IIoT / Wireless**.

## Protocolli inclusi (18)

- **Building Automation**: `BACnet MS/TP`, `BACnet/IP`, `KNX TP`, `KNXnet/IP`, `DALI / DALI-2`, `M-Bus / Wireless M-Bus`
- **Serial & Hybrid / IIoT**: `Modbus RTU`, `Modbus TCP`, `MQTT`, `OPC UA`
- **Wireless LPWAN**: `LoRa (PHY)`, `LoRaWAN`
- **Industrial Automation**: `PROFIBUS DP`, `PROFINET`, `EtherCAT`, `IO-Link`, `EtherNet/IP`, `CANopen`

## Funzionalità principali

- **Topologia isometrica SVG interattiva** con nodi hardware (PLC, DDC, Gateway, Drive, Lampade, Contatori, Antenne LoRa), terminazioni `120 Ω EOL` e animazione dei pacchetti passo-passo
- **Diagramma di Sequenza temporale** e **Packet / Frame Flow** stile Wireshark
- **Ispettore Byte / Hex & ASCII** con barra proporzionale dei layer e spiegazione campo per campo
- **Matrice Comparativa** affiancata (fino a 4 protocolli o filtro per dominio)
- **Bilingue IT / EN**, **Dark / Light blueprint theme**, ricerca globale (`Ctrl+K`) e scorciatoie da tastiera (`?`)

## Sviluppo locale

```bash
npm install
npm run dev
```
