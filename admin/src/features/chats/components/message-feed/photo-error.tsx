import { PhotoIcon } from '@/components/icons/photo-icon.tsx';
import styles from './photo-error.module.css';

export function PhotoError({ url }: { url: string }) {
  return (
    <div className={styles.error}>
      <PhotoIcon width={32} height={32} />
      <span className={styles.text}>Фото не загрузилось</span>
      <a href={url} target="_blank" rel="noreferrer" className={styles.link}>
        Открыть по ссылке
      </a>
    </div>
  );
}
