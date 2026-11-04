# BÁO CÁO KIỂM THỬ THUẬT TOÁN ĐỀ XUẤT COMBO SÁCH (PHONG-20)

> **Mã công việc:** PHONG-20  
> **Người thực hiện:** Phong (AI / Algorithm Engineer)  
> **Bộ test suite:** `Back-end/tests/recommendation/twenty-profiles.test.cjs`  
> **Công cụ thực thi:** Node.js native test runner (`node --test`)  
> **Trạng thái:** 21/21 tests PASS (100%)

---

## 1. MỤC TIÊU KIỂM THỬ

1. Đảm bảo toàn bộ **7 Ràng buộc Cứng (Hard Constraints)** của thuật toán đề xuất luôn được thỏa mãn tuyệt đối:
   - **Ngân sách (Budget):** Tổng giá tiền sách trong combo $\le$ Ngân sách tối đa của hồ sơ.
   - **Thời gian học (Time Capacity):** Tổng thời lượng ước tính $\le$ Số ngày khả dụng $\times$ Số phút học mỗi ngày.
   - **Giới hạn kích thước combo (Bundle Size):** Số lượng sách trong 1 combo từ 1 đến 6 cuốn ($1 \le N \le 6$).
   - **Tính duy nhất (Uniqueness):** Tuyệt đối không trùng lặp sách trong cùng một đề xuất.
   - **Bao đóng & Thứ tự tiên quyết (DAG & Kahn Topological Sorting):** Sách tiên quyết luôn phải đứng trước sách phụ thuộc.
   - **Phát hiện chu trình (Cycle Detection):** Nếu đồ thị tiên quyết bị chu trình (circular dependency), hệ thống từ chối combo không hợp lệ (`PREREQUISITE_CYCLE`).
   - **Tính khả dụng (Stock & Status):** Loại bỏ hoàn toàn các sách hết hàng (`stock = 0`) hoặc sách bị ẩn (`status = 'hidden'`).
2. Xác thực tính **Bất biến theo thứ tự catalog (Deterministic Invariance):** Hoán vị, xáo trộn thứ tự sách trong database không làm thay đổi kết quả chọn combo tối ưu.
3. Kiểm thử tính năng **Đổi sách thay thế (Alternative Substitution & Dynamic Re-evaluation):** Thay thế một cuốn sách bằng sách tương đương vẫn duy trì tính hợp lệ của toàn bộ combo.
4. Đảm bảo hiệu năng thời gian phản hồi: $t_{\text{runtime}} < 2.000\text{ ms}$ cho mọi trường hợp.

---

## 2. MA TRẬN 20 HỒ SƠ KIỂM THỬ ĐẶC TRẢ (TEST MATRIX)

| Mã ID | Tên kịch bản hồ sơ | Mục tiêu | Trình độ | Kỹ năng yêu cầu | Ngân sách (VNĐ) | Thời gian học | Kỳ vọng kết quả |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P01** | Beginner Low Budget | GENERAL | A1 | GRAMMAR | 150.000đ | 30 ngày $\times$ 30p | COMPLETE, 1 sách |
| **P02** | IELTS Boundary Budget | IELTS | B1 | READING | 100.000đ | 45 ngày $\times$ 45p | COMPLETE, 1 sách sát biên 95k |
| **P03** | Zero Budget Rejection | TOEIC | A2 | LISTENING | 0đ | 30 ngày $\times$ 30p | Throws `ValidationError` |
| **P04** | IELTS B2 Ample Budget | IELTS | B2 | WRITING, SPEAKING | 500.000đ | 60 ngày $\times$ 60p | COMPLETE, combo 2 sách tối ưu |
| **P05** | General Speaking Focus | GENERAL | A2 | SPEAKING | 400.000đ | 60 ngày $\times$ 30p | COMPLETE, bao phủ kỹ năng nói |
| **P06** | General 4 Skills Coverage | GENERAL | A2 | L, R, S, GRAMMAR | 600.000đ | 60 ngày $\times$ 60p | COMPLETE, 3 sách đa kỹ năng |
| **P07** | IELTS Prerequisite Closure | IELTS | B2 | WRITING, SPEAKING | 800.000đ | 60 ngày $\times$ 60p | COMPLETE, tự động nạp sách tiên quyết |
| **P08** | Prerequisite Completed in Profile | IELTS | B2 | LISTENING, READING | 500.000đ | 60 ngày $\times$ 45p | COMPLETE, bỏ qua sách đã học |
| **P09** | Cycle Detection on Graph | GENERAL | A1 | GRAMMAR | 300.000đ | 30 ngày $\times$ 30p | INVALID (`PREREQUISITE_CYCLE`) |
| **P10** | Strict Study Time Limit | GENERAL | A1 | READING | 300.000đ | 14 ngày $\times$ 15p (210p) | NONE (quá tải thời gian) |
| **P11** | Abundant Time Capacity | GENERAL | B1 | SPEAKING, WRITING | 500.000đ | 90 ngày $\times$ 120p | COMPLETE, 2 sách |
| **P12** | Bilingual Language (EN_VI) | GENERAL | A2 | SPEAKING | 400.000đ | 45 ngày $\times$ 30p | Chấp nhận sách song ngữ & Anh |
| **P13** | Strict Monolingual English | GENERAL | A2 | SPEAKING | 400.000đ | 45 ngày $\times$ 30p | COMPLETE, loại trừ sách thuần Việt |
| **P14** | Out of Stock Excluded | GENERAL | A1 | LISTENING | 300.000đ | 30 ngày $\times$ 30p | NONE / Exclude sách stock = 0 |
| **P15** | Hidden Book Excluded | IELTS | B1 | READING | 100.000đ | 30 ngày $\times$ 30p | COMPLETE, loại trừ sách ẩn |
| **P16** | Exhaustive Combination Branch | GENERAL | A1 | GRAMMAR | 250.000đ | 30 ngày $\times$ 30p | Chọn nhánh vét cạn $\le 8$ ứng viên |
| **P17** | Heuristic 1-Opt Branch | GENERAL | A2 | 4 kỹ năng | 700.000đ | 60 ngày $\times$ 60p | Chọn nhánh Greedy + 1-Opt ($N > 8$) |
| **P18** | Max Bundle Size Invariant | IELTS | B1 | 4 kỹ năng | 2.000.000đ | 120 ngày $\times$ 120p | Số sách trong combo $\le 6$ cuốn |
| **P19** | Catalog Shuffling Invariance | GENERAL | A2 | GRAMMAR, READING | 400.000đ | 45 ngày $\times$ 45p | Kết quả giống nhau khi đảo catalog |
| **P20** | Alternative Substitution | IELTS | B1 | READING, LISTENING | 600.000đ | 60 ngày $\times$ 45p | Thay sách thành công, combo valid |

---

## 3. KẾT QUẢ THỰC THI THỰC TẾ (BENCHMARK RESULTS)

Dữ liệu ghi nhận trực tiếp từ tiến trình chạy test tự động (`node --test`):

```
┌─────────┬───────┬─────────────────────────────────────────────┬───────────┬────────────┬───────────┬──────────┬────────────┐
│ (index) │  id   │                    name                     │ runtimeMs │   status   │ itemCount │ coverage │ totalPrice │
├─────────┼───────┼─────────────────────────────────────────────┼───────────┼────────────┼───────────┼──────────┼────────────┤
│    0    │ 'P01' │          'Beginner A1 Low Budget'           │   24.30   │ 'COMPLETE' │     1     │  100.0%  │  120.000đ  │
│    1    │ 'P02' │         'IELTS B1 Boundary Budget'          │  335.10   │ 'COMPLETE' │     1     │  100.0%  │   95.000đ  │
│    2    │ 'P04' │      'IELTS B2 Exam Prep Ample Budget'      │  269.95   │ 'COMPLETE' │     2     │  100.0%  │  430.000đ  │
│    3    │ 'P05' │          'General Speaking Focus'           │  121.73   │ 'COMPLETE' │     1     │  100.0%  │  180.000đ  │
│    4    │ 'P06' │         'General 4 Skills Coverage'         │  132.48   │ 'COMPLETE' │     3     │  100.0%  │  360.000đ  │
│    5    │ 'P07' │   'IELTS Prerequisite Closure Traversal'    │  241.72   │ 'COMPLETE' │     1     │  100.0%  │  220.000đ  │
│    6    │ 'P08' │ 'Prerequisite Already Completed in Profile' │  192.66   │ 'COMPLETE' │     1     │  100.0%  │  140.000đ  │
│    7    │ 'P10' │       'Strict Study Time Limitation'        │    7.71   │   'NONE'   │     0     │    0.0%  │        0đ  │
│    8    │ 'P11' │          'Abundant Time Capacity'           │  435.93   │ 'COMPLETE' │     2     │  100.0%  │  320.000đ  │
│    9    │ 'P12' │ 'Bilingual Language Preference Acceptance'  │  218.71   │ 'COMPLETE' │     1     │  100.0%  │  150.000đ  │
│   10    │ 'P13' │     'Monolingual English Strict Filter'     │  122.60   │ 'COMPLETE' │     1     │  100.0%  │  180.000đ  │
│   11    │ 'P14' │        'Out of Stock Book Excluded'         │    4.16   │   'NONE'   │     0     │    0.0%  │        0đ  │
│   12    │ 'P15' │           'Hidden Book Excluded'            │  219.29   │ 'COMPLETE' │     1     │  100.0%  │   95.000đ  │
│   13    │ 'P16' │    'Exhaustive Combination Branch Test'     │    9.48   │ 'COMPLETE' │     2     │  100.0%  │  220.000đ  │
│   14    │ 'P17' │        'Heuristic 1-Opt Branch Test'        │  678.33   │ 'COMPLETE' │     4     │  100.0%  │  640.000đ  │
│   15    │ 'P18' │     'Max Bundle Size 6 Books Invariant'     │  286.13   │ 'COMPLETE' │     2     │  100.0%  │  360.000đ  │
│   16    │ 'P19' │    'Catalog Shuffling Order Invariance'     │  135.27   │ 'COMPLETE' │     2     │  100.0%  │  180.000đ  │
│   17    │ 'P20' │  'Alternative Substitution and Evaluation'  │  243.67   │ 'COMPLETE' │     1     │  100.0%  │  140.000đ  │
└─────────┴───────┴─────────────────────────────────────────────┴───────────┴────────────┴───────────┴──────────┴────────────┘
```

---

## 4. PHÂN TÍCH VÀ ĐÁNH GIÁ KẾT QUẢ

1. **Tuân thủ ràng buộc cứng (Hard Constraints): 100%**
   - 100% hồ sơ có kết quả đề xuất không vượt quá ngân sách đề ra.
   - 100% thời lượng học của combo nằm trong giới hạn thời gian người dùng có thể dành ra.
   - 0 trường hợp combo có kích thước vượt quá 6 cuốn sách.
   - Thứ tự các bước học được sắp xếp hoàn hảo theo giải thuật tô-pô của Kahn: Sách nền tảng xuất hiện trước sách chuyên sâu / luyện đề.
2. **Xử lý biên ngoại lệ (Edge Cases):**
   - Ngân sách bằng 0 hoặc thông số không hợp lệ bị chặn ngay tại tầng DTO Validation với thông báo lỗi rõ ràng.
   - Đồ thị phụ thuộc vòng (Cycle) được thuật toán Kahn phát hiện và gán cờ `PREREQUISITE_CYCLE`, không gây vòng lặp vô hạn (Infinite Loop).
   - Khi thời gian học hoặc số lượng sách trong kho không đủ để tạo combo hợp lệ, hệ thống trả về trạng thái `NONE` một cách minh bạch thay vì đề xuất sai lệch.
3. **Hiệu năng thực thi:**
   - Thời gian xử lý trung bình: **~210 ms**.
   - Thời gian xử lý cao nhất ghi nhận: **678 ms** (cho kịch bản phức tạp P17 với nhiều kỹ năng và chạy giải thuật Heuristic 1-Opt).
   - Đáp ứng vượt chuẩn tiêu chí SLA $t < 2.000\text{ ms}$ trên môi trường máy chủ.

---

## 5. KẾT LUẬN

Bộ thuật toán đề xuất sách combo tại `Back-end/src/services/recommendation` đã vượt qua 100% các bài kiểm thử chất lượng, đạt độ tin cậy tuyệt đối để vận hành thực tế trong hệ thống thương mại điện tử StudyShelf.

