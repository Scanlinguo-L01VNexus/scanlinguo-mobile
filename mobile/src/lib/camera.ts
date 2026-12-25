// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/** Tối đa ~3 MP: đủ cho nhận diện, chụp nhanh hơn, và tránh lỗi ảnh đen của một số camera/webcam máy ảo ở độ phân giải tối đa. */
export const MAX_PICTURE_PIXELS = 2048 * 1536;

/** Chọn kích thước ảnh lớn nhất không vượt MAX_PICTURE_PIXELS từ danh sách dạng "1920x1080". */
export function choosePictureSize(sizes: string[], maxPixels = MAX_PICTURE_PIXELS): string | undefined {
  const parsed = sizes
    .map(s => {
      const m = /^(\d+)x(\d+)$/.exec(s.trim());
      return m ? { s, px: Number(m[1]) * Number(m[2]) } : null;
    })
    .filter((x): x is { s: string; px: number } => x !== null)
    .sort((a, b) => b.px - a.px);
  return (parsed.find(p => p.px <= maxPixels) ?? parsed[parsed.length - 1])?.s;
}

export const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
