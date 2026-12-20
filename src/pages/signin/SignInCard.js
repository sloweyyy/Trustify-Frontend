import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MuiCard from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ForgotPasswordModal from './ForgotPasswordModal';
import { GoogleIcon } from './CustomIcons';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { userLogin } from '../../stores/actions/authAction';
import { signInWithGoogle } from '../../services/auth.service';
import IconButton from '@mui/material/IconButton';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import InputAdornment from '@mui/material/InputAdornment';

const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0,
  padding: theme.spacing(3), gap: theme.spacing(2), boxShadow: 'none',
  backgroundColor: theme.palette.background.paper,
}));

export default function SignInCard() {
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState('');
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);
  const [slow, setSlow] = React.useState(false);
  React.useEffect(() => {
    if (!loading) return undefined;
    const timer = window.setTimeout(() => setSlow(true), 3500);
    return () => window.clearTimeout(timer);
  }, [loading]);

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    if (loading || !validateInputs()) return;
    setLoading(true);

    dispatch(userLogin({ email, password }))
      .unwrap()
      .then((response) => {
        if (response) {
          toast.success('Đăng nhập thành công', { role: 'status' });
          navigate('/');
        }
      })
      .catch((status) => {
        setLoading(false);
        setSlow(false);
        if (status === 401) {
          toast.error('Sai tài khoản hoặc mật khẩu');
        } else {
          toast.error('Đã xảy ra lỗi. Vui lòng thử lại.');
        }
      });
  };

  const handleClose = () => {
    setOpen(false);
  };

  const validateInputs = () => {
    let isValid = true;

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setEmailError(true);
      setEmailErrorMessage('Vui lòng điền đúng địa chỉ email.');
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage('');
    }

    if (!password || password.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage('Mật khẩu phải chứa ít nhất 6 ký tự.');
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage('');
    }

    return isValid;
  };

  return (
    <Card variant="outlined">
      <Box sx={{ display: { xs: 'flex', md: 'none' } }}></Box>
      <Typography
        component="h1"
        variant="h4"
        sx={{
          width: '100%',
          fontSize: 'clamp(2rem, 10vw, 2.15rem)',
          justifyContent: 'center',
          display: 'flex',
        }}
      >
        Đăng nhập
      </Typography>
      <Box
        component="form"
        aria-label="Biểu mẫu đăng nhập"
        onSubmit={handleSignIn}
        noValidate
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          gap: 2,
        }}
      >
        <FormControl>
          <FormLabel htmlFor="email">Email</FormLabel>
          <TextField
            error={emailError}
            helperText={emailErrorMessage}
            id="email"
            type="email"
            name="email"
            placeholder="tenban@example.com"
            autoComplete="email"
            required
            fullWidth
            variant="outlined"
            color={emailError ? 'error' : 'primary'}
            onChange={(e) => setEmail(e.target.value)}
          />
        </FormControl>
        <FormControl>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <FormLabel htmlFor="password">Mật khẩu</FormLabel>
          </Box>
          <TextField
            error={passwordError}
            helperText={passwordErrorMessage}
            name="password"
            placeholder="••••••"
            type={showPassword ? 'text' : 'password'}
            id="password"
            autoComplete="current-password"
            required
            fullWidth
            variant="outlined"
            color={passwordError ? 'error' : 'primary'}
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </FormControl>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <Link href="/forgot-password" variant="body2" sx={{ cursor: 'pointer' }}>
            Quên mật khẩu?
          </Link>
        </Box>
        <ForgotPasswordModal open={open} handleClose={handleClose} />
        <Button type="submit" fullWidth variant="contained" disabled={loading}>
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </Button>

        <Typography sx={{ textAlign: 'center' }}>
          Chưa có tài khoản?{' '}
          <span>
            <Link href="/signup/" variant="body2" sx={{ alignSelf: 'center' }}>
              Đăng ký
            </Link>
          </span>
        </Typography>
      </Box>
      {slow && <Typography role="status" variant="body2">Máy chủ có thể mất khoảng một phút để khởi động. Bạn có thể mở bản dùng thử trong thẻ mới khi chờ.</Typography>}
      <Divider>hoặc</Divider>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Button type="submit" fullWidth variant="outlined" onClick={() => signInWithGoogle()} startIcon={<GoogleIcon />}>
          Đăng nhập với Google
        </Button>
        <Button fullWidth href="/?offline" target={loading ? '_blank' : undefined} rel="noopener">Dùng thử không cần đăng nhập</Button>
      </Box>
    </Card>
  );
}
