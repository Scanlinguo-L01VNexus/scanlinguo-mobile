# AI Assistance – Scanlinguo

Tài liệu khai báo việc sử dụng AI trong dự án Scanlinguo theo **Mục 5 – Assignment 3** (môn Phát triển Ứng dụng trên Thiết bị Di động, CO3043).
Ô ☐ là việc đã phân công nhưng **chưa hoàn thành**; chỉ tick ✅ và ghi link commit sau khi đã làm thật. Nhóm khai báo **trung thực theo thực tế** và cập nhật file này mỗi khi có thay đổi đáng kể. Phần việc nào được nhóm chỉnh sửa thêm thì mức AI được đánh giá lại và ghi kèm commit / pull request làm bằng chứng.

## 1. Thang mức sử dụng

| Mức | Ý nghĩa |
|---|---|
| **L0** | Sinh viên tự làm, không dùng AI |
| **L1** | AI gợi ý, giải thích, review, hỗ trợ debug; sinh viên làm phần chính |
| **L2** | AI sinh một phần ban đầu; sinh viên đóng góp đáng kể (phát triển, sửa, tích hợp, kiểm chứng) |
| **L3** | AI sinh phần lớn; sinh viên chỉnh sửa ít |

Công cụ AI đã dùng: **Claude (Anthropic)**. _[Bổ sung công cụ khác nếu có: ChatGPT, Copilot, Gemini…]_

## 2. Tổng quan

| Hạng mục | Mức hiện tại | Ghi chú |
|---|---|---|
| Nghiên cứu người dùng, khảo sát, định nghĩa sản phẩm (Wiki A1) | _[L0/L1]_ | Khảo sát 12 người do nhóm tự thực hiện và phân tích |
| Thiết kế UI/UX trên Figma, Behance (A2) | _[L0/L1]_ | |
| Landing page | _[mức]_ | Lê Hoàng Thảo Nhi |
| Backend NestJS bản đầu (Categories, Vocabulary, Swagger, Render) | _[mức]_ | Lê Hoàng Thảo Nhi – PR #13 |
| Sửa lỗi BUG-01, module Events/Metrics, e2e test backend | L2 – L3 | Chi tiết ở mục 3 |
| Đăng nhập / đăng ký (JWT), chuyển lưu trữ sang MongoDB, đồng bộ hai chiều | **L3** ở bản khởi tạo | Chi tiết ở mục 3 |
| Ứng dụng Android (`mobile/`) | **L3** ở bản khởi tạo | Nhóm đang rà soát và phát triển tiếp, xem mục 4 |
| CI/CD (`.github/workflows/`) | L3 ở bản khởi tạo | |
| Báo cáo Assignment 3 | _[L2/L3]_ | Claude soạn bản nháp; nhóm viết lại và kiểm chứng |

## 3. Chi tiết từng thành phần

| Thành phần / file | Công cụ – Mức | Đóng góp của AI | Đóng góp & kiểm chứng của sinh viên | Phụ trách |
|---|---|---|---|---|
| `mobile/` – 11 màn hình, state, đồng bộ, analytics | Claude – **L3** | Sinh mã nguồn ban đầu dựa trên thiết kế Figma, user flow và MVP trong Wiki **do nhóm xây dựng** | Cài dependency và chạy kiểm tra trên máy Windows (24/12/2026). Các phần nhóm phát triển tiếp được ghi ở từng dòng bên dưới | Cả nhóm |
| `mobile/modules/object-labeler/` (Kotlin, ML Kit) | Claude – **L3** | Viết native module gọi Google ML Kit Image Labeling | ☐ Cài APK trên thiết bị thật, ghi model + bản Android · ☐ Đọc hiểu luồng gọi ML Kit (`labelImageAsync`) | Trần Kiến Quốc |
| `mobile/src/data/dictionary.ts`, `matching.ts` | Claude – L3 → _[L2 khi xong]_ | Sinh danh sách 53 từ, IPA, nghĩa, ví dụ, nhãn ML Kit và thuật toán khớp nhãn | ☐ Quét thử ≥ 15 đồ vật thật, ghi bảng kết quả · ☐ Thêm ≥ 5 từ/nhãn, đối chiếu Cambridge · ☐ Thêm unit test · _[link commit/PR]_ | Trần Kiến Quốc |
| v1.0.1 – sửa nhận diện sai (bút → “Book”) và thanh tab bị thanh điều hướng Android đè | Claude – L2 | Đối chiếu từ điển với bản đồ nhãn ML Kit (`mlkitLabels.ts`), bỏ alias sai, thêm 14 từ ML Kit nhận được, đánh dấu kết quả “chưa chắc chắn”, hiện nhãn ML Kit thô; cộng safe-area vào thanh tab; thêm 4 unit test (20/20 đạt) | **Phát hiện cả 2 lỗi khi cài APK trên điện thoại thật (24/12/2026, ảnh chụp màn hình)** · ☐ Cài lại APK v1.0.1 và kiểm tra lại cây bút + thanh tab · _[link commit/PR]_ | Trần Kiến Quốc |
| Nhận diện trên bản web: `modules/object-labeler/index.web.ts`, `src/lib/imagenet.ts` (TensorFlow.js + MobileNet v2) | Claude – L3 | Viết mô-đun nhận diện chạy trong trình duyệt, bảng ánh xạ ~50 từ từ lớp ImageNet, 4 unit test (24/24 đạt) | ☐ Chạy `npm run web`, chụp/chọn ảnh ≥ 10 vật và ghi kết quả · _[link commit/PR]_ | Lê Hoàng Thảo Nhi |
| `mobile/src/screens/ScanScreen.tsx`, `ResultScreen.tsx` | Claude – L3 → _[L2 khi xong]_ | Sinh màn hình camera, xử lý quyền, màn kết quả nhận diện | ☐ Thêm nút “Chụp lại” khi nhận diện thất bại · ☐ Hiển thị độ tin cậy · _[link commit/PR]_ | Nguyễn Ngọc Hoàng Anh |
| `mobile/src/screens/ReviewScreen.tsx`, `ProgressScreen.tsx`, `lib/stats.ts` | Claude – L3 → _[L2 khi xong]_ | Sinh màn ôn tập, tiến độ, hàm thống kê và 16 unit test | ☐ Thêm ô “Từ cần ôn” trên màn Tiến độ · ☐ Hàm `countNeedReview` + unit test · _[link commit/PR]_ | Đoàn Thị Hương Lan |
| `backend/src/common/strip-undefined.ts`, `*.service.ts` – sửa BUG-01 | Claude – L2 | Phát hiện lỗi `PATCH` xóa mất trường khi kiểm thử API, phân tích nguyên nhân (`target ES2022` + `Object.assign`), viết bản sửa | Chạy lại test hồi quy trên máy Windows: **2 test BUG-01 đạt** (24/12/2026) · ☐ Review và trình bày được nguyên nhân lỗi | Lê Hoàng Thảo Nhi |
| `backend/src/events/*` – `POST /api/events`, `GET /api/metrics` | Claude – L3 → _[L2 khi xong]_ | Sinh module ghi nhận sự kiện ẩn danh và tổng hợp chỉ số | Kiểm tra qua Swagger tại `localhost:3000/docs` (24/12/2026) · ☐ Deploy v1.1.0 lên Render, ghi URL · ☐ Thêm e2e test cho `since` · _[link commit/PR]_ | Lê Hoàng Thảo Nhi |
| v1.2.0 – Đăng nhập / đăng ký: `backend/src/auth/*`, `backend/src/database/*` (MongoDB + JSON), `mobile/src/screens/AuthScreen.tsx`, `state/AuthContext.tsx`, `lib/merge.ts`, `lib/sync.ts` | Claude – L3 → _[L2 khi xong]_ | Sinh module Auth (bcrypt, JWT, giới hạn 10 lần/phút), lớp `DataStore` dùng MongoDB khi có `MONGODB_URI`, giới hạn dữ liệu theo tài khoản; màn Đăng nhập/Đăng ký, lưu phiên bằng SecureStore, đồng bộ hai chiều và gộp thẻ không trùng; đồng bộ ảnh flashcard (thu nhỏ còn cạnh dài 960 px, lưu ở collection `photos`) và hình minh họa riêng cho 67 từ khi thẻ chưa có ảnh; đồng bộ việc xóa thẻ giữa các máy (collection `deletedWords`) và tự đồng bộ khi quay lại app; 12 e2e test backend mới (23/23 đạt với cả file JSON và MongoDB), unit test `merge.ts`, `apiUrl.ts` (44/44 đạt); chạy thử luồng đăng ký → máy thứ hai đăng nhập (nhận cả ảnh) → đăng xuất → đăng nhập lại trên bản web | ☐ Tạo MongoDB Atlas, deploy lên Render, ghi URL · ☐ Đăng ký/đăng nhập và đồng bộ ảnh trên APK thật · ☐ Đọc hiểu và trình bày luồng JWT, cách gộp thẻ · _[link commit/PR]_ | _[tên]_ |
| `backend/test/app.e2e-spec.ts` | Claude – L3 | Viết 11 e2e test (Jest + Supertest) | Chạy trên máy Windows: **11/11 test đạt** (24/12/2026) · ☐ Test bổ sung (xem dòng trên) | Lê Hoàng Thảo Nhi |
| `.github/workflows/android-apk.yml`, `backend-ci.yml` | Claude – L3 | Workflow build APK, tạo Release, CI backend | ☐ Chạy build thành công, ghi link run · ☐ Ghi lỗi gặp phải và cách sửa · ☐ Tạo release v1.0.0 · ☐ Cài thử APK trên điện thoại thật | Dương Thị Tuyết Trang |
| Backend NestJS bản đầu | _[mức]_ | _[ ]_ | Thiết kế 2 collection, Swagger, Dockerfile, `render.yaml` (PR #13) | Lê Hoàng Thảo Nhi |
| Landing page | _[mức]_ | _[ ]_ | _[ ]_ | Lê Hoàng Thảo Nhi |
| Kiểm thử người dùng, phân tích số liệu | _[L0/L1]_ | _[ ]_ | ☐ Test với ≥ 5 người ngoài nhóm (T1–T5, SUS) · ☐ Lưu số liệu `/api/metrics` · ☐ Cập nhật landing page (link tải, hướng dẫn, góp ý) | Dương Thị Tuyết Trang |
| Báo cáo Assignment 3 | Claude – _[L2/L3]_ | Soạn bản nháp cấu trúc và nội dung | _[Phần nhóm tự viết lại, số liệu thật bổ sung, người kiểm tra]_ | _[tên]_ |

## 4. Cách nhóm kiểm chứng mã nguồn do AI sinh

- [x] Chạy toàn bộ test backend trên máy của thành viên: 11/11 đạt
- [x] Chạy backend local, kiểm tra các API trên Swagger
- [ ] Chạy `npm run typecheck` và `npm test` cho app: _[kết quả]_
- [ ] Build APK trên GitHub Actions: _[link run]_
- [ ] Cài APK trên điện thoại Android thật, chạy hết Flow 1 (quét → lưu) và Flow 2 (ôn tập)
- [ ] Mỗi thành viên đọc hiểu và trình bày được phần mình phụ trách (phân công ở mục 3, hướng dẫn ở `PHAN_CONG.md`)
- [ ] Ghi các thay đổi của nhóm qua pull request có review

## 5. Phân biệt với đóng góp của nhóm

Những phần **do nhóm tự thực hiện**, là cơ sở để AI sinh mã:
- Ý tưởng sản phẩm, bài toán, người dùng mục tiêu, khảo sát 12 người và phân tích bằng chứng (GitHub Wiki)
- Phạm vi MVP, user stories, user flows, ma trận ưu tiên
- Thiết kế giao diện 10 màn hình trên Figma và case study Behance
- Backend bản đầu và landing page (Lê Hoàng Thảo Nhi)
- _[Bổ sung]_

## 6. Cam kết

Nhóm hiểu rằng chính sách môn học không chấp nhận bài nộp chủ yếu do AI tạo ra. Các file có AI tham gia đều có dòng chú thích đầu file tham chiếu tới tài liệu này. Mỗi thành viên chịu trách nhiệm giải thích được phần mình phụ trách, các quyết định kỹ thuật liên quan và cách đã kiểm chứng kết quả.
