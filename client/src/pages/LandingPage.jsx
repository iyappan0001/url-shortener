// pages/LandingPage.jsx - Public landing page
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiLink, FiZap, FiBarChart2, FiShield, FiArrowRight, FiGithub, FiCopy, FiCheck } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import styles from './LandingPage.module.css';

const features = [
  { icon: <FiZap />, title: 'Lightning Fast', desc: 'Generate short URLs instantly with our optimized API and global CDN.' },
  { icon: <FiBarChart2 />, title: 'Deep Analytics', desc: 'Track clicks, devices, browsers, and geographic locations in real-time.' },
  { icon: <FiShield />, title: 'Secure & Reliable', desc: 'JWT authentication, rate limiting, and enterprise-grade security built in.' },
  { icon: <FiLink />, title: 'Custom Aliases', desc: 'Create memorable branded short links with your own custom aliases.' },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('https://lnksnp.io/dev-docs');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.landing}>
      {/* Navbar */}
      <nav className={styles.navbar}>
        <div className={`container ${styles.navInner}`}>
          <div className={styles.logo}>
            <FiLink className={styles.logoIcon} />
            <span>LinkSnap</span>
          </div>
          <div className={styles.navLinks}>
            <button className={styles.themeToggle} onClick={toggleTheme} title="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className={styles.navLink}>Log in</Link>
                <Link to="/register" className="btn btn-primary">Get started free</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBg}>
          <div className={styles.blob1} />
          <div className={styles.blob2} />
        </div>
        <div className={`container ${styles.heroContent}`}>
          <div className={styles.heroBadge}>
            <FiZap /> Introducing LinkSnap v2.0
          </div>
          <h1 className={styles.heroTitle}>
            Simplify and track your <span className={styles.gradient}>links smarter.</span>
          </h1>
          <p className={styles.heroSub}>
            Shorten URLs, generate QR codes, and gain powerful analytics insights — all in one beautiful dashboard.
          </p>
          <div className={styles.heroCta}>
            <Link to="/register" className={`btn btn-primary btn-lg ${styles.ctaBtn}`}>
              Start shortening for free <FiArrowRight />
            </Link>
            <Link to="/login" className={`btn btn-secondary btn-lg`}>
              View dashboard
            </Link>
          </div>

          {/* Demo URL Preview */}
          <div className={styles.urlDemo}>
            <div className={styles.urlDemoLong}>
              <span>https://www.example.com/very/long/url/that/nobody/wants-to-share</span>
            </div>
            <div className={styles.urlDemoArrow}>→</div>
            <div className={styles.urlDemoShort}>
              <span>lnksnp.io/<strong>dev-docs</strong></span>
              <button className={styles.copyBtn} onClick={handleCopy}>
                {copied ? <FiCheck /> : <FiCopy />}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className={styles.stats}>
        <div className="container">
          <div className={styles.statsGrid}>
            {[
              { value: '10M+', label: 'Links Shortened' },
              { value: '150+', label: 'Countries Reached' },
              { value: '99.9%', label: 'Uptime SLA' },
              { value: '50ms', label: 'Avg Redirect Time' },
            ].map((stat) => (
              <div key={stat.label} className={styles.statItem}>
                <div className={styles.statValue}>{stat.value}</div>
                <div className={styles.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Everything you need to manage links</h2>
            <p>Powerful features designed for developers, marketers, and teams.</p>
          </div>
          <div className={styles.featuresGrid}>
            {features.map((f) => (
              <div key={f.title} className={styles.featureCard}>
                <div className={styles.featureIcon}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.ctaSection}>
        <div className="container">
          <div className={styles.ctaBox}>
            <h2>Ready to shorten smarter?</h2>
            <p>Join thousands of users tracking their links with LinkSnap.</p>
            <Link to="/register" className={`btn btn-primary btn-lg`}>
              Create your free account <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerInner}>
            <div className={styles.logo}>
              <FiLink className={styles.logoIcon} />
              <span>LinkSnap</span>
            </div>
            <p className={styles.footerText}>Built with ❤️ for the hackathon</p>
            <a href="https://github.com" target="_blank" rel="noreferrer" className={styles.footerGithub}>
              <FiGithub /> GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
