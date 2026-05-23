// pages/AnalyticsPage.jsx - Detailed analytics for a single URL
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiArrowLeft, FiLink, FiCopy, FiCheck, FiMousePointer,
  FiMonitor, FiSmartphone, FiGlobe, FiClock
} from 'react-icons/fi';
import { analyticsAPI } from '../services/api';
import { copyToClipboard, formatDate, timeAgo, truncate, exportToCSV } from '../utils/helpers';
import ClickTrendsChart from '../components/analytics/ClickTrendsChart';
import DonutChart from '../components/analytics/DonutChart';
import toast from 'react-hot-toast';
import styles from './AnalyticsPage.module.css';

const AnalyticsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, trendsRes] = await Promise.all([
          analyticsAPI.getAnalytics(id),
          analyticsAPI.getTrends(id),
        ]);
        setData(analyticsRes.data);
        setTrends(trendsRes.data.trends);
      } catch {
        toast.error('Failed to load analytics');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleCopy = async () => {
    if (!data) return;
    await copyToClipboard(data.url.shortUrl);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    if (!data?.recentVisits) return;
    exportToCSV(data.recentVisits.map(v => ({
      timestamp: new Date(v.timestamp).toLocaleString(),
      browser: v.browser,
      device: v.device,
      os: v.os,
      ip: v.ipAddress,
    })), `analytics-${data.url.shortCode}`);
    toast.success('Exported!');
  };

  if (loading) return (
    <div className={styles.loading}>
      <div className={styles.spinner} />
      <p>Loading analytics...</p>
    </div>
  );

  if (!data) return null;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <button className={styles.backBtn} onClick={() => navigate('/dashboard')}>
            <FiArrowLeft /> Back to Dashboard
          </button>
          <div className={styles.urlInfo}>
            <h1 className={styles.title}>
              <FiLink /> Analytics for /{data.url.shortCode}
            </h1>
            <div className={styles.urlMeta}>
              <a href={data.url.originalUrl} target="_blank" rel="noreferrer" className={styles.originalUrl}>
                {truncate(data.url.originalUrl, 70)}
              </a>
              <div className={styles.shortUrlRow}>
                <span className={styles.shortUrl}>{data.url.shortUrl}</span>
                <button className={styles.copyBtn} onClick={handleCopy}>
                  {copied ? <FiCheck /> : <FiCopy />}
                </button>
              </div>
            </div>
          </div>
          <div className={styles.headerActions}>
            <button className="btn btn-secondary btn-sm" onClick={handleExport}>
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        <div className={styles.content}>
          {/* Stats row */}
          <div className={styles.statsRow}>
            {[
              { label: 'Total Clicks', value: data.totalClicks, icon: <FiMousePointer />, color: '#6366f1' },
              { label: 'Created', value: formatDate(data.url.createdAt), icon: <FiClock />, color: '#0ea5e9' },
              { label: 'Last Visit', value: timeAgo(data.url.lastVisited), icon: <FiGlobe />, color: '#10b981' },
            ].map(stat => (
              <div key={stat.label} className={styles.statCard}>
                <div className={styles.statIcon} style={{ color: stat.color, background: `${stat.color}1a` }}>
                  {stat.icon}
                </div>
                <div>
                  <div className={styles.statValue}>{stat.value}</div>
                  <div className={styles.statLabel}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Click Trends Chart */}
          <div className={`card ${styles.chartCard}`}>
            <h2 className={styles.sectionTitle}>Click Trends (Last 30 days)</h2>
            {trends.length > 0 ? (
              <ClickTrendsChart data={trends} />
            ) : (
              <div className={styles.noData}>No trend data available yet.</div>
            )}
          </div>

          {/* Donut Charts Row */}
          <div className={styles.chartsRow}>
            <div className="card">
              <h2 className={styles.sectionTitle}><FiMonitor /> Browsers</h2>
              <DonutChart data={data.browserStats} label="Browser" />
            </div>
            <div className="card">
              <h2 className={styles.sectionTitle}><FiSmartphone /> Devices</h2>
              <DonutChart data={data.deviceStats} label="Device" />
            </div>
            <div className="card">
              <h2 className={styles.sectionTitle}><FiGlobe /> OS</h2>
              <DonutChart data={data.osStats} label="OS" />
            </div>
          </div>

          {/* Recent Visits */}
          <div className="card">
            <h2 className={styles.sectionTitle}>Recent Visits</h2>
            {data.recentVisits.length === 0 ? (
              <div className={styles.noData}>No visits recorded yet.</div>
            ) : (
              <div className={styles.visitsTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Browser</th>
                      <th>Device</th>
                      <th>OS</th>
                      <th>IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentVisits.map((visit, i) => (
                      <tr key={i}>
                        <td>{timeAgo(visit.timestamp)}</td>
                        <td>{visit.browser}</td>
                        <td className={styles.capitalize}>{visit.device}</td>
                        <td>{visit.os}</td>
                        <td className={styles.mono}>{visit.ipAddress}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* QR Code */}
          {data.url.qrCode && (
            <div className={`card ${styles.qrCard}`}>
              <h2 className={styles.sectionTitle}>QR Code</h2>
              <img src={data.url.qrCode} alt="QR Code" className={styles.qrImage} />
              <a href={data.url.qrCode} download={`qr-${data.url.shortCode}.png`} className="btn btn-secondary btn-sm">
                Download QR
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
