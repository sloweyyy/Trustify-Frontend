import React, { useRef, useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { DownloadRounded, FactCheckOutlined } from '@mui/icons-material';
import { fingerprint, sampleText } from './records';

export default function Certificate({ item }) {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);
  const text = sampleText(item);
  const verify = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setResult(['warning', 'Hãy chọn tệp văn bản mẫu dưới 1 MB.']);
      return;
    }
    setBusy(true);
    try {
      const reference = await fingerprint(new TextEncoder().encode(text));
      const actual = await fingerprint(await file.arrayBuffer());
      setResult(
        reference === actual
          ? ['success', 'Tệp trùng khớp với bản mẫu. Mã SHA-256 của hai tệp giống nhau.']
          : ['error', 'Tệp không khớp với bản mẫu. Hãy kiểm tra lại nội dung hoặc chọn đúng tệp.'],
      );
    } catch {
      setResult(['warning', 'Không đọc được tệp. Hãy thử lại trên trình duyệt hỗ trợ HTTPS.']);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Stack spacing={1.5}>
      <Typography variant="h6" component="h3">
        Đối chiếu tài liệu
      </Typography>
      <Typography variant="body2">
        Tải tệp mẫu rồi chọn lại tệp đó để kiểm tra. Bạn có thể sửa một chữ và thử lại. Tệp chỉ được đọc trên thiết bị này.
      </Typography>
      <Box display="flex" gap={1} flexWrap="wrap">
        <Button
          variant="outlined"
          startIcon={<DownloadRounded />}
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}
          download={item.id + '.txt'}
        >
          Tải tệp mẫu
        </Button>
        <Button
          onClick={() => fileInput.current.click()}
          variant="contained"
          disabled={busy}
          startIcon={<FactCheckOutlined />}
        >
          Chọn tệp đối chiếu
        </Button>
        <input type="file" ref={fileInput} hidden accept=".txt,text/plain" onChange={verify} />
      </Box>
      {result && <Alert severity={result[0]}>{result[1]}</Alert>}
      <Typography variant="caption" color="text.secondary">
        Bản ghi NFT mô phỏng. Không có giao dịch trên Solana. Kết quả chỉ cho biết nội dung tệp có giống bản mẫu hay không.
      </Typography>
    </Stack>
  );
}
