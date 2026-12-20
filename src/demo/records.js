export const storageKey = 'trustify.demo.v1';
export const services = [
  { title: 'Hợp đồng ủy quyền', fee: 50000, subject: 'Ủy quyền nhận bằng tốt nghiệp tại trường.' },
  { title: 'Hợp đồng thuê nhà', fee: 120000, subject: 'Thuê căn hộ mẫu trong 12 tháng.' },
  { title: 'Bản dịch bằng tốt nghiệp', fee: 80000, subject: 'Bản dịch tiếng Anh của bằng tốt nghiệp đại học.' },
  { title: 'Hợp đồng vay tài sản', fee: 150000, subject: 'Khoản vay minh họa trong 6 tháng.' },
  { title: 'Văn bản thỏa thuận', fee: 60000, subject: 'Thỏa thuận phân chia chi phí sửa chữa nhà.' },
];

export const roles = { user: 'Cá nhân', notary: 'Công chứng viên', admin: 'Quản trị viên' };
export const stages = ['pending', 'processing', 'digitalSignature', 'completed'];
export const money = (amount) => amount.toLocaleString('vi-VN') + ' ₫';
export const date = (timestamp) => new Date(timestamp).toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' });
export const inWallet = (item) => item.status === 'completed' && item.paid;
export const needsReview = (item) => ['pending', 'processing'].includes(item.status);
export const needsUser = (item) => item.status === 'digitalSignature' || (item.status === 'completed' && !item.paid);

function record(id, service, status, daysAgo = 0, paid = false) {
  return { id: 'HS-' + id, service, status, paid, created: Date.now() - daysAgo * 86400000 };
}

export function samples() {
  return [
    record(1025, 0, 'digitalSignature', 0),
    record(1024, 1, 'processing', 1),
    record(1023, 2, 'completed', 2),
    record(1022, 3, 'pending', 3),
    record(1021, 4, 'completed', 5, true),
    record(1020, 0, 'completed', 8, true),
  ];
}

// Store only sample identifiers and workflow state. No files, signatures or account fields.
export function loadRecords() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    if (
      Array.isArray(saved) &&
      saved.length &&
      saved.every(
        (item) =>
          /^HS-\d+$/.test(item.id) &&
          Number.isInteger(item.service) &&
          services[item.service] &&
          Number.isFinite(item.created) &&
          typeof item.paid === 'boolean' &&
          [...stages, 'rejected'].includes(item.status) &&
          (!item.paid || item.status === 'completed'),
      )
    )
      return saved;
  } catch {
    // Private browsing or corrupt local data. A fresh in-memory demo still works.
  }
  return samples();
}

export function submit(records, service) {
  const next = Number(records[0].id.slice(3)) + 1;
  return [record(next, service, 'pending'), ...records];
}

export function advance(item, role, action) {
  if (role === 'notary' && needsReview(item)) {
    if (action === 'reject') return { ...item, status: 'rejected' };
    if (action === 'accept' && item.status === 'pending') return { ...item, status: 'processing' };
    if (action === 'request' && item.status === 'processing') return { ...item, status: 'digitalSignature' };
  }
  if (role === 'user' && needsUser(item)) {
    if (action === 'sign' && item.status === 'digitalSignature') return { ...item, status: 'completed' };
    if (action === 'pay' && item.status === 'completed') return { ...item, paid: true };
  }
  return item;
}

export function sampleText(item) {
  const service = services[item.service];
  return [
    'TRUSTIFY • TÀI LIỆU MẪU • KHÔNG CÓ GIÁ TRỊ PHÁP LÝ',
    item.id,
    service.title,
    'Người yêu cầu: Nguyễn Minh Anh',
    service.subject,
    'Ngày gửi: ' + date(item.created),
  ].join('\n');
}

export async function fingerprint(buffer) {
  const bytes = new Uint8Array(await window.crypto.subtle.digest('SHA-256', buffer));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
