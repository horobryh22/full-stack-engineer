import { ChevronLeftIcon } from '@/components/icons/chevron-left-icon.tsx';
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon.tsx';
import { PageButton } from './page-button.tsx';
import styles from './page-switcher.module.css';

type PageSwitcherProps = {
  page: number;
  totalPages: number;
  disabled: boolean;
  onChange: (page: number) => void;
};

export function PageSwitcher({ page, totalPages, disabled, onChange }: PageSwitcherProps) {
  return (
    <nav aria-label="Страницы" className={styles.nav}>
      <div className={styles.capsule}>
        <PageButton icon={<ChevronLeftIcon />} disabled={disabled || page <= 1} onClick={() => onChange(page - 1)}>
          Новее
        </PageButton>
        <span className={styles.position}>
          Страница {page} из {totalPages}
        </span>
        <PageButton
          icon={<ChevronRightIcon />}
          iconPlacement="end"
          disabled={disabled || page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Старее
        </PageButton>
      </div>
    </nav>
  );
}
