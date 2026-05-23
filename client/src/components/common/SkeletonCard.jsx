// components/common/SkeletonCard.jsx - Skeleton loading placeholder for URL cards
import styles from './SkeletonCard.module.css';

const SkeletonCard = () => (
  <div className={styles.card}>
    <div className={styles.left}>
      <div className={`skeleton ${styles.line1}`} />
      <div className={`skeleton ${styles.line2}`} />
    </div>
    <div className={styles.middle}>
      <div className={`skeleton ${styles.stat}`} />
      <div className={`skeleton ${styles.stat}`} />
    </div>
    <div className={styles.right}>
      <div className={`skeleton ${styles.btn}`} />
      <div className={`skeleton ${styles.btn}`} />
      <div className={`skeleton ${styles.btn}`} />
    </div>
  </div>
);

export default SkeletonCard;
