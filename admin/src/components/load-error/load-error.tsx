import { ErrorIcon } from '@/components/icons/error-icon.tsx';
import styles from './load-error.module.css';

export function LoadError({ size = 'large' }: { size?: 'small' | 'large' }) {
  const iconSize = size === 'large' ? 32 : 22;
  return (
    <div role="alert" className={`${styles.error} ${styles[size]}`}>
      <span className={styles.icon}>
        <ErrorIcon width={iconSize} height={iconSize} />
      </span>
      Не удалось загрузить данные, попробуйте позже
    </div>
  );
}
