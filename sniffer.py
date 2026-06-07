from scapy.all import sniff, IP, TCP, Raw
import time
import psycopg2
import subprocess

# Database Connection Settings
DB_CONFIG = {
    "dbname": "ids_logs",
    "user": "ids_admin",
    "password": "supersecure123",
    "host": "127.0.0.1",
    "port": "5432"
}

scan_tracker = {}
SCAN_THRESHOLD = 15  
TIME_WINDOW = 5      
MALICIOUS_SIGNATURE = b"' OR '1'='1"

def log_alert(attacker_ip, attack_type, details):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        insert_query = "INSERT INTO alerts (attacker_ip, attack_type, details) VALUES (%s, %s, %s)"
        cursor.execute(insert_query, (attacker_ip, attack_type, details))
        conn.commit()
        cursor.close()
        conn.close()
        print("   [+] Alert saved to PostgreSQL.")
    except Exception as e:
        print(f"   [-] Database Error: {e}")

# --- NEW: ACTIVE DEFENSE MODULE ---
def ban_ip(ip_address):
    print(f"   [X] ACTIVE DEFENSE TRIGGERED: Banning IP {ip_address} at OS Firewall!")
    try:
        # Executes: sudo iptables -A INPUT -s <IP> -j DROP
        subprocess.run(["iptables", "-A", "INPUT", "-s", ip_address, "-j", "DROP"], check=True)
        print("   [X] Firewall rule successfully applied.")
    except Exception as e:
        print(f"   [-] Failed to apply firewall rule: {e}")

def packet_callback(packet):
    global scan_tracker
    
    if packet.haslayer(IP) and packet.haslayer(TCP):
        src_ip = packet[IP].src
        dst_port = packet[TCP].dport
        
        # Rule 1: SQL Injection
        if packet.haslayer(Raw):
            payload = packet[Raw].load
            if MALICIOUS_SIGNATURE in payload:
                print(f"\n[!!!] CRITICAL: SQL Injection Attempt!")
                log_alert(src_ip, "SQL Injection", f"Target Port: {dst_port}, Payload: {payload}")
                ban_ip(src_ip) # Trigger the ban!
        
        # Rule 2: Port Scan
        current_time = time.time()
        if src_ip not in scan_tracker:
            scan_tracker[src_ip] = {"ports": set(), "first_seen": current_time}
            
        tracker = scan_tracker[src_ip]
        if current_time - tracker["first_seen"] > TIME_WINDOW:
            tracker["ports"].clear()
            tracker["first_seen"] = current_time
            
        tracker["ports"].add(dst_port)
        
        if len(tracker["ports"]) >= SCAN_THRESHOLD:
            print(f"\n[!!!] CRITICAL: Aggressive Port Scan Detected!")
            log_alert(src_ip, "Port Scan", f"Scanned {len(tracker['ports'])} unique ports")
            ban_ip(src_ip) # Trigger the ban!
            tracker["ports"].clear()

print("Starting IPS Active Defense Engine...")
sniff(iface="lo", filter="tcp", prn=packet_callback)
