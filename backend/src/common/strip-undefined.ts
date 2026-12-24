// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/**
 * Bỏ các khóa có giá trị undefined trước khi gộp vào bản ghi đã lưu.
 * Sửa BUG-01: với target ES2022, ValidationPipe(transform) tạo DTO có sẵn các
 * thuộc tính = undefined; Object.assign trực tiếp sẽ xóa dữ liệu cũ.
 */
export function stripUndefined<T extends object>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}
