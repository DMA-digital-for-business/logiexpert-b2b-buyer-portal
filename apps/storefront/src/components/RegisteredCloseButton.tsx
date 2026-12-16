import { useContext } from 'react';
import { useNavigate } from 'react-router';
import { Box } from '@mui/material';

import { type SetOpenPage } from '@/pages/SetOpenPage';
import { GlobalContext } from '@/shared/global';
import { clearPortalRoute } from '@/utils/clearPortalRoute';

import { CloseButton } from './styled';

interface CloseButtonProps {
  setOpenPage: SetOpenPage;
}

export default function RegisteredCloseButton(props: CloseButtonProps) {
  const { setOpenPage } = props;

  const {
    state: { isCloseGotoBCHome },
  } = useContext(GlobalContext);
  const navigate = useNavigate();

  const handleCloseForm = () => {
    const isInLoginPage = window.location.hash.startsWith('#/login');
    if (isCloseGotoBCHome || isInLoginPage) {
      window.location.href = '/';
    } else {
      navigate('/');
      setOpenPage({
        isOpen: false,
        openUrl: '',
      });
    }

    clearPortalRoute();
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row-reverse',
        pr: 2,
      }}
    >
      <CloseButton onClick={handleCloseForm} />
    </Box>
  );
}
