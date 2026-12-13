# BacsHelp · AutomationLogics

Explorer grafico interattivo dell'ecosistema **[BacsHelp](https://www.bacshelp.com)** — ideato da **[Giuliano Molon](https://www.bacshelp.com/about-me.php)** — per comprendere e confrontare sul campo i protocolli di **Building Automation (BMS)**, **Industrial Automation (OT)** e **IIoT / Wireless**.

## Protocolli inclusi (18)

- **Building Automation**: `BACnet MS/TP`, `BACnet/IP`, `KNX TP`, `KNXnet/IP`, `DALI / DALI-2`, `M-Bus / Wireless M-Bus`
- **Serial & Hybrid / IIoT**: `Modbus RTU`, `Modbus TCP`, `MQTT`, `OPC UA`
- **Wireless LPWAN**: `LoRa (PHY)`, `LoRaWAN`
- **Industrial Automation**: `PROFIBUS DP`, `PROFINET`, `EtherCAT`, `IO-Link`, `EtherNet/IP`, `CANopen`

## Funzionalità principali

- **Simulatore Smart Campus Integrato (`/building`)**: costruzione progressiva in 7 fasi (Uffici → Contatori → Centrale HVAC → Smart Factory → Tetto LoRaWAN → Dorsale IP → Supervisione BMS/SCADA & Cloud MQTT in Classe A ISO 52120) con doppia vista **Spaccato Edificio** + **Sinottico Architetturale BACS** e **Ispettore di Traduzione Gateway**
- **Identità grafica BacsHelp**: tipografia (`Plus Jakarta Sans`, `Space Grotesk`, `JetBrains Mono`), palette Royal Blue (`#2563eb`) + Emerald (`#34d399`) e collegamenti diretti ai 25+ calcolatori tecnici di [www.bacshelp.com](https://www.bacshelp.com)
- **Topologia isometrica SVG con Zoom & Pan**: trascinamento, zoom a rotella, frecce direzionali, nodi hardware 2.5D, terminazioni `120 Ω EOL` e animazione pacchetti
- **Barra narrativa & Timeline interattiva + Deep Linking (`?p=...&s=...`)**: condivisione diretta di qualsiasi protocollo e passo
- **Ispettore Byte / Hex & ASCII potenziato**: barra proporzionale dei layer cliccabile per bloccare il layer (`Pin`), copia istantanea della stringa HEX e navigazione `← / →`
- **Layout Mobile dedicato**: schede `Spiegazione`, `Pacchetti` e `Specifiche` per smartphone e tablet + dock pacchetti ridimensionabile su desktop
- **Matrice Comparativa affiancata**, ricerca globale (`Ctrl+K`), bilingue `IT` / `EN` e tema `Dark` / `Light` senza flash iniziale

## Sviluppo locale

```bash
npm install
npm run dev
```

---

© 2026 **BacsHelp — Giuliano Molon** · [www.bacshelp.com](https://www.bacshelp.com)
