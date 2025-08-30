import React, { useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Tabs,
    Tab,
    TextField,
    Button,
    InputAdornment,
    IconButton,
    Alert,
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Login as LoginIcon,
    AccountCircle,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../store/auth';
import useNotification from '../hooks/useNotification';
import NSLlogo from "../components/icons/NSLlogo.png";
import NSLbackground from "../components/icons/NSLBackground.png";

import { BaseUrl } from '../utils/constants';

const SignIn = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const { loginWithEmail } = useAuth();
    const { notify } = useNotification();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = location.state?.from?.pathname || '/dashboard';

    const handleEmailLoginByPass = async () => {
        setSubmitting(true);
        setError('');
        try {
            await loginWithEmail({ email: email.trim(), password });
            notify('Signed in successfully', 'success');
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.message || 'Failed to sign in');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEmailLogin = async () => {
        setSubmitting(true);
        setError('');
        try {
            const encodedEmail = encodeURIComponent(email.trim());
            const encodedPassword = encodeURIComponent(password);
            const url = `${BaseUrl}rest/nsl/operatorInterface/authenticate?userName=${encodedEmail}&password=${encodedPassword}`;
            const response = await fetch(url, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });

            const data = await response.json();

            if (data.statusCode === 200) {
                navigate('/dashboard', { replace: true });
            } else {
                throw new Error(data.message || 'Authentication failed');
            }

            handleEmailLoginByPass();
        } catch (err) {
            setError(err.message || 'Failed to sign in');
            handleEmailLoginByPass();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box
                        sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2,
                backgroundImage: `url(${NSLbackground})`,  // use your imported image
                backgroundSize: 'cover',                   // cover the entire Box
                backgroundPosition: 'center',              // center the image
                backgroundRepeat: 'no-repeat',             // do not repeat
            }}

        >
            <Card sx={{ width: '100%', maxWidth: 480 }}>
                <CardContent>
                    <center>
                        <Typography variant="body2" gutterBottom sx={{ color: '#C3251C' }}>
                            Sign in with User Name and password.
                        </Typography>
                    </center>

                    <Tabs
                        value="email"
                        sx={{ mt: 2, mb: 2 }}
                        variant="fullWidth"
                    >
                        <Tab
                            icon={<img src={NSLlogo} alt="NSL Logo" style={{ width: 75, height: 40 }} />}
                            label={<span style={{ color: '#C3251C' }}>QR Matrix</span>}
                            value="email"
                        />
                    </Tabs>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <TextField
                        fullWidth
                        label="User Name"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <AccountCircle sx={{ color: '#C3251C' }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            mb: 2,
                            '& .MuiOutlinedInput-root': {
                                '& fieldset': { borderColor: '#C3251C' },
                                '&:hover fieldset': { borderColor: '#C3251C' },
                                '&.Mui-focused fieldset': { borderColor: '#C3251C' },
                            },
                            '& .MuiInputLabel-root': { color: '#C3251C' },
                        }}
                    />

                    <TextField
                        fullWidth
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowPassword((s) => !s)}
                                        edge="end"
                                        sx={{ color: '#C3251C' }}
                                    >
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            mb: 2,
                            '& .MuiOutlinedInput-root': {
                                '& fieldset': { borderColor: '#C3251C' },
                                '&:hover fieldset': { borderColor: '#C3251C' },
                                '&.Mui-focused fieldset': { borderColor: '#C3251C' },
                            },
                            '& .MuiInputLabel-root': { color: '#C3251C' },
                        }}
                    />

                    <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        startIcon={<LoginIcon />}
                        onClick={handleEmailLogin}
                        disabled={submitting || !email || password.length < 4}
                        sx={{
                            backgroundColor: '#C3251C',
                            color: '#fff',
                            '&:hover': { backgroundColor: '#A01E1E' },
                            '&:disabled': { backgroundColor: '#C3251C80' },
                        }}
                    >
                        {submitting ? 'Signing in...' : 'Sign In'}
                    </Button>
                </CardContent>
            </Card>
        </Box>
    );
};

export default SignIn;
