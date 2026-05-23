// components/dashboard/CreateUrlModal.jsx - Modal for creating short URLs
import { useState } from 'react';
import { FiX, FiLink, FiTag, FiCalendar, FiLoader } from 'react-icons/fi';
import toast from 'react-hot-toast';
import styles from './CreateUrlModal.module.css';

const CreateUrlModal = ({ onClose, onCreate }) => {
  const [form, setForm] = useState({ originalUrl: '', customAlias: '', expiryDate: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.originalUrl.trim()) {
      errs.originalUrl = 'URL is required';
    } else {
      try { new URL(form.originalUrl); } catch { errs.originalUrl = 'Enter a valid URL (include https://)'; }
    }
    if (form.customAlias && !/^[a-zA-Z0-9]{3,20}$/.test(form.customAlias)) {
      errs.customAlias = 'Alias: 3-20 alphanumeric characters only';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const payload = {
        originalUrl: form.originalUrl.trim(),
        ...(form.customAlias && { customAlias: form.customAlias.trim() }),
        ...(form.expiryDate && { expiryDate: form.expiryDate }),
      };
      await onCreate(payload);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create link');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2><FiLink /> Create Short Link</h2>
          <button className={styles.closeBtn} onClick={onClose}><FiX /></button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className="form-group">
            <label className="form-label">Destination URL *</label>
            <div className={styles.inputWrap}>
              <FiLink className={styles.inputIcon} />
              <input
                type="text"
                name="originalUrl"
                value={form.originalUrl}
                onChange={handleChange}
                placeholder="https://your-long-url.com/page?ref=source"
                className={`form-input ${styles.withIcon} ${errors.originalUrl ? styles.inputError : ''}`}
                autoFocus
              />
            </div>
            {errors.originalUrl && <span className="form-error">{errors.originalUrl}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Custom Alias <span className={styles.optional}>(optional)</span></label>
            <div className={styles.inputWrap}>
              <FiTag className={styles.inputIcon} />
              <input
                type="text"
                name="customAlias"
                value={form.customAlias}
                onChange={handleChange}
                placeholder="my-link (3-20 chars)"
                className={`form-input ${styles.withIcon} ${errors.customAlias ? styles.inputError : ''}`}
              />
            </div>
            {errors.customAlias && <span className="form-error">{errors.customAlias}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Expiry Date <span className={styles.optional}>(optional)</span></label>
            <div className={styles.inputWrap}>
              <FiCalendar className={styles.inputIcon} />
              <input
                type="date"
                name="expiryDate"
                value={form.expiryDate}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className={`form-input ${styles.withIcon}`}
              />
            </div>
          </div>

          <div className={styles.modalActions}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><FiLoader className={styles.spin} /> Creating...</> : 'Create Link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUrlModal;
