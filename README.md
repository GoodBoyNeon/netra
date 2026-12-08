# NETRA

Project for SAMB Annual Day - 2083 (Science Exhibition)

## File Structure

```
netra/
├── docs/                     # proposal PDF, architecture diagram, wiring notes
├── shared/                   # the contract all modules agree on
│   ├── reading.schema.json   # sensor reading format
│   ├── alert.schema.json     # alert/risk format (5/15/30/60/180/360 min horizons)
│   └── config.json           # thresholds, node IDs, wards/areas
├── firmware/
│   ├── node-main/            # PlatformIO: sensors + siren/LED + SMS (SIM800L)
│   │   ├── platformio.ini
│   │   ├── include/config.h
│   │   ├── lib/              # sensors/, siren/, sms/, comms/
│   │   └── src/main.cpp
│   └── node-captive-portal/  # PlatformIO: Wi-Fi AP + captive portal + help form
│       ├── platformio.ini
│       ├── data/             # portal HTML/CSS/JS (LittleFS)
│       └── src/main.cpp
├── ai/
│   ├── data/                 # raw/ and processed/ (gitignored)
│   ├── notebooks/
│   ├── src/                  # simulate.py, features.py, train.py, evaluate.py, export.py
│   ├── models/               # trained model files
│   └── requirements.txt
├── server/                   # glue: receives readings, runs model, triggers alerts
│   └── ...                   # imports ai/src for inference
├── dashboard/                # website (reads from server)
├── tools/                    # fake sensor feeder, serial logger, test scripts
└── README.md
```
