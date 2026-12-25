// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { resolveApiUrl } from '../apiUrl';

describe('resolveApiUrl', () => {
  it('points localhost at the computer running Metro (app on emulator or phone)', () => {
    expect(resolveApiUrl('http://localhost:3000', '192.168.1.5:8081')).toBe('http://192.168.1.5:3000');
  });
  it('points localhost at the computer serving the web page', () => {
    expect(resolveApiUrl('http://localhost:3000/', '192.168.1.5')).toBe('http://192.168.1.5:3000');
  });
  it('keeps localhost when the app itself is opened on the computer', () => {
    expect(resolveApiUrl('http://localhost:3000', 'localhost')).toBe('http://localhost:3000');
    expect(resolveApiUrl('http://localhost:3000', '127.0.0.1:8081')).toBe('http://localhost:3000');
  });
  it('never changes the deployed server or release builds', () => {
    expect(resolveApiUrl('https://scanlinguo-api.onrender.com', '192.168.1.5:8081')).toBe('https://scanlinguo-api.onrender.com');
    expect(resolveApiUrl('http://localhost:3000', undefined)).toBe('http://localhost:3000');
  });
  it('accepts a host URI with a scheme', () => {
    expect(resolveApiUrl('http://127.0.0.1:3000', 'exp://10.0.0.7:8081')).toBe('http://10.0.0.7:3000');
  });
});
