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
    Email as EmailIcon,
    PhoneAndroid as PhoneIcon,
    Visibility,
    VisibilityOff,
    Login as LoginIcon,
    SendToMobile as SendToMobileIcon,
    Verified as VerifiedIcon,
    EmojiPeople,
    AccountCircle,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../store/auth';
import useNotification from '../hooks/useNotification';
import { useEffect } from 'react';
import NSLlogo from "../components/icons/NSLlogo.png";
// src/components/SignIn.js
import { BaseUrl } from '../utils/constants';

const SignIn = () => {
    const [tab, setTab] = useState('email'); // 'email' | 'mobile'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mobile, setMobile] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const { loginWithEmail, requestOtp, verifyOtp } = useAuth();
    const { notify } = useNotification();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = location.state?.from?.pathname || '/dashboard';

    const { isAuthenticated } = useAuth();
    // useEffect(() => {
    //     if (isAuthenticated) navigate('/dashboard', { replace: true });
    // }, [isAuthenticated, navigate]);

    const handleTabChange = (e, v) => {
        setTab(v);
        setError('');
    };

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
        debugger;
        setSubmitting(true);
        setError('');

        try {
            const emailTrimmed = email.trim();
            const encodedEmail = encodeURIComponent(emailTrimmed);
            const encodedPassword = encodeURIComponent(password);

            const url = `${BaseUrl}rest/nsl/operatorInterface/authenticate?userName=${encodedEmail}&password=${encodedPassword}`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.statusCode === 200) {
                navigate('/dashboard', { replace: true }); // or whatever your dashboard route is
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

    const handleSendOtp = async () => {
        setSubmitting(true);
        setError('');
        try {
            await requestOtp(mobile.trim());
            setOtpSent(true);
            notify('OTP sent. Use 123456 for demo.', 'info');
        } catch (err) {
            setError(err.message || 'Failed to send OTP');
        } finally {
            setSubmitting(false);
        }
    };

    const handleVerifyOtp = async () => {
        setSubmitting(true);
        setError('');
        try {
            await verifyOtp({ mobile: mobile.trim(), otp: otp.trim() });
            notify('Signed in successfully', 'success');
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.message || 'Failed to verify OTP');
        } finally {
            setSubmitting(false);
        }
    };
    return (
        <Box
            sx={{
                minHeight: '100vh',
                bgcolor: '#ffffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2,
            }}
        >
            <Card sx={{ width: '100%', maxWidth: 480 }}>
                <CardContent>
                    {/* <Typography variant="h5" fontWeight="bold" gutterBottom>
                        Welcome to QR Code Printing System
                    </Typography> */}
                    <center>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                        Sign in with User Name and password.
                    </Typography>
                    </center>
                    <Tabs
                        value={tab}
                        onChange={handleTabChange}
                        sx={{ mt: 2, mb: 2 }}
                        variant="fullWidth"
                    >
                        {/* <Tab icon={<NSLlogo />} label="QR Matrix" value="email" /> */}
                        <Tab icon={<img src={NSLlogo} alt="NSL Logo" style={{ width: 75, height: 40 }} />}label="QR Matrix"value="email"/>
                    </Tabs>

                    {!!error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    {tab === 'email' ? (
                        <>
                            {/* <TextField
                                fullWidth
                                label="User Name"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <AccountCircle />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ mb: 2 }}
                            /> */}
                            <TextField
                                fullWidth
                                label="User Name"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                    <InputAdornment position="start">
                                        <AccountCircle />
                                    </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mb: 2,
                                    '& .MuiOutlinedInput-root': {
                                    '& fieldset': {
                                        borderColor: '#c02424ff', // default border color
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#c02424ff', // border on hover
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#c02424ff', // border when focused
                                    },
                                    },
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
                                            >
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                                  sx={{
                                            mb: 2,
                                            '& .MuiOutlinedInput-root': {
                                            '& fieldset': {
                                                borderColor: '#c02424ff', // default border color
                                            },
                                            '&:hover fieldset': {
                                                borderColor: '#c02424ff', // border on hover
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: '#c02424ff', // border when focused
                                            },
                                            },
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
                                        backgroundColor: '#c02424ff',
                                        '&:hover': {
                                            backgroundColor: '#a01e1eff',
                                        },
                                        '&:disabled': {
                                            backgroundColor: '#c0242480',
                                        },
                                    }}
                                
                            >
                                {submitting ? 'Signing in...' : 'Sign In'}
                                
                            </Button>
                        </>
                    ) : (
                        <>
                            <TextField
                                fullWidth
                                label="Mobile Number"
                                value={mobile}
                                onChange={(e) => {
                                    const v = e.target.value.replace(/\D/g, '').slice(0, 10);
                                    setMobile(v);
                                }}
                                inputProps={{ maxLength: 10 }}
                                helperText="Enter 10-digit mobile number"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PhoneIcon />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ mb: 2 }}
                            />

                            {!otpSent ? (
                                <Button
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    startIcon={<SendToMobileIcon />}
                                    onClick={handleSendOtp}
                                    disabled={submitting || mobile.length !== 10}
                                >
                                    {submitting ? 'Sending OTP...' : 'Send OTP'}
                                </Button>
                            ) : (
                                <>
                                    <TextField
                                        fullWidth
                                        label="Enter OTP"
                                        value={otp}
                                        onChange={(e) => {
                                            const v = e.target.value.replace(/\D/g, '').slice(0, 6);
                                            setOtp(v);
                                        }}
                                        inputProps={{ maxLength: 6 }}
                                        helperText="Use 123456 for demo"
                                        sx={{ mb: 2 }}
                                    />
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        size="large"
                                        startIcon={<VerifiedIcon />}
                                        onClick={handleVerifyOtp}
                                        disabled={submitting || otp.length !== 6}
                                    >
                                        {submitting ? 'Verifying...' : 'Verify & Sign In'}
                                    </Button>
                                </>
                            )}
                        </>
                    )}

                    
                </CardContent>
            </Card>
        </Box>
    );
//     return (
//     <Box
//         sx={{
//             minHeight: '100vh',
//             bgcolor: '#ffffffff',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             p: 2,
//         }}
//     >
//         <Card sx={{ 
//             width: '100%', 
//             maxWidth: 480,
//             border: '2px solid #c02424ff', // Add red border to card
//             borderRadius: '8px', // Optional: add rounded corners
//             boxShadow: '0 4px 12px rgba(192, 36, 36, 0.15)', // Optional: red-tinted shadow
//         }}>
//             <CardContent>
//                 <center>
//                 <Typography variant="body2" color="text.secondary" gutterBottom>
//                     Sign in with User Name and password.
//                 </Typography>
//                 </center>
//                 <Tabs
//                     value={tab}
//                     onChange={handleTabChange}
//                     sx={{ 
//                         mt: 2, 
//                         mb: 2,
//                         '& .MuiTab-root': {
//                             color: '#c02424ff', // Tab text color
//                         },
//                         '& .MuiTabs-indicator': {
//                             backgroundColor: '#c02424ff', // Tab indicator color
//                         },
//                     }}
//                     variant="fullWidth"
//                 >
//                     <Tab 
//                         icon={<img src={NSLlogo} alt="NSL Logo" style={{ width: 75, height: 40 }} />} 
//                         label="QR Matrix" 
//                         value="email"
//                     />
//                 </Tabs>

//                 {!!error && (
//                     <Alert severity="error" sx={{ mb: 2 }}>
//                         {error}
//                     </Alert>
//                 )}

//                 {tab === 'email' ? (
//                     <>
//                         <TextField
//                             fullWidth
//                             label="User Name"
//                             type="email"
//                             value={email}
//                             onChange={(e) => setEmail(e.target.value)}
//                             InputProps={{
//                                 startAdornment: (
//                                 <InputAdornment position="start">
//                                     <AccountCircle />
//                                 </InputAdornment>
//                                 ),
//                             }}
//                             sx={{
//                                 mb: 2,
//                                 '& .MuiOutlinedInput-root': {
//                                 '& fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 '&:hover fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 '&.Mui-focused fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 },
//                             }}
//                         />

//                         <TextField
//                             fullWidth
//                             label="Password"
//                             type={showPassword ? 'text' : 'password'}
//                             value={password}
//                             onChange={(e) => setPassword(e.target.value)}
//                             InputProps={{
//                                 endAdornment: (
//                                     <InputAdornment position="end">
//                                         <IconButton
//                                             onClick={() => setShowPassword((s) => !s)}
//                                             edge="end"
//                                         >
//                                             {showPassword ? <VisibilityOff /> : <Visibility />}
//                                         </IconButton>
//                                     </InputAdornment>
//                                 ),
//                             }}
//                             sx={{
//                                 mb: 2,
//                                 '& .MuiOutlinedInput-root': {
//                                 '& fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 '&:hover fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 '&.Mui-focused fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 },
//                             }}
//                         />
//                         <Button
//                             fullWidth
//                             variant="contained"
//                             size="large"
//                             startIcon={<LoginIcon />}
//                             onClick={handleEmailLogin}
//                             disabled={submitting || !email || password.length < 4}
//                             sx={{
//                                 backgroundColor: '#c02424ff',
//                                 '&:hover': {
//                                     backgroundColor: '#a01e1eff',
//                                 },
//                                 '&:disabled': {
//                                     backgroundColor: '#c0242480',
//                                 },
//                             }}
//                         >
//                             {submitting ? 'Signing in...' : 'Sign In'}
//                         </Button>
//                     </>
//                 ) : (
//                     <>
//                         <TextField
//                             fullWidth
//                             label="Mobile Number"
//                             value={mobile}
//                             onChange={(e) => {
//                                 const v = e.target.value.replace(/\D/g, '').slice(0, 10);
//                                 setMobile(v);
//                             }}
//                             inputProps={{ maxLength: 10 }}
//                             helperText="Enter 10-digit mobile number"
//                             InputProps={{
//                                 startAdornment: (
//                                     <InputAdornment position="start">
//                                         <PhoneIcon />
//                                     </InputAdornment>
//                                 ),
//                             }}
//                             sx={{
//                                 mb: 2,
//                                 '& .MuiOutlinedInput-root': {
//                                 '& fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 '&:hover fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 '&.Mui-focused fieldset': {
//                                     borderColor: '#c02424ff',
//                                 },
//                                 },
//                             }}
//                         />

//                         {!otpSent ? (
//                             <Button
//                                 fullWidth
//                                 variant="contained"
//                                 size="large"
//                                 startIcon={<SendToMobileIcon />}
//                                 onClick={handleSendOtp}
//                                 disabled={submitting || mobile.length !== 10}
//                                 sx={{
//                                     backgroundColor: '#c02424ff',
//                                     '&:hover': {
//                                         backgroundColor: '#a01e1eff',
//                                     },
//                                     '&:disabled': {
//                                         backgroundColor: '#c0242480',
//                                     },
//                                 }}
//                             >
//                                 {submitting ? 'Sending OTP...' : 'Send OTP'}
//                             </Button>
//                         ) : (
//                             <>
//                                 <TextField
//                                     fullWidth
//                                     label="Enter OTP"
//                                     value={otp}
//                                     onChange={(e) => {
//                                         const v = e.target.value.replace(/\D/g, '').slice(0, 6);
//                                         setOtp(v);
//                                     }}
//                                     inputProps={{ maxLength: 6 }}
//                                     helperText="Use 123456 for demo"
//                                     sx={{
//                                         mb: 2,
//                                         '& .MuiOutlinedInput-root': {
//                                         '& fieldset': {
//                                             borderColor: '#c02424ff',
//                                         },
//                                         '&:hover fieldset': {
//                                             borderColor: '#c02424ff',
//                                         },
//                                         '&.Mui-focused fieldset': {
//                                             borderColor: '#c02424ff',
//                                         },
//                                         },
//                                     }}
//                                 />
//                                 <Button
//                                     fullWidth
//                                     variant="contained"
//                                     size="large"
//                                     startIcon={<VerifiedIcon />}
//                                     onClick={handleVerifyOtp}
//                                     disabled={submitting || otp.length !== 6}
//                                     sx={{
//                                         backgroundColor: '#c02424ff',
//                                         '&:hover': {
//                                             backgroundColor: '#a01e1eff',
//                                         },
//                                         '&:disabled': {
//                                             backgroundColor: '#c0242480',
//                                         },
//                                     }}
//                                 >
//                                     {submitting ? 'Verifying...' : 'Verify & Sign In'}
//                                 </Button>
//                             </>
//                         )}
//                     </>
//                 )}
//             </CardContent>
//         </Card>
//     </Box>
// );

};

export default SignIn;
