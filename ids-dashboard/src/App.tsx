import { useEffect, useState } from 'react';

interface Alert {
  id: number;
  timestamp: string;
  attacker_ip: string;
  attack_type: string;
  details: string;
}

function App() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/alerts');
        const data = await response.json();
        
        if (Array.isArray(data)) {
          setAlerts(data);
        } else {
          console.error('API Error: Data is not an array!', data);
          setAlerts([]); 
        }
      } catch (error) {
        console.error('Failed to fetch alerts:', error);
        setAlerts([]); 
      }
    };

    fetchAlerts(); 
    const interval = setInterval(fetchAlerts, 3000); 
    return () => clearInterval(interval);
  }, []);

  // --- DATA ANALYTICS ENGINE ---
  const safeAlerts = Array.isArray(alerts) ? alerts : [];
  
  // Metric 1: Total Volume
  const totalAlerts = safeAlerts.length;

  // Metric 2: Unique IPs (Using a Set to filter duplicates)
  const uniqueIPs = new Set(safeAlerts.map(a => a?.attacker_ip).filter(Boolean)).size;

  // Metric 3: Top Threat Vector (Calculating frequency)
  const threatCounts = safeAlerts.reduce((acc, alert) => {
    const type = alert?.attack_type;
    if (type) acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const topThreat = Object.keys(threatCounts).length > 0 
    ? Object.keys(threatCounts).reduce((a, b) => threatCounts[a] > threatCounts[b] ? a : b) 
    : 'None';

  // --- UI STYLES ---
  const cardStyle = {
    backgroundColor: '#222',
    border: '1px solid #444',
    borderRadius: '8px',
    padding: '1.5rem',
    flex: 1,
    textAlign: 'center' as const,
  };

  const metricValueStyle = {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#00ccff',
    margin: '0.5rem 0',
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif', backgroundColor: '#141414', color: '#fff', minHeight: '100vh' }}>
      <h1 style={{ borderBottom: '2px solid #333', paddingBottom: '1rem', marginTop: 0 }}>🛡️ Live Security Operations Center</h1>
      
      {/* --- TELEMETRY RIBBON --- */}
      <div style={{ display: 'flex', gap: '1.5rem', marginTop: '2rem', marginBottom: '2rem' }}>
        <div style={cardStyle}>
          <div style={{ color: '#aaa', fontSize: '0.9rem', textTransform: 'uppercase' }}>Total Threats Detected</div>
          <div style={metricValueStyle}>{totalAlerts}</div>
        </div>
        
        <div style={cardStyle}>
          <div style={{ color: '#aaa', fontSize: '0.9rem', textTransform: 'uppercase' }}>Unique Attacker IPs</div>
          <div style={metricValueStyle}>{uniqueIPs}</div>
        </div>
        
        <div style={cardStyle}>
          <div style={{ color: '#aaa', fontSize: '0.9rem', textTransform: 'uppercase' }}>Primary Threat Vector</div>
          <div style={{ ...metricValueStyle, color: topThreat === 'SQL Injection' ? '#ff9900' : '#00ccff' }}>
            {topThreat}
          </div>
        </div>
      </div>
      
      {/* --- EVENT LOG TABLE --- */}
      <div style={{ backgroundColor: '#1a1a1a', borderRadius: '8px', border: '1px solid #333', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#222', color: '#aaa', borderBottom: '2px solid #333' }}>
              <th style={{ padding: '16px' }}>Timestamp</th>
              <th style={{ padding: '16px' }}>Attacker IP</th>
              <th style={{ padding: '16px' }}>Threat Level</th>
              <th style={{ padding: '16px' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {safeAlerts.map((alert) => (
              <tr key={alert?.id || Math.random()} style={{ borderBottom: '1px solid #2a2a2a' }}>
                <td style={{ padding: '16px', color: '#ccc' }}>{alert?.timestamp ? new Date(alert.timestamp).toLocaleTimeString() : 'N/A'}</td>
                <td style={{ padding: '16px', color: '#ff4d4d', fontWeight: 'bold' }}>{alert?.attacker_ip || 'Unknown'}</td>
                <td style={{ padding: '16px' }}>
                  <span style={{ 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    backgroundColor: alert?.attack_type === 'SQL Injection' ? 'rgba(255, 153, 0, 0.2)' : 'rgba(0, 204, 255, 0.2)',
                    color: alert?.attack_type === 'SQL Injection' ? '#ff9900' : '#00ccff',
                    fontSize: '0.9rem'
                  }}>
                    {alert?.attack_type || 'Unknown'}
                  </span>
                </td>
                <td style={{ padding: '16px', fontFamily: 'monospace', color: '#888' }}>{alert?.details || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
