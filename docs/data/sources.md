# Nguồn và cách biên tập bộ sách học tiếng Anh

`english-books.csv` là danh mục gốc gồm 32 edition: 16 GENERAL, 16 IELTS.
ISBN-13 nhận diện edition, không gộp bản sách/đáp án khác ISBN. Nguồn là
frontmatter/copyright hoặc trang sản phẩm/catalog của Cambridge. Chỉ trích các
thông tin thư mục cần thiết; không phân phối bản PDF hay nội dung sách.

| Dữ liệu | Căn cứ và giới hạn |
|---|---|
| ISBN, tên edition, tác giả, nhà xuất bản | Đối chiếu nguồn ở cột `sourceUrl` của từng dòng CSV; `sourceChecked` là ngày kiểm tra nguồn, không phải ngày xuất bản |
| Cambridge English | Tác giả tổ chức cho bộ đề IELTS; không phải một cá nhân. Tên tổ chức được lưu bằng cơ chế Author hiện có |
| Goal, khoảng CEFR, stage, role, skills | Phân loại biên tập phục vụ demo theo taxonomy v1, không phải chứng nhận đầu ra. Khi nguồn có CEFR, dùng để tham khảo; khoảng lưu giới hạn A1–C1 của MVP |
| Topics | Để mảng rỗng khi chưa có phân loại chi tiết được duyệt; không tự bịa topic từ tên sách |
| Giá VND và tồn kho | Dữ liệu DEMO: không lấy từ giá GBP của publisher, không phải giá thị trường/giá nhập. Chỉ dùng thử ràng buộc ngân sách và còn hàng |
| Thời lượng | Ước tính biên tập theo phút (`EDITORIAL_ESTIMATE`), không phải thời gian nghiên cứu hoặc cam kết hoàn thành |
| Ngôn ngữ | Các edition này đều EN. Không gắn EN_VI cho bản tiếng Anh; nhánh song ngữ kiểm tra bằng fixture riêng |
| Bìa | Để trống `coverUrl`, giao diện dùng ảnh dự phòng. Không sao chép/hotlink bìa chưa có quyền sử dụng |

Một số tên edition trong CSV viết gọn nhưng giữ số edition/band và bản có đáp án.
English Vocabulary in Use Pre-intermediate and Intermediate ISBN 9781316628317
là **Fourth Edition**. Không suy số edition từ tên series.

## Độ phủ dữ liệu

- GENERAL có ngữ pháp, từ vựng, phát âm; IELTS có tài liệu kỹ năng và bộ đề Academic.
- Profile GENERAL/B1, EN hoặc EN_VI, skill GRAMMAR/READING cho **16 ứng viên** sau lọc
  v1. Không loại sớm vì giá/thời gian; số này được kiểm chứng trên CSV và HTTP/MySQL.
- Không mở TOEIC. Goal chỉ public khi đủ metadata và template active có bước/kỹ năng.
- Không ép có đủ mọi tổ hợp level/skill: khoảng trống được trả thành dữ liệu không
  có lời giải khi triển khai chọn combo, không nới tag để làm đẹp số lượng.

## Đồng bộ và sử dụng seed

Chạy trong Conda `gsurf`, từ thư mục repo:

```powershell
node Back-end/scripts/build-learning-seeds.cjs
node Back-end/scripts/build-learning-seeds.cjs --check
```

Generator tạo `Back-end/seeds/030_english_books.sql` và `031_learning_paths.sql`
từ CSV, đồng thời đồng bộ bản CSV đóng gói `Back-end/seeds/english-books.csv` cho image Docker. Seed là dữ liệu, **không phải migration 030/031**. Không thêm hai file vào
runner migrations. Dùng `seedLearning(connection)` hoặc CLI có transaction:

```powershell
node Back-end/scripts/seed-learning.cjs --database studyshelf_learning_test_example
```

DB thử phải được chuẩn bị schema nền và migration 000/010/030 trước. CLI chỉ nhận
tên DB thử/preview, không nhận `BookHubVN`. Các biến `LEARNING_TEST_DB_HOST`,
`LEARNING_TEST_DB_PORT`, `LEARNING_TEST_DB_USER`, `LEARNING_TEST_DB_PASSWORD`
ghi đè cấu hình MySQL local. Không đưa mật khẩu DB thật vào repo.

Ứng dụng có CLI bổ sung riêng, đọc cấu hình `Back-end/.env` sau khi áp migration:

```powershell
node Back-end/scripts/seed-catalog.cjs --confirm-add-catalog
```

Compose profile `app` gọi CLI này trong service `seed`, sau `migrate` và trước
`backend`. Đây là seed bảo toàn ISBN/template đã có, không phải script fixture
overwrite; xem [hướng dẫn cài đặt](../deployment/install.md). Không dùng nó để
khôi phục metadata của ISBN đã tồn tại — các chỉnh sửa cũ được giữ nguyên.

Seed khóa FOUNDATION và sequence trong transaction; ISBN đã tồn tại được giữ
nguyên toàn bộ sách/metadata/quan hệ, kể cả dữ liệu đã sửa hoặc xóa metadata.
Template đã tồn tại cũng được giữ nguyên. Vì vậy seed **không phải công cụ sửa
metadata cũ**; dùng API admin cho việc đó. Tác giả/nhà xuất bản chỉ được thêm khi
cần tạo sách mới; bản trùng định danh bị từ chối để tránh chọn tùy tiện.
Lỗi giữa chừng rollback cả dữ liệu và sequence. Caller quản lý/release connection.

## Danh mục nguồn

Các URL chính xác nằm cùng edition trong CSV. Bảng dưới được đối chiếu với CSV;
không dùng dữ liệu fixture F01–F08 làm sách thật.

| ISBN | Edition | Nguồn publisher |
|---|---|---|
| 9781108457651 | English Grammar in Use, Fifth Edition, Book with Answers | [Nguồn](https://assets.cambridge.org/97811084/57651/frontmatter/9781108457651_frontmatter.pdf) |
| 9781108457736 | English Grammar in Use Supplementary Exercises, Fifth Edition | [Nguồn](https://assets.cambridge.org/97811084/57736/frontmatter/9781108457736_frontmatter.pdf) |
| 9781107480551 | Essential Grammar in Use with Answers, Fourth Edition | [Nguồn](https://shop.cambridge.org/english/product/2700140114) |
| 9781107480612 | Essential Grammar in Use Supplementary Exercises, Third Edition | [Nguồn](https://assets.cambridge.org/97811074/80612/frontmatter/9781107480612_frontmatter.pdf) |
| 9781316646731 | Basic Grammar in Use, Fourth Edition, with Answers and eBook | [Nguồn](https://assets.cambridge.org/97813166/46731/frontmatter/9781316646731_frontmatter.pdf) |
| 9781108449458 | Grammar in Use Intermediate, Fourth Edition, with Answers | [Nguồn](https://assets.cambridge.org/97811084/49458/frontmatter/9781108449458_frontmatter.pdf) |
| 9781316631539 | English Vocabulary in Use Elementary, Third Edition, with Answers | [Nguồn](https://assets.cambridge.org/97813166/31539/frontmatter/9781316631539_frontmatter.pdf) |
| 9781316628317 | English Vocabulary in Use Pre-intermediate and Intermediate, Fourth Edition, with Answers and eBook | [Nguồn](https://assets.cambridge.org/97813166/28317/frontmatter/9781316628317_frontmatter.pdf) |
| 9781316631751 | English Vocabulary in Use Upper-Intermediate, Fourth Edition, with Answers | [Nguồn](https://assets.cambridge.org/97813166/31751/frontmatter/9781316631751_frontmatter.pdf) |
| 9781316629758 | English Collocations in Use Intermediate, Second Edition | [Nguồn](https://assets.cambridge.org/97813166/29758/frontmatter/9781316629758_frontmatter.pdf) |
| 9781316629888 | English Idioms in Use Intermediate, Second Edition | [Nguồn](https://assets.cambridge.org/97813166/29888/frontmatter/9781316629888_frontmatter.pdf) |
| 9781316628157 | English Phrasal Verbs in Use Intermediate, Second Edition | [Nguồn](https://assets.cambridge.org/97813166/28157/frontmatter/9781316628157_frontmatter.pdf) |
| 9781108403528 | English Pronunciation in Use Elementary, with Answers and Downloadable Audio | [Nguồn](https://assets.cambridge.org/97811084/03528/frontmatter/9781108403528_frontmatter.pdf) |
| 9781108403696 | English Pronunciation in Use Intermediate, Second Edition, with Audio | [Nguồn](https://assets.cambridge.org/97811084/03696/frontmatter/9781108403696_frontmatter.pdf) |
| 9780521685269 | Tree or Three?, Second Edition | [Nguồn](https://assets.cambridge.org/97805216/85269/frontmatter/9780521685269_frontmatter.pdf) |
| 9780521606714 | Ship or Sheep?, Third Edition | [Nguồn](https://assets.cambridge.org/97805216/06714/frontmatter/9780521606714_frontmatter.pdf) |
| 9781316503850 | IELTS 11 Academic Student's Book with Answers | [Nguồn](https://assets.cambridge.org/97813165/03850/frontmatter/9781316503850_frontmatter.pdf) |
| 9781316637821 | IELTS 12 Academic Student's Book with Answers | [Nguồn](https://assets.cambridge.org/97813166/37821/frontmatter/9781316637821_frontmatter.pdf) |
| 9781108450492 | IELTS 13 Academic Student's Book with Answers | [Nguồn](https://assets.cambridge.org/97811084/50492/frontmatter/9781108450492_frontmatter.pdf) |
| 9781108717779 | IELTS 14 Academic Student's Book with Answers | [Nguồn](https://www.cambridgeenglish.org/jp/Images/749913-japan_catalogue_2026_pricelist-p101-114-.pdf) |
| 9781108781619 | IELTS 15 Academic Student's Book with Answers and Audio/Resources | [Nguồn](https://assets.cambridge.org/97811087/81619/frontmatter/9781108781619_frontmatter.pdf) |
| 9781108933858 | IELTS 16 Academic Student's Book with Answers and Audio/Resources | [Nguồn](https://assets.cambridge.org/97811089/33858/frontmatter/9781108933858_frontmatter.pdf) |
| 9781108933810 | IELTS 17 Academic Student's Book with Answers and Audio/Resources | [Nguồn](https://www.cambridgebookshop.co.uk/products/ielts-17) |
| 9781009275187 | IELTS 18 Academic Student's Book with Answers and Audio/Resources | [Nguồn](https://www.cambridgebookshop.co.uk/products/ielts-18-academic-students-book-with-answers-with-audio-with-resource-bank-authentic-practice-tests) |
| 9781009454735 | IELTS 19 Academic Student's Book with Answers and Audio/Resources | [Nguồn](https://assets.cambridge.org/97810094/54735/frontmatter/9781009454735_frontmatter.pdf) |
| 9781009814904 | IELTS 20 Academic Student's Book with Answers and Audio/Resources | [Nguồn](https://assets.cambridge.org/97810098/14904/frontmatter/9781009814904_frontmatter.pdf) |
| 9780521604628 | Cambridge Grammar for IELTS with Answers | [Nguồn](https://assets.cambridge.org/97805216/04628/frontmatter/9780521604628_frontmatter.pdf) |
| 9780521709750 | Cambridge Vocabulary for IELTS with Answers | [Nguồn](https://assets.cambridge.org/97805217/09750/frontmatter/9780521709750_frontmatter.pdf) |
| 9780521179225 | Cambridge Vocabulary for IELTS Advanced Band 6.5+ | [Nguồn](https://assets.cambridge.org/97805211/79225/frontmatter/9780521179225_frontmatter.pdf) |
| 9781107620698 | The Official Cambridge Guide to IELTS | [Nguồn](https://assets.cambridge.org/97811076/20698/copyright/9781107620698_copyright_info.pdf) |
| 9780521179560 | Complete IELTS Bands 4-5, Student's Book with Answers | [Nguồn](https://shop.cambridge.org/english/product/2700016332) |
| 9780521179485 | Complete IELTS Bands 5-6.5, Student's Book with Answers | [Nguồn](https://assets.cambridge.org/97805211/79485/frontmatter/9780521179485_frontmatter.pdf) |
