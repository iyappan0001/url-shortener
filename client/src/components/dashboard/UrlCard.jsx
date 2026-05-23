// components/dashboard/UrlCard.jsx - Individual URL row card
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCopy, FiCheck, FiTrash2, FiEdit2, FiBarChart2, FiExternalLink,
  FiMousePointer, FiClock, FiAlertCircle
} from 'react-icons/fi';
import { copyToClipboard, truncate, timeAgo, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import EditUrlModal from './EditUrlModal';
import styles from './UrlCard.module.css';

const UrlCard = ({ url, onDelete, onUpdate }) => {
  const [copied, setCopied] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(url.shortUrl);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this link? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await onDelete(url._id);
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const isExpired = url.expiryDate && new Date() > new Date(url.expiryDate);

  return (
    <>
      <div className={`${styles.card} ${isExpired ? styles.expired : ''}`}>
        <div className={styles.cardMain}>
          {/* Left: URL info */}
          <div className={styles.urlInfo}>
            <div className={styles.urls}>
              <a href={url.originalUrl} target="_blank" rel="noreferrer" className={styles.originalUrl}>
                {truncate(url.originalUrl, 55)}
                <FiExternalLink className={styles.externalIcon} />
              </a>
              <div className={styles.shortRow}>
                <span className={styles.shortUrl}>{url.shortUrl}</span>
                {url.customAlias && (
                  <span className="badge badge-success">custom</span>
                )}
                {isExpired && (
                  <span className="badge badge-danger"><FiAlertCircle /> expired</span>
                )}
              </div>
            </div>
          </div>

          {/* Middle: Stats */}
          <div className={styles.stats}>
            <div className={styles.stat}>
              <FiMousePointer className={styles.statIcon} />
              <span className={styles.statValue}>{url.clicks.toLocaleString()}</span>
              <span className={styles.statLabel}>clicks</span>
            </div>
            <div className={styles.stat}>
              <FiClock className={styles.statIcon} />
              <span className={styles.statValue}>{timeAgo(url.lastVisited)}</span>
              <span className={styles.statLabel}>last visit</span>
            </div>
            <div className={`${styles.stat} hide-mobile`}>
              <span className={styles.statValue}>{formatDate(url.createdAt)}</span>
              <span className={styles.statLabel}>created</span>
            </div>
          </div>

          {/* Right: Actions */}
          <div className={styles.actions}>
            <button className={`${styles.actionBtn} ${styles.copyBtn}`} onClick={handleCopy} title="Copy">
              {copied ? <FiCheck className={styles.success} /> : <FiCopy />}
            </button>
            <Link to={`/analytics/${url._id}`} className={`${styles.actionBtn} ${styles.analyticsBtn}`} title="Analytics">
              <FiBarChart2 />
            </Link>
            <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => setShowEdit(true)} title="Edit">
              <FiEdit2 />
            </button>
            <button
              className={`${styles.actionBtn} ${styles.deleteBtn}`}
              onClick={handleDelete}
              disabled={deleting}
              title="Delete"
            >
              <FiTrash2 />
            </button>
          </div>
        </div>
      </div>

      {showEdit && (
        <EditUrlModal
          url={url}
          onClose={() => setShowEdit(false)}
          onUpdate={async (data) => {
            await onUpdate(url._id, data);
            setShowEdit(false);
          }}
        />
      )}
    </>
  );
};

export default UrlCard;
