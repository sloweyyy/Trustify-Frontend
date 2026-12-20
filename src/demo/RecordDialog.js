import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { CloseRounded, DescriptionOutlined, VerifiedOutlined } from '@mui/icons-material';
import SignaturePad from '../components/shared/SignaturePad';
import DocumentStatusChip from '../components/shared/DocumentStatusChip';
import { date, money, services, stages, inWallet, needsReview, needsUser } from './records';
import { getDocumentStatus } from '../utils/documentStatus';
import Certificate from './Certificate';

export function Modal({ title, close, children, actions }) {
  return (
    <Dialog
      open
      onClose={close}
      fullWidth
      maxWidth="sm"
      aria-labelledby="demo-title"
      sx={{ '& .MuiDialog-paper': { m: { xs: 1, sm: 4 }, width: '100%', maxHeight: '94dvh' } }}
    >
      <DialogTitle id="demo-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        {title}
        <IconButton onClick={close} aria-label="Đóng">
          <CloseRounded />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>{children}</Stack>
      </DialogContent>
      {actions && <DialogActions disableSpacing>{actions}</DialogActions>}
    </Dialog>
  );
}

function Sample({ service }) {
  return (
    <Box sx={{ p: 2.5, bgcolor: 'background.default', borderRadius: 1, border: 1, borderColor: 'divider' }}>
      <Stack direction="row" alignItems="center" spacing={1} color="primary.main">
        <DescriptionOutlined />
        <Typography variant="overline">Tài liệu mẫu</Typography>
      </Stack>
      <Typography variant="h6" component="h3" my={1}>
        {service.title}
      </Typography>
      <Typography variant="body2">{service.subject}</Typography>
      <Divider sx={{ my: 1.5 }} />
      <Typography variant="body2">Người yêu cầu · Nguyễn Minh Anh</Typography>
      <Typography variant="body2">Phí minh họa · {money(service.fee)}</Typography>
    </Box>
  );
}

export function NewRecord({ close, create }) {
  const [service, setService] = useState(0);
  return (
    <Modal
      title="Tạo hồ sơ mẫu"
      close={close}
      actions={
        <Button variant="contained" onClick={() => create(service)}>
          Gửi hồ sơ mẫu
        </Button>
      }
    >
      <Typography variant="body2">Chọn dịch vụ để xem hồ sơ đã điền sẵn. Bạn không cần cung cấp giấy tờ cá nhân.</Typography>
      <TextField select label="Dịch vụ công chứng" value={service} onChange={(event) => setService(event.target.value)}>
        {services.map((option, i) => (
          <MenuItem value={i} key={option.title}>
            {option.title}
          </MenuItem>
        ))}
      </TextField>
      <Sample service={services[service]} />
      <Typography variant="body2">
        Sau khi gửi, bạn có thể chuyển sang vai trò công chứng viên để tiếp nhận chính hồ sơ này.
      </Typography>
    </Modal>
  );
}

export default function RecordDialog({ item, role, close, changeRole, act, openWallet }) {
  const [step, setStep] = useState('');
  const service = services[item.service];
  const update = (action) => {
    setStep('');
    act(action);
  };
  if (step === 'reject')
    return (
      <Modal
        title="Từ chối hồ sơ mẫu?"
        close={close}
        actions={
          <>
            <Button onClick={() => setStep('')}>Quay lại</Button>
            <Button color="error" variant="contained" onClick={() => update('reject')}>
              Xác nhận từ chối
            </Button>
          </>
        }
      >
        <Typography>Lý do mẫu được gửi cho người nộp hồ sơ là thiếu bản gốc để đối chiếu.</Typography>
      </Modal>
    );
  if (step === 'draw')
    return (
      <Modal title="Ký thử trên tài liệu mẫu" close={close}>
        <Typography variant="body2">
          Hãy vẽ vài nét bất kỳ. Không dùng chữ ký thật. Ảnh chữ ký sẽ được bỏ ngay sau khi bạn xác nhận.
        </Typography>
        <SignaturePad onSave={() => update('sign')} />
      </Modal>
    );
  const review = needsReview(item);
  const signing = item.status === 'digitalSignature';
  const rejected = item.status === 'rejected';
  const wallet = inWallet(item);
  const nextRole = review ? 'notary' : 'user';
  const canAct = needsUser(item) || review;
  const instructions = {
    pending: 'Công chứng viên tiếp nhận hồ sơ để bắt đầu kiểm tra tài liệu.',
    processing: 'Công chứng viên kiểm tra nội dung và gửi yêu cầu ký cho người nộp hồ sơ.',
    digitalSignature: 'Kiểm tra nội dung trước khi ký. Bạn có thể dùng chữ ký mẫu hoặc tự vẽ vài nét.',
    completed: 'Thanh toán thử ' + money(service.fee) + ' để nhận tài liệu trong ví. Bạn không bị trừ tiền.',
  };
  const actions = (
    <>
      {canAct && role !== nextRole && (
        <Button variant="contained" onClick={() => changeRole(nextRole)}>
          {review ? 'Chuyển sang công chứng viên' : 'Chuyển sang cá nhân'}
        </Button>
      )}
      {review && role === 'notary' && (
        <>
          <Button color="error" onClick={() => setStep('reject')}>
            Từ chối
          </Button>
          {item.status === 'pending' ? (
            <Button variant="contained" onClick={() => update('accept')}>
              Tiếp nhận hồ sơ
            </Button>
          ) : (
            <Button variant="contained" onClick={() => update('request')}>
              Yêu cầu ký số
            </Button>
          )}
        </>
      )}
      {role === 'user' && signing && (
        <>
          <Button onClick={() => setStep('draw')}>Tự vẽ chữ ký</Button>
          <Button variant="contained" onClick={() => update('sign')}>
            Dùng chữ ký mẫu
          </Button>
        </>
      )}
      {role === 'user' && item.status === 'completed' && !wallet && (
        <Button variant="contained" onClick={() => update('pay')}>
          Thanh toán thử
        </Button>
      )}
      {wallet && <Button onClick={openWallet}>Xem ví tài liệu</Button>}
      {rejected && <Button onClick={close}>Đóng hồ sơ</Button>}
    </>
  );
  return (
    <Modal title={(wallet ? 'Chứng nhận mẫu · ' : 'Hồ sơ · ') + item.id} close={close} actions={actions}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <DocumentStatusChip status={item.status} />
        <Typography variant="caption">Ngày gửi · {date(item.created)}</Typography>
      </Stack>
      {!rejected && (
        <Box component="ol" aria-label="Tiến độ hồ sơ" sx={{ display: 'flex', gap: 0.5, p: 0, listStyle: 'none' }}>
          {stages.map((stage, index) => (
            <Typography
              component="li"
              variant="caption"
              key={stage}
              aria-current={item.status === stage ? 'step' : undefined}
              sx={{
                flex: 1,
                pt: 1,
                borderTop: 4,
                borderColor: index <= stages.indexOf(item.status) ? 'primary.main' : 'divider',
                fontWeight: item.status === stage ? 600 : 400,
              }}
            >
              {getDocumentStatus(stage).label}
            </Typography>
          ))}
        </Box>
      )}
      {wallet && (
        <Alert severity="success" icon={<VerifiedOutlined />}>
          Đã thanh toán thử. Bản ghi mẫu đã có trong ví tài liệu.
        </Alert>
      )}
      <Sample service={service} />
      {rejected ? (
        <Alert severity="error">Thiếu bản gốc để đối chiếu. Bạn có thể tạo hồ sơ mới để thử lại.</Alert>
      ) : wallet ? (
        <Certificate item={item} />
      ) : (
        <Typography variant="body2" role="status">
          {instructions[item.status]}
        </Typography>
      )}
      {!wallet && (
        <Typography variant="caption" color="text.secondary">
          Bản dùng thử · Không có giá trị pháp lý.
        </Typography>
      )}
    </Modal>
  );
}
