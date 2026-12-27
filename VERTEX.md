# Patch chuyển tiếp Vertex và OpenAI

**SillyTavern 1.20.0 và 1.20.1 không cần cài đặt patch.** Chỉ cần cập nhật extension và tải lại SillyTavern, thấy dòng "Hỗ trợ gốc · Không cần patch" là có thể dùng bình thường. Vertex AI chạy mức Native, OpenAI và Custom dùng phần body bổ sung riêng. "Đã ghi tham số" chỉ xác nhận lượt yêu cầu này đã ghi tham số, không chứng minh được upstream có áp dụng mức đó hay không.

Phiên bản mới sẽ ẩn lối vào cài đặt và ngừng gửi cờ patch, không tự động gỡ patch cũ. Khi chuẩn bị nâng cấp SillyTavern, nếu cần khôi phục tệp bản gốc cũ, hãy gỡ trước từ bảng điều khiển phiên bản cũ. Đừng dùng bản sao lưu cũ ghi đè lên SillyTavern bản mới.

Hướng dẫn cài đặt dưới đây chỉ áp dụng cho **SillyTavern 1.13.0 đến 1.19.1**. Patch là tùy chọn, bản thân việc cập nhật extension sẽ không chỉnh sửa backend của SillyTavern. OpenRouter dùng định dạng tham số riêng, không cần patch này.

## OpenAI và API trung gian tùy chỉnh (Custom)

- Khi chọn "OpenAI" trong SillyTavern, patch sẽ bổ sung lại mức thinking bị SillyTavern lọc mất cho các yêu cầu chat có gắn cờ của Cún. Chế độ chuẩn mặc định gửi `reasoning_effort`. Chọn chế độ Google cần patch gộp cùng trung gian có hỗ trợ `extra_body.google.thinking_config`.
- Khi chọn "Custom" (Tùy chỉnh), body bổ sung sẵn có vẫn hoạt động độc lập. Patch gộp sẽ đối chiếu mức thực tế sau khi SillyTavern gộp tham số bổ sung và áp dụng quy tắc loại trừ, không tự thêm lại các trường đã bị loại trừ. Hai chế độ mỗi lần chỉ chọn một, không gửi thêm yêu cầu thử nghiệm.
- "Ghi nhớ cấu hình riêng" lưu lựa chọn theo từng kênh, model và preset. OpenAI và Custom lưu cách chèn tham số riêng biệt.

"Backend đã chuyển tiếp" cho biết yêu cầu SillyTavern gửi đi có chứa mức tương ứng và đã nhận phản hồi HTTP thành công. Trung gian vẫn có thể bỏ qua hoặc viết lại tham số. "Tham số backend không khớp" cho biết trước khi gửi đã phát hiện trường bị khác, thiếu hoặc xung đột. "Chưa xác nhận chuyển tiếp" cho biết không nhận được biên nhận để đối chiếu. Mức thinking thực tế vẫn lấy theo dữ liệu API trả về.

## Vertex

Khi kết nối trực tiếp Vertex, SillyTavern có hỗ trợ chuyển tiếp Native sẽ đổi `min` của Helium thành `MINIMAL`, các model còn lại dùng `low`. Chuyển tiếp Native thường không có header xác nhận của Cún, nên "Chưa xác nhận chuyển tiếp" nghĩa là không nhận được biên nhận. Bạn có thể kiểm tra `generationConfig.thinkingConfig.thinkingLevel` của lượt yêu cầu Vertex đó trong terminal của SillyTavern.

Nếu chỉ dùng Vertex và backend đã hỗ trợ mức tương ứng thì không cần cài. Người dùng đã cài patch Vertex bản cũ có thể nâng cấp trực tiếp lên patch gộp từ bảng điều khiển. Menu bản cũ tương thích cách viết `minimal` của β3, patch gộp chấp nhận cả `min` lẫn `minimal`.

## Cài đặt qua bảng điều khiển

Tương thích backend chat chính thức từ 1.13.0 đến 1.19.1. Bản 1.13.0 chỉ hỗ trợ Express, còn Full (Service Account) bắt đầu từ 1.13.1. Patch chỉ phụ trách chuyển tiếp mức thinking, không thêm menu model hay thay đổi cách đăng nhập.

### Dùng Termux trực tiếp trên Android

Cập nhật extension và tải lại SillyTavern, mở "Cài đặt khác → Patch chuyển tiếp → Sao chép lệnh cài". Mở một phiên mới (new session) trong Termux đang chạy SillyTavern, dán lệnh rồi nhấn Enter. Thấy báo cài thành công thì khởi động lại SillyTavern. Không dán lệnh vào tiến trình SillyTavern đang xuất log. Nếu trình duyệt không dùng được clipboard, có thể nhấn giữ đoạn lệnh đã mở rộng để chọn tất cả và sao chép.

Lệnh sử dụng trực tiếp bản Puppy-ThinkLess đã cài trên máy, không kết nối mạng tải thêm script ngoài. Mặc định dùng thư mục SillyTavern hiện tại, hoặc kiểm tra SillyTavern, sillytavern và SillyTavern-release trong thư mục home. Nếu đường dẫn khác hoặc có nhiều bản cài, hãy `cd` vào thư mục gốc SillyTavern mục tiêu trước. Trình cài đặt sẽ đối chiếu tệp và tạo bản sao lưu `.bak` riêng ngay cạnh tệp gốc. Chạy lại lệnh cài đặt sẽ không gỡ patch.

Khi cần gỡ, bấm "Sao chép lệnh gỡ", dán vào phiên Termux mới rồi nhấn Enter. Thấy dòng "Đã khôi phục tệp gốc SillyTavern" thì khởi động lại SillyTavern. Lệnh sẽ sao lưu trước rồi gỡ patch gộp hoặc patch Vertex bản cũ nhận diện được, giữ nguyên extension Cún và các thiết lập. Nếu đã là bản gốc thì không cần gỡ lặp lại.

### Cách chọn tệp trực tiếp

Mở bảng Cún trên thiết bị đang chạy SillyTavern, vào "Cài đặt khác → Patch chuyển tiếp → Chọn thư mục SillyTavern", chọn thư mục gốc SillyTavern có chứa `server.js` và `src`. Cún chỉ tìm tệp theo đường dẫn `src/endpoints/backends/chat-completions.js`, không quét lịch sử chat, thẻ nhân vật hay thư mục khóa API.

Cửa sổ chọn thư mục có thể không hiện bất kỳ tệp nào. Nếu đã mở vào trong `src`, `endpoints` hoặc `backends` thì xác nhận ngay thư mục đó cũng được. Nếu chọn thư mục cha phía trên, Cún sẽ thử tìm thư mục con tên `SillyTavern` bên trong.

Nếu trình duyệt không hỗ trợ chọn thư mục, hoặc bạn chỉ muốn cấp quyền cho một tệp, có thể chọn thẳng tệp nêu trên. Khi chạy SillyTavern trên máy Android, có thể tìm Termux ở thanh bên của trình chọn tệp hệ thống. Nếu dùng điện thoại truy cập SillyTavern chạy trên máy tính, hãy thao tác trên máy tính đó.

Nếu bấm chọn thư mục mà không hiện cửa sổ, hãy thử "Chọn tệp thủ công". Nếu trình duyệt không lấy được tệp có quyền ghi, hãy dùng "Chọn tệp hệ thống · Tạo bản sao" để chọn `chat-completions.js`. Bản sao tải về sẽ không tự động cài đặt. Nếu trình duyệt tích hợp trong ứng dụng không chọn hoặc tải tệp được, nên mở lại địa chỉ SillyTavern đó bằng trình duyệt độc lập trên cùng thiết bị.

Xác nhận cài đặt hoặc nâng cấp và cho phép ghi tệp, thấy báo kiểm tra đạt thì khởi động lại SillyTavern. Chọn lại tệp đã cài patch có thể gỡ cài đặt và khôi phục bản gốc SillyTavern. Trước mỗi lần ghi, trình duyệt này sẽ lưu lại bản sao lưu gần nhất; xóa dữ liệu trang web sẽ xóa luôn bản sao lưu đó. Trình duyệt chỉ hỗ trợ tải xuống thì bạn cần tự sao lưu và thay tệp thủ công. Với phiên bản khác, tệp đã bị chỉnh sửa khác hoặc thư mục không truy cập được, tuyệt đối không ghi đè cưỡng bức.

## Cách cài riêng Vertex bằng dòng lệnh

Người dùng đã cài từ bảng điều khiển không cần làm lại. Khi cài thủ công, chọn đúng một tệp theo tình trạng patch hiện tại của SillyTavern và chỉ áp dụng một lần.

| Backend hiện tại | Tệp patch |
| --- | --- |
| Chưa từng cài patch Cún | `vertex-low.patch` |
| Bản cũ chỉ hỗ trợ Neon | `vertex-carbon-upgrade.patch` |
| Đã hỗ trợ Neon, Carbon | `vertex-h-upgrade.patch` |

Chạy lệnh tại thư mục gốc SillyTavern. Ví dụ dưới đây áp dụng cho người dùng mặc định đã hỗ trợ Neon và Carbon; với thư mục cài đặt hoặc tệp patch khác, hãy thay đổi đường dẫn tương ứng.

```sh
git apply --check --ignore-space-change data/default-user/extensions/PuppyTokenGrill/vertex-h-upgrade.patch
git apply --ignore-space-change data/default-user/extensions/PuppyTokenGrill/vertex-h-upgrade.patch
```

Chỉ chạy lệnh thứ hai khi lệnh kiểm tra đầu tiên thành công. Nếu kiểm tra thất bại, hãy đối chiếu lại phiên bản SillyTavern, đường dẫn cài đặt và patch đang có. Sau khi áp dụng thì khởi động lại SillyTavern. Khi hoàn tác, dùng đúng tệp đó, chạy kiểm tra trước bằng `git apply -R --check --ignore-space-change` kèm đường dẫn tệp, đạt rồi mới bỏ `--check` để thực thi và khởi động lại.

Patch chỉ xử lý các yêu cầu Vertex có gắn cờ của Cún. ID model gốc là `gemini-4-neon`, `gemini-4-carbon`, `gemini-4-hydrogen` và `gemini-helium`. Chỉ Helium hỗ trợ MINIMAL, ba dòng còn lại dùng LOW.

Gỡ patch gộp sẽ khôi phục tệp gốc chính thức, đồng thời gỡ bỏ patch của cả hai kênh. Nếu muốn khôi phục patch Vertex trước khi nâng cấp, hãy tải bản sao lưu lần trước về trước khi gỡ.
