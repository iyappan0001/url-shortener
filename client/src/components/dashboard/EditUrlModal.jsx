// components/dashboard/EditUrlModal.jsx - Modal to edit an existing URL
import { useState } from 'react';
import { FiX, FiLink, FiCalendar, FiLoader } from 'react-icons/fi';
import toast from 'react-hot-toast';
import styles from './CreateUrlModal.module.css'; // reuse same styles

const EditUrlModal = ({ url, onClose, onUpdate }) => {
  const [form, setForm] = useState({
    originalUrl: url.originalUrl || '',
    expiryDate: url.expiryDate ? new Date(url.expiryDate).toISOString().split('T')[0] : '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.originalUrl.trim()) {
      errs.originalUrl = 'URL is required';
    } else {
      try { new URL(form.originalUrl); } catch { errs.originalUrl = 'Enter a valid URL (include https://)'; }
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await onUpdate({
        originalUrl: form.originalUrl.trim(),
        expiryDate: form.expiryDate || null,
      });
      toast.success('Link updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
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
          <h2><FiLink /> Edit Link</h2>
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
                placeholder="https://your-long-url.com"
                className={`form-input ${styles.withIcon} ${errors.originalUrl ? styles.inputError : ''}`}
                autoFocus
              />
            </div>
            {errors.originalUrl && <span className="form-error">{errors.originalUrl}</span>}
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
            <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              Clear this field to remove the expiry date.
            </small>
          </div>

          <div className={styles.modalActions}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><FiLoader className={styles.spin} /> Saving...</> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUrlModal;
