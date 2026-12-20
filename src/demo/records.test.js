import { advance, inWallet, loadRecords, sampleText, samples, storageKey, submit } from './records';

test('the same record passes between the notary and applicant before entering the wallet', () => {
  const initial = samples();
  const [item] = submit(initial, 1);
  expect(item.id).toBe('HS-1026');
  expect(initial).toHaveLength(6);
  expect(advance(item, 'user', 'accept')).toBe(item);
  expect(advance(item, 'notary', 'request')).toBe(item);
  const review = advance(item, 'notary', 'accept');
  const pendingSign = advance(review, 'notary', 'request');
  expect(advance(pendingSign, 'admin', 'sign')).toBe(pendingSign);
  expect(advance(pendingSign, 'user', 'pay')).toBe(pendingSign);
  const signed = advance(pendingSign, 'user', 'sign');
  expect(inWallet(signed)).toBe(false);
  const paid = advance(signed, 'user', 'pay');
  expect(inWallet(paid)).toBe(true);
  expect(advance(paid, 'user', 'pay')).toBe(paid);
  expect(sampleText(paid)).toContain('KHÔNG CÓ GIÁ TRỊ PHÁP LÝ');
});

test('rejected records cannot be signed or paid', () => {
  const rejected = advance(samples()[1], 'notary', 'reject');
  expect(rejected.status).toBe('rejected');
  expect(advance(rejected, 'user', 'pay')).toBe(rejected);
  expect(advance(rejected, 'user', 'sign')).toBe(rejected);
});

test('sample state survives reload, corrupt data falls back safely and account data stays separate', () => {
  const data = submit(samples(), 3);
  localStorage.setItem('userInfo', 'unrelated');
  localStorage.setItem(storageKey, JSON.stringify(data));
  expect(loadRecords()).toEqual(data);
  for (const invalid of ['[', '[]', '[null]', '[{"id":"HS-0"}]']) {
    localStorage.setItem(storageKey, invalid);
    expect(loadRecords()).toHaveLength(6);
  }
  expect(localStorage.getItem('userInfo')).toBe('unrelated');
  localStorage.removeItem('userInfo');
  localStorage.removeItem(storageKey);
});
