// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0'];

const hostOf = (hostPort?: string | null) => (hostPort ?? '').replace(/^[a-z]+:\/\//i, '').split('/')[0].split(':')[0];

/**
 * Khi chạy thử với backend trên máy tính (API_URL=http://localhost:3000), "localhost" trên điện thoại hay
 * máy ảo Android là chính thiết bị đó, không phải máy tính. Hàm này đổi localhost sang địa chỉ máy tính:
 * - Bản web: máy đang phục vụ trang web (ví dụ mở http://192.168.1.5:8081 thì dùng 192.168.1.5).
 * - App (bản debug chạy cùng Metro): máy đang chạy Metro, lấy từ hostUri (ví dụ 192.168.1.5:8081).
 * Giữ nguyên cổng của backend. URL không phải localhost (Render) thì giữ nguyên.
 */
export function resolveApiUrl(raw: string, devHost?: string | null): string {
  const clean = raw.replace(/\/$/, '');
  const host = hostOf(devHost);
  if (!host || LOCAL_HOSTS.includes(host)) return clean;
  try {
    const url = new URL(clean);
    if (!LOCAL_HOSTS.includes(url.hostname)) return clean;
    url.hostname = host;
    return url.toString().replace(/\/$/, '');
  } catch {
    return clean;
  }
}
