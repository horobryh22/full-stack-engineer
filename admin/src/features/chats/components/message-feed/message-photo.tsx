import { useState } from 'react';
import { Image } from 'antd';
import { PhotoIcon } from '@/components/icons/photo-icon.tsx';
import styles from './message-photo.module.css';
import { PhotoError } from './photo-error.tsx';

export function MessagePhoto({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <PhotoError url={url} />;

  return (
    <Image
      src={url}
      alt="Фото от бота"
      aria-label="Открыть фото"
      placeholder={
        <div className={styles.placeholder}>
          <PhotoIcon width={32} height={32} />
        </div>
      }
      preview={{ cover: false, actionsRender: () => null }}
      onError={() => setFailed(true)}
      classNames={{ root: styles.photo, popup: { body: styles.opened } }}
      styles={{
        image: { display: 'block', width: 'auto', maxWidth: '100%', height: '100%', objectFit: 'cover' },
        popup: { close: { top: 24, insetInlineEnd: 24, background: 'rgba(255, 255, 255, 0.16)' } },
      }}
    />
  );
}
