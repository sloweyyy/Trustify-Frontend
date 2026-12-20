import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  Container,
  CssBaseline,
  TextField,
  ThemeProvider,
  Typography,
} from '@mui/material';
import {
  AddRounded,
  ArrowForwardRounded,
  ChevronRightRounded,
  DescriptionOutlined,
  ExitToAppRounded,
  FolderOpenRounded,
  HistoryRounded,
  AccountBalanceWalletOutlined,
  SearchRounded,
  VerifiedOutlined,
  TaskAltRounded,
} from '@mui/icons-material';
import createTrustifyTheme from '../config/theme/createTrustifyTheme';
import BrandLogo from '../components/BrandLogo';
import DocumentStatusChip from '../components/shared/DocumentStatusChip';
import { getDocumentStatus } from '../utils/documentStatus';
import {
  advance,
  date,
  inWallet,
  loadRecords,
  money,
  needsReview,
  needsUser,
  roles,
  samples,
  services,
  stages,
  storageKey,
  submit,
} from './records';
import RecordDialog, { Modal, NewRecord } from './RecordDialog';
import './demo.css';

const theme = createTrustifyTheme();
const headings = { user: 'Hồ sơ của bạn', notary: 'Tiếp nhận hồ sơ', admin: 'Tổng quan văn phòng' };
const totals = (items) => items.filter(inWallet).reduce((amount, item) => amount + services[item.service].fee, 0);

function Spotlight({ records, role, open, create, showWallet }) {
  const admin = role === 'admin';
  const review = role === 'notary';
  const waiting = records.filter(review ? needsReview : needsUser);
  const current = waiting[0];
  const label = { digitalSignature: 'Ký thử', completed: 'Thanh toán thử', pending: 'Tiếp nhận', processing: 'Xem xét' };
  const title = admin ? money(totals(records)) : current ? services[current.service].title : 'Đã xử lý hết hồ sơ';
  return (
    <section className="spotlight" aria-label="Việc cần làm">
      <div className="spot-text">
        <div className="kicker">
          {admin
            ? 'Tổng phí đã thu thử'
            : current
              ? current.id + '   /   ' + getDocumentStatus(current.status).label
              : 'Không còn việc cần làm'}
        </div>
        <Typography component="h2" variant="h3" my={1}>
          {title}
        </Typography>
        <Typography variant="body2">
          {admin
            ? records.filter(inWallet).length + ' tài liệu đã cấp trong ' + records.length + ' hồ sơ mẫu.'
            : current
              ? review
                ? 'Đối chiếu giấy tờ của Nguyễn Minh Anh.'
                : current.status === 'completed'
                  ? 'Thanh toán thử để nhận tài liệu trong ví.'
                  : 'Xem lại nội dung và ký bằng chữ ký mẫu.'
              : review
                ? 'Bạn có thể xem lại tất cả hồ sơ bên dưới.'
                : 'Tài liệu đã nhận được lưu trong ví của bạn.'}
        </Typography>
        {!admin && (
          <Button
            variant="contained"
            endIcon={<ArrowForwardRounded />}
            onClick={current ? () => open(current.id) : review ? create : showWallet}
          >
            {current ? label[current.status] : review ? 'Tạo hồ sơ mẫu' : 'Mở ví tài liệu'}
          </Button>
        )}
      </div>
      <div className="paper-art" aria-hidden="true">
        <div className="sheet">
          <img src="/brand/logo-color.svg" alt="" />
          <i />
          <i />
          <i />
          <i />
          <VerifiedOutlined />
        </div>
      </div>
    </section>
  );
}

function Summary({ records, role, showWallet, filterBy }) {
  if (role === 'user')
    return (
      <Card className="summary">
        <div className="wallet-icon">
          <AccountBalanceWalletOutlined />
        </div>
        <Typography variant="h5" component="h2" mt={2}>
          Ví tài liệu
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={1}>
          Bạn có <strong>{records.filter(inWallet).length} tài liệu</strong> đã nhận. Mở ví để tải bản mẫu và kiểm tra nội
          dung tệp.
        </Typography>
        <Button onClick={showWallet} endIcon={<ChevronRightRounded />} sx={{ mt: 1, ml: -2 }}>
          Mở ví tài liệu
        </Button>
      </Card>
    );
  return (
    <Card className="summary">
      <Typography variant="h6" component="h2" mb={1}>
        Tiến độ hồ sơ
      </Typography>
      {[...stages, 'rejected'].map((status) => {
        const count = records.filter((item) => item.status === status).length;
        return (
          <ButtonBase className="stat" key={status} onClick={() => filterBy(status)}>
            <span>{getDocumentStatus(status).label}</span>
            <b>{count}</b>
            <i style={{ width: (100 * count) / records.length + '%' }} />
          </ButtonBase>
        );
      })}
    </Card>
  );
}

function Records({ records, role, open, filter, filterBy }) {
  const [query, setQuery] = useState('');
  const wallet = filter === 'wallet';
  const visible = records.filter((item) => {
    const match = (item.id + ' ' + services[item.service].title).toLowerCase().includes(query.trim().toLowerCase());
    if (!match) return false;
    if (wallet) return inWallet(item);
    if (filter === 'todo') return role === 'user' ? needsUser(item) : needsReview(item);
    return filter === 'all' || item.status === filter;
  });
  return (
    <Card className="records">
      <div className="list-header">
        <Typography component="h2" variant="h6">
          {wallet ? 'Tài liệu đã nhận' : 'Danh sách hồ sơ'}
        </Typography>
        <TextField
          size="small"
          placeholder="Tìm tên hoặc mã hồ sơ"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          inputProps={{ 'aria-label': 'Tìm tên hoặc mã hồ sơ' }}
          InputProps={{ startAdornment: <SearchRounded sx={{ color: 'text.secondary' }} /> }}
        />
      </div>
      {!wallet && (
        <div className="filters">
          <Button size="small" aria-pressed={filter === 'all'} onClick={() => filterBy('all')}>
            Tất cả ({records.length})
          </Button>
          {role !== 'admin' && (
            <Button size="small" aria-pressed={filter === 'todo'} onClick={() => filterBy('todo')}>
              Cần xử lý ({records.filter(role === 'user' ? needsUser : needsReview).length})
            </Button>
          )}
          {filter !== 'all' && filter !== 'todo' && (
            <Button size="small" aria-pressed="true" onClick={() => filterBy('all')}>
              {getDocumentStatus(filter).label} ×
            </Button>
          )}
        </div>
      )}
      {visible.map((item) => (
        <ButtonBase key={item.id} component="div" className="record" onClick={() => open(item.id)}>
          <span className="file-icon">{wallet ? <VerifiedOutlined /> : <DescriptionOutlined />}</span>
          <span className="file-name">
            <strong>{services[item.service].title}</strong>
            <small>
              {item.id} · {date(item.created)}
              {role !== 'user' && ' · Nguyễn Minh Anh'}
            </small>
          </span>
          <span className="state">
            {wallet ? (
              <span className="received">
                <TaskAltRounded fontSize="small" /> Đã nhận
              </span>
            ) : (
              <DocumentStatusChip status={item.status} />
            )}
            {!wallet && item.status === 'completed' && <small>{item.paid ? 'Đã thanh toán' : 'Chờ thanh toán'}</small>}
          </span>
          <ChevronRightRounded color="action" />
        </ButtonBase>
      ))}
      {!visible.length && (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <FolderOpenRounded color="action" />
          <Typography>{query ? 'Không tìm thấy hồ sơ phù hợp.' : 'Không có hồ sơ trong mục này.'}</Typography>
          <Button
            onClick={() => {
              setQuery('');
              filterBy('all');
            }}
          >
            Xem tất cả hồ sơ
          </Button>
        </Box>
      )}
    </Card>
  );
}

export default function Demo() {
  const [records, setRecords] = useState(loadRecords);
  const [role, setRole] = useState('user');
  const [filter, setFilter] = useState('all');
  const [dialog, setDialog] = useState(null);
  const [saved, setSaved] = useState(true);
  const [ready, setReady] = useState(false);
  const selected = records.find((item) => item.id === dialog);
  const wallet = filter === 'wallet';
  useEffect(() => {
    document.title = 'Trustify · Bản dùng thử';
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/demo-sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => setReady(true))
        .catch(() => setReady(false));
    }
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(records));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [records]);
  const changeRole = (next) => {
    setRole(next);
    setFilter('all');
  };
  const showWallet = () => {
    setRole('user');
    setFilter('wallet');
    setDialog(null);
    window.scrollTo(0, 0);
  };
  const create = () => {
    changeRole('user');
    setDialog('create');
  };
  const close = () => setDialog(null);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="demo">
        <header>
          <Container maxWidth="lg" className="demo-head">
            <div className="brand">
              <BrandLogo width={144} />
              <span className={ready ? 'ready' : ''} title={ready ? 'Sẵn sàng dùng ngoại tuyến' : undefined}>
                Bản dùng thử
              </span>
            </div>
            <nav aria-label="Chọn vai trò">
              {Object.entries(roles).map(([key, label]) => (
                <ButtonBase key={key} aria-pressed={role === key} onClick={() => changeRole(key)}>
                  {label}
                </ButtonBase>
              ))}
            </nav>
            <Button href="/" className="exit" startIcon={<ExitToAppRounded />}>
              Thoát
            </Button>
          </Container>
        </header>
        <Container maxWidth="lg" component="main">
          {!saved && <Alert severity="warning">Trình duyệt không cho lưu dữ liệu. Thay đổi sẽ mất khi tải lại trang.</Alert>}
          <div className="page-title">
            <div>
              <Typography variant="body2" color="text.secondary">
                {role === 'user' ? 'Nguyễn Minh Anh' : 'Văn phòng công chứng mẫu'}
              </Typography>
              <Typography component="h1" variant="h2">
                {wallet ? 'Ví tài liệu' : headings[role]}
              </Typography>
            </div>
            {role === 'user' &&
              (wallet ? (
                <Button variant="outlined" onClick={() => setFilter('all')}>
                  Về hồ sơ
                </Button>
              ) : (
                <Button variant="contained" startIcon={<AddRounded />} onClick={create}>
                  Tạo hồ sơ
                </Button>
              ))}
          </div>
          {!wallet && (
            <div className="highlights">
              <Spotlight records={records} role={role} open={setDialog} create={create} showWallet={showWallet} />
              <Summary records={records} role={role} showWallet={showWallet} filterBy={setFilter} />
            </div>
          )}
          <Records
            key={role + wallet + records[0].id}
            records={records}
            role={role}
            open={setDialog}
            filter={filter}
            filterBy={setFilter}
          />
          <footer>
            <Typography variant="caption" color="text.secondary" role="status">
              {ready && 'Sẵn sàng dùng ngoại tuyến. '}Dữ liệu mẫu chỉ lưu trên trình duyệt này. Không có giá trị pháp lý.
            </Typography>
            <Button size="small" startIcon={<HistoryRounded />} onClick={() => setDialog('reset')}>
              Đặt lại bản dùng thử
            </Button>
          </footer>
        </Container>
      </div>
      {dialog === 'create' && (
        <NewRecord
          close={close}
          create={(service) => {
            const next = submit(records, service);
            setRecords(next);
            setDialog(next[0].id);
          }}
        />
      )}
      {dialog === 'reset' && (
        <Modal
          title="Đặt lại bản dùng thử?"
          close={close}
          actions={
            <>
              <Button onClick={close}>Hủy</Button>
              <Button
                variant="contained"
                onClick={() => {
                  setRecords(samples());
                  changeRole('user');
                  close();
                  window.scrollTo(0, 0);
                }}
              >
                Khôi phục dữ liệu mẫu
              </Button>
            </>
          }
        >
          <Typography>
            Thay đổi trong bản dùng thử trên trình duyệt này sẽ mất. Tài khoản thật của bạn không bị ảnh hưởng.
          </Typography>
        </Modal>
      )}
      {selected && (
        <RecordDialog
          item={selected}
          role={role}
          close={close}
          changeRole={changeRole}
          openWallet={showWallet}
          act={(action) =>
            setRecords((previous) => previous.map((item) => (item.id === dialog ? advance(item, role, action) : item)))
          }
        />
      )}
    </ThemeProvider>
  );
}
