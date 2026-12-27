import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';

import { Button } from '@/components/ui/button';
import useTitle from '@/hooks/useTitle';

export default function SignIn() {
    useTitle('Sign In');

    const handleGoogleSignInAdmin = () => {
        window.location.href = `${import.meta.env.VITE_API_URL}/user/auth/google?site=admin`;
    };

    const handleGoogleSignInEditor = () => {
        window.location.href = `${import.meta.env.VITE_API_URL}/user/auth/google?site=editor`;
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                px: 3,
            }}
        >
            <Box sx={{ width: '100%', maxWidth: 400 }}>
                <Box sx={{ textAlign: 'center' }}>
                    <img
                        alt="Your Company"
                        src="https://pub-d65f9d792dba44cfb4b36fdd1925ed72.r2.dev/TheEvidence_logo.png"
                        draggable="false"
                        style={{
                            height: 200,
                            width: 'auto',
                            margin: '0 auto',
                            display: 'block',
                        }}
                    />

                    <Typography
                        variant="h5"
                        sx={{
                            mt: 3,
                            fontWeight: 700,
                            letterSpacing: '-0.02em',
                        }}
                    >
                        Sign in to the panel
                    </Typography>

                    <Typography
                        variant="body2"
                        sx={{ mt: 1, color: 'text.secondary' }}
                    >
                        Choose your role to continue
                    </Typography>
                </Box>

                <Stack spacing={2} sx={{ mt: 5 }}>
                    <Button
                        size="lg"
                        fullWidth
                        startIcon={<AdminPanelSettingsOutlinedIcon />}
                        onClick={handleGoogleSignInAdmin}
                        type="button"
                    >
                        Sign in as Admin
                    </Button>

                    <Button
                        size="lg"
                        fullWidth
                        variant="outline"
                        startIcon={<EditNoteOutlinedIcon />}
                        onClick={handleGoogleSignInEditor}
                        type="button"
                    >
                        Sign in as Editor
                    </Button>
                </Stack>

                <Typography
                    variant="body2"
                    sx={{ mt: 5, textAlign: 'center', color: 'text.secondary' }}
                >
                    This portal is restricted to authorized staff.
                </Typography>
            </Box>
        </Box>
    );
}
