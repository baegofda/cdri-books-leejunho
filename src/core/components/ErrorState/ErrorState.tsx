import { Button } from '@/core/components/Button';
import type { ErrorStateProps } from '@/core/components/ErrorState/types';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';

const ErrorState = ({
  message,
  messageRole,
  messageRef,
  retryButtonRef,
  onRetryClick,
}: ErrorStateProps) => {
  return (
    <div className='flex flex-col items-center gap-6'>
      <p
        className='text-caption text-text-secondary outline-none'
        ref={messageRef}
        role={messageRole}
        tabIndex={-1}
      >
        {message}
      </p>
      <Button
        label='다시 시도'
        ref={retryButtonRef}
        size={BUTTON_SIZES.H_48}
        variant={BUTTON_VARIANTS.PRIMARY}
        onClick={onRetryClick}
      />
    </div>
  );
};

export default ErrorState;
