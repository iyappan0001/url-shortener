// pages/DashboardPage.jsx - Main authenticated dashboard
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FiLink, FiBarChart2, FiLogOut, FiPlus, FiSearch, FiMoon, FiSun,
  FiMenu, FiX, FiUser, FiTrendingUp, FiMousePointer, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useUrls } from '../hooks/useUrls';
import { analyticsAPI } from '../services/api';
import CreateUrlModal from '../components/dashboard/CreateUrlModal';
import UrlCard from '../components/dashboard/UrlCard';
import OverviewChart from '../components/analytics/OverviewChart';
import SkeletonCard from '../components/common/SkeletonCard';
import styles from './DashboardPage.module.css';

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { urls, loading, pagination, fetchUrls, createUrl, deleteUrl, updateUrl } = useUrls();
  const [showModal, setShowModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [overview, setOverview] = useState(null);

  // Fetch URLs with current filters
  const loadUrls = useCallback(() => {
    fetchUrls({ page, limit: 8, search });
  }, [fetchUrls, page, search]);

  useEffect(() => {
    loadUrls();
  }, [loadUrls]);

  // Fetch overview stats
  useEffect(() => {
    analyticsAPI.getOverview()
      .then(res => setOverview(res.data.overview))
      .catch(() => {});
  }, [urls]); // Refresh when URLs change

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleCreate = async (data) => {
    await createUrl(data);
    setShowModal(false);
    loadUrls();
  };

  const stats = [
    { label: 'Total Links', value: overview?.totalUrls ?? urls.length, icon: <FiLink />, color: '#6366f1' },
    { label: 'Total Clicks', value: overview?.totalClicks ?? 0, icon: <FiMousePointer />, color: '#0ea5e9' },
    { label: 'Top Performer', value: overview?.topUrls?.[0]?.clicks ?? 0, icon: <FiTrendingUp />, color: '#10b981', suffix: 'clicks' },
  ];

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <Link to="/" className={styles.sidebarLogo}>
            <FiLink /> LinkSnap
          </Link>
          <button className={`${styles.closeBtn} hide-desktop`} onClick={() => setSidebarOpen(false)}>
            <FiX />
          </button>
        </div>

        <nav className={styles.sidebarNav}>
          <div className={`${styles.navItem} ${styles.navItemActive}`}>
            <FiBarChart2 /> Dashboard
          </div>
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <div className={styles.userName}>{user?.name}</div>
              <div className={styles.userEmail}>{user?.email}</div>
            </div>
          </div>
          <button className={styles.logoutBtn} onClick={logout} title="Logout">
            <FiLogOut />
          </button>
        </div>
      </aside>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}

      {/* Main Content */}
      <main className={styles.main}>
        {/* Top bar */}
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button className={`${styles.menuBtn} hide-desktop`} onClick={() => setSidebarOpen(true)}>
              <FiMenu />
            </button>
            <div>
              <h1 className={styles.pageTitle}>Dashboard</h1>
              <p className={styles.pageSubtitle}>Welcome back, {user?.name?.split(' ')[0]}!</p>
            </div>
          </div>
          <div className={styles.topbarRight}>
            <button className={styles.themeBtn} onClick={toggleTheme}>
              {theme === 'dark' ? <FiSun /> : <FiMoon />}
            </button>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <FiPlus /> <span className="hide-mobile">New Link</span>
            </button>
          </div>
        </header>

        <div className={styles.content}>
          {/* Stats */}
          <div className={styles.statsGrid}>
            {stats.map((stat) => (
              <div key={stat.label} className={styles.statCard}>
                <div className={styles.statIcon} style={{ color: stat.color, background: `${stat.color}1a` }}>
                  {stat.icon}
                </div>
                <div>
                  <div className={styles.statValue}>
                    {stat.value?.toLocaleString()}{stat.suffix ? ` ${stat.suffix}` : ''}
                  </div>
                  <div className={styles.statLabel}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Chart */}
          {overview?.recentTrend && overview.recentTrend.length > 0 && (
            <div className={`card ${styles.chartCard}`}>
              <h2 className={styles.sectionTitle}>Click Trends (Last 7 days)</h2>
              <OverviewChart data={overview.recentTrend} />
            </div>
          )}

          {/* URLs Section */}
          <div className={`card ${styles.urlsSection}`}>
            <div className={styles.urlsHeader}>
              <h2 className={styles.sectionTitle}>Your Links</h2>
              <div className={styles.searchWrap}>
                <FiSearch className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search links..."
                  value={search}
                  onChange={handleSearch}
                  className={`form-input ${styles.searchInput}`}
                />
              </div>
            </div>

            {/* URL List */}
            {loading ? (
              <div className={styles.urlList}>
                {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : urls.length === 0 ? (
              <div className={styles.emptyState}>
                <FiLink className={styles.emptyIcon} />
                <h3>No links yet</h3>
                <p>Create your first short link to get started</p>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                  <FiPlus /> Create Link
                </button>
              </div>
            ) : (
              <div className={styles.urlList}>
                {urls.map(url => (
                  <UrlCard
                    key={url._id}
                    url={url}
                    onDelete={deleteUrl}
                    onUpdate={updateUrl}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className={styles.pagination}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPage(p => p - 1)}
                  disabled={!pagination.hasPrevPage}
                >
                  <FiChevronLeft /> Prev
                </button>
                <span className={styles.pageInfo}>
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={!pagination.hasNextPage}
                >
                  Next <FiChevronRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Create URL Modal */}
      {showModal && (
        <CreateUrlModal onClose={() => setShowModal(false)} onCreate={handleCreate} />
      )}
    </div>
  );
};

export default DashboardPage;
