import { useId } from 'react';
import { Box, Skeleton, Stack } from '@mui/material';

import { useB3Lang } from '@/lib/lang';

interface LoadingProps {
  backColor?: string;
  embedded?: boolean;
}

const mobile = '@media (max-width: 768px)';
const panel = {
  borderRadius: '8px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  overflow: 'hidden',
  minWidth: 0,
};

function Rows({ products = false }: { products?: boolean }) {
  return (
    <Box sx={panel}>
      {['52%', '72%', '60%', '68%', '56%', '64%'].slice(0, products ? 3 : 6).map((width) => (
        <Stack
          key={width}
          direction="row"
          alignItems="center"
          spacing={2}
          sx={{
            p: '16px 20px',
            '& + &': { borderTop: '1px solid', borderColor: 'divider' },
            [mobile]: { p: '14px' },
          }}
        >
          {products && <Skeleton variant="rounded" width={56} height={56} />}
          <Stack spacing={1} sx={{ flex: 1 }}>
            <Skeleton width={width} height={14} />
            <Skeleton width="36%" height={11} />
          </Stack>
          {!products && <Skeleton width="16%" height={14} />}
          <Skeleton variant="rounded" width="18%" height={26} />
        </Stack>
      ))}
    </Box>
  );
}

function QuoteSkeleton() {
  return (
    <>
      <Skeleton width="24%" height={14} sx={{ my: '8px' }} />
      <Skeleton width="52%" height={32} sx={{ mt: '6px', mb: '30px' }} />
      <Box
        sx={{
          ...panel,
          p: '20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '24px',
          [mobile]: { gridTemplateColumns: '1fr' },
        }}
      >
        {['68%', '82%', '74%'].map((width) => (
          <Stack key={width} spacing={1.5}>
            <Skeleton width="48%" height={18} />
            <Skeleton width={width} height={12} />
            <Skeleton width="60%" height={12} />
          </Stack>
        ))}
      </Box>
      <Box
        sx={{
          mt: '20px',
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '20px',
          [mobile]: { gridTemplateColumns: '1fr' },
        }}
      >
        <Rows products />
        <Stack spacing={2} sx={{ ...panel, p: '20px', alignSelf: 'start' }}>
          <Skeleton width="56%" height={18} />
          <Skeleton width="100%" height={14} />
          <Skeleton width="76%" height={14} />
          <Skeleton variant="rounded" height={40} />
        </Stack>
      </Box>
    </>
  );
}

function Loading({ backColor, embedded = false }: LoadingProps) {
  const b3Lang = useB3Lang();
  const quote = /^#\/quoteDraft(?:[/?]|$)/i.test(window.location.hash);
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
        '& .MuiSkeleton-rounded': { borderRadius: '8px' },
        '& .MuiSkeleton-text': { borderRadius: '999px', transform: 'none' },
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
          [mobile]: { p: embedded ? 0 : '20px 16px' },
        }}
      >
        {!embedded && (
          <Stack spacing={3} sx={{ flex: '0 0 200px', [mobile]: { display: 'none' } }}>
            <Skeleton variant="rounded" width={144} height={44} />
            {['72%', '90%', '66%', '80%', '64%', '74%'].map((width) => (
              <Skeleton key={width} width={width} height={16} />
            ))}
          </Stack>
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {!embedded && (
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ height: 70, mb: '24px' }}
            >
              <Skeleton width="32%" height={18} />
              <Skeleton variant="rounded" width="24%" height={36} />
            </Stack>
          )}
          {quote ? (
            <QuoteSkeleton />
          ) : (
            <Stack spacing={3}>
              {!embedded && <Skeleton width="42%" height={32} />}
              <Stack direction="row" justifyContent="space-between">
                <Skeleton variant="rounded" width="48%" height={40} />
                <Skeleton variant="rounded" width="24%" height={40} />
              </Stack>
              <Rows />
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default Loading;
