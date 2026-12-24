# Phân công hoàn thiện Scanlinguo – Assignment 3

Mỗi thành viên **tự làm** một thay đổi nhỏ nhưng thật trên phần mình phụ trách, commit bằng tài khoản GitHub của mình, rồi cập nhật dòng của mình trong `AI_ASSISTANCE.md` (tick ô, dán link commit/PR, đổi mức nếu phù hợp).

Quy trình chung cho mọi người:

```bash
git pull
git checkout -b feature/<ten-viec>      # ví dụ feature/them-tu-vung
# ... sửa code, chạy kiểm tra ...
git add -A
git commit -m "Mô tả ngắn việc đã làm"
git push -u origin feature/<ten-viec>
# Lên GitHub tạo Pull Request, nhờ 1 bạn khác review rồi merge
```

---

## 1. Trần Kiến Quốc – Nhận diện & từ điển

**Phụ trách:** `mobile/src/data/dictionary.ts`, `mobile/src/lib/matching.ts`

Việc cần làm:
1. Cài APK (sau khi Trang build), quét thử ít nhất **15 đồ vật** quanh nhà/lớp. Ghi bảng: vật thật – app trả về gì – đúng/sai.
2. Với vật bị báo “chưa có trong từ điển” hoặc nhận sai: thêm từ mới hoặc thêm nhãn vào mảng `labels` của từ tương ứng trong `dictionary.ts`. Tra IPA và nghĩa trên Cambridge Dictionary. Mục tiêu: **thêm ít nhất 5 từ hoặc nhãn**.
3. Thêm 1 test vào `mobile/src/lib/__tests__/matching.test.ts` cho một nhãn vừa thêm (copy mẫu test “Cup -> Mug”).
4. Chạy `npm test` trong `mobile/`, đảm bảo vẫn đạt hết.

Cần hiểu để vấn đáp: hàm `matchLabels` hoạt động thế nào, vì sao bỏ các nhãn chung chung (`GENERIC_LABELS`), ngưỡng `MIN_CONFIDENCE = 0.5` nghĩa là gì.

Bảng kết quả quét thử dùng luôn cho báo cáo (mục độ chính xác nhận diện).

---

## 2. Lê Hoàng Thảo Nhi – Backend & triển khai

**Phụ trách:** `backend/`, `render.yaml`

Việc cần làm:
1. Deploy backend v1.1.0 lên Render (New → Blueprint → chọn repo). Lấy URL thật, mở `/docs` kiểm tra.
2. Nếu URL khác `https://scanlinguo-api.onrender.com`, sửa `extra.apiUrl` trong `mobile/app.json`.
3. Viết thêm 1 e2e test trong `backend/test/app.e2e-spec.ts`: kiểm tra `GET /api/metrics?since=...` chỉ đếm sự kiện sau ngày `since` (copy cấu trúc test “accepts event batches”).
4. Chạy `npm test` trong `backend/`, đảm bảo 12/12 đạt.

Cần hiểu để vấn đáp: lỗi BUG-01 (vì sao `PATCH` xóa mất trường, hàm `stripUndefined` sửa thế nào), cách `/api/metrics` tính *task completion rate*, hạn chế của lưu file JSON trên Render free.

---

## 3. Nguyễn Ngọc Hoàng Anh – Màn hình Quét & Kết quả

**Phụ trách:** `mobile/src/screens/ScanScreen.tsx`, `ResultScreen.tsx`

Việc cần làm (chọn 1–2 việc):
- Ở trạng thái “Chưa nhận diện được vật thể” (`state.kind === 'none'`), thêm nút **“Chụp lại”** gọi `scanAgain`.
- Hiển thị **độ tin cậy** (ví dụ “Độ chính xác 82%”) cạnh nhãn “Đã nhận diện vật thể” khi `state.confidence` khác `null`.
- Đổi văn bản hướng dẫn trong khung camera cho phù hợp phản hồi người dùng.

Kiểm tra: `npm run typecheck`, chạy `npx expo start` để xem giao diện.

Cần hiểu để vấn đáp: các trạng thái `loading / match / unsupported / none / error / manual` của màn Kết quả; cách app xử lý khi người dùng từ chối quyền camera.

---

## 4. Đoàn Thị Hương Lan – Ôn tập & Tiến độ

**Phụ trách:** `mobile/src/screens/ReviewScreen.tsx`, `ProgressScreen.tsx`, `mobile/src/lib/stats.ts`

Việc cần làm:
1. Thêm vào màn **Tiến độ** một ô “**Từ cần ôn**” = số thẻ có `status === 'forgotten'`, bấm vào thì mở màn Ôn tập với các thẻ đó (`navigation.navigate('Review', { cardIds, title: 'Từ chưa nhớ' })`).
2. Viết hàm nhỏ trong `stats.ts` (ví dụ `countNeedReview(cards)`) và 1 unit test cho nó trong `stats-review.test.ts`.
3. Chạy `npm run typecheck` và `npm test`.

Cần hiểu để vấn đáp: thứ tự ôn tập trong `buildQueue` (chưa nhớ → mới → đã nhớ lâu nhất), cách tính chuỗi ngày học và tỷ lệ ghi nhớ.

---

## 5. Dương Thị Tuyết Trang – Build, phát hành & đánh giá người dùng

**Phụ trách:** `.github/workflows/`, Release, landing page, user testing

Việc cần làm:
1. Chạy workflow **Android APK** trên tab Actions, tải APK, cài thử trên điện thoại Android. Nếu lỗi, ghi lại log và cách đã sửa.
2. Tạo release: tăng `version`/`versionCode` trong `mobile/app.json` nếu cần, chạy `git tag v1.0.0 && git push origin v1.0.0`.
3. Cập nhật landing page: link tải APK (trang Releases), hướng dẫn cài đặt, kênh góp ý (Google Form).
4. Điều phối test với **≥ 5 người ngoài nhóm**: nhiệm vụ T1–T5 (cài app, quét, lưu, ôn tập, từ chối quyền camera), bảng hỏi SUS, xin đồng ý trước khi chụp ảnh. Lưu số liệu `/api/metrics` sau mỗi buổi.

Cần hiểu để vấn đáp: các bước trong `android-apk.yml` (prebuild → gradle → artifact → release), vì sao APK ký bằng debug keystore, cách đọc các chỉ số trong `/api/metrics`.

---

## Sau khi xong

- Mỗi người cập nhật dòng của mình trong `AI_ASSISTANCE.md`.
- Gửi kết quả (bảng quét thử, số liệu metrics, kết quả user testing) để hoàn thiện báo cáo.
