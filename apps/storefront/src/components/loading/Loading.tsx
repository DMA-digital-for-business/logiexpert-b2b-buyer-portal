import { useId } from 'react';
import { Box, Skeleton, Stack } from '@mui/material';

import { useB3Lang } from '@/lib/lang';

interface LoadingProps {
  backColor?: string;
  embedded?: boolean;
}

function Loading({ backColor, embedded = false }: LoadingProps) {
  const b3Lang = useB3Lang();
  const labelId = useId();

  return (
    <Box
      role="progressbar"
      aria-labelledby={labelId}
      sx={{
        position: embedded ? 'absolute' : 'fixed',
        inset: 0,
        overflow: 'hidden',
        backgroundColor: backColor || 'background.default',
        zIndex: embedded ? 100 : 99999999995,
        '@media (prefers-reduced-motion: reduce)': {
          '& .MuiSkeleton-root': { animation: 'none' },
        },
      }}
    >
      <span id={labelId} hidden>
        {b3Lang('global.tips.loading')}
      </span>
      <Box
        aria-hidden="true"
        sx={{
          boxSizing: 'border-box',
          maxWidth: 1775,
          mx: 'auto',
          display: 'flex',
          gap: '50px',
          p: embedded ? 0 : '32px 63px',
          '@media (max-width: 768px)': { p: embedded ? 0 : '20px 16px' },
        }}
      >
        {!embedded && (
          <Stack
            spacing={3}
            sx={{ flex: '0 0 200px', '@media (max-width: 768px)': { display: 'none' } }}
          >
            <Skeleton variant="rounded" width={144} height={44} />
            {['72%', '90%', '66%', '80%', '64%', '74%'].map((width) => (
              <Skeleton key={width} variant="rounded" width={width} height={18} />
            ))}
          </Stack>
        )}
        <Stack spacing={3} sx={{ flex: 1, minWidth: 0 }}>
          {!embedded && <Skeleton variant="rounded" width="42%" height={36} />}
          <Stack direction="row" justifyContent="space-between">
            <Skeleton variant="rounded" width="48%" height={40} />
            <Skeleton variant="rounded" width="24%" height={40} />
          </Stack>
          {['52%', '72%', '60%', '68%', '56%', '64%'].map((width) => (
            <Stack key={width} direction="row" alignItems="center" spacing={2}>
              <Skeleton variant="rounded" width={44} height={44} />
              <Stack spacing={1} sx={{ flex: 1 }}>
                <Skeleton variant="rounded" width={width} height={16} />
                <Skeleton variant="rounded" width="36%" height={12} />
              </Stack>
              <Skeleton variant="rounded" width="16%" height={22} />
            </Stack>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}

export default Loading;
