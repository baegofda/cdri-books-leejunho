import Button from '@/components/common/Button/Button';
import type { ErrorStateProps } from '@/components/common/ErrorState/ErrorState.types';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/constants/button';

const ErrorState = ({
  message,
  messageRole,
  messageRef,
  onRetryClick,
}: ErrorStateProps) => {
  return (
    <div className='flex flex-col items-center gap-6'>
      <p
        className='rounded-sm text-caption text-text-secondary focus-outline-wide'
        ref={messageRef}
        role={messageRole}
        tabIndex={-1}
      >
        {message}
      </p>
      <Button
        label='다시 시도'
        size={BUTTON_SIZES.H_48}
        variant={BUTTON_VARIANTS.PRIMARY}
        onClick={onRetryClick}
      />
    </div>
  );
};

export default ErrorState;
