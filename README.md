# Stateful Network Intrusion Prevention System (IPS)

A full-stack, stateful Intrusion Prevention System (IPS) engineered to detect, log, and actively block malicious network traffic in real-time. 

This project bypasses standard OS application layers to analyze raw network packets, maintaining stateful memory of connections to detect advanced scanning techniques, and automatically updates Linux `iptables` to isolate attackers.

## 🏗️ Architecture Stack
* **Detection Engine:** Python & Scapy (Deep Packet Inspection & Stateful Tracking)
* **Data Persistence:** PostgreSQL (Relational logging of attack vectors)
* **Backend API:** Node.js, Express & TypeScript (RESTful data bridge)
* **Security Dashboard:** React, Vite & TypeScript (Real-time SOC telemetry visualization)

## 🛡️ Core Features
* **Stateful Port Scan Detection:** Tracks unique destination ports targeted by a single source IP within a sliding time window.
* **Stateless Signature Matching:** Inspects raw TCP payloads for malicious strings (e.g., SQL Injection vectors).
* **Active Defense Mechanism:** Automatically interfaces with the Linux Kernel firewall (`iptables`) to drop traffic from identified hostile actors.
* **Live SOC Dashboard:** Polling React interface that visualizes database logs, total threat volume, and primary attack vectors in real-time.

## 🚀 Threat Scenarios Mitigated
1. **Aggressive Nmap Scans:** Detected via the stateful memory dictionary.
2. **Web Application Attacks (SQLi):** Detected via payload signature analysis.
