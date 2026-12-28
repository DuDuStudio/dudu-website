const MARKS = {
  company: '/brand/company-mark.png',
  duduclaw: '/brand/duduclaw-mark.png',
  vettalon: '/brand/vettalon-mark.png',
};

// Use delivered transparent PNG artwork with discrete CSS size classes (zero inline style).
const BrandMark = ({ name, size = 32, className = '', loading = 'lazy' }) => (
  <span className={`brand-mark brand-mark--${size} ${className}`.trim()}>
    <img src={MARKS[name]} alt="" width={size} height={size} loading={loading} />
  </span>
);

export default BrandMark;
