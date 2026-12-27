# Cún Nướng Token · Puppy ThinkLess 2.9.2

Điều chỉnh mức Native Thinking của Gemini ngay trong SillyTavern, xem thời gian chờ chữ đầu chính văn (TTFT), lượng thinking tokens và số chữ chuỗi suy luận (CoT) của preset. Hỗ trợ Neon, Carbon, Hydrogen và Helium, dùng tốt cùng Vertex AI, OpenAI, API tương thích tùy chỉnh (Custom) và OpenRouter.

## Cài đặt và cập nhật

Trong SillyTavern, vào "Extensions → Install Extension" (Tiện ích mở rộng → Cài đặt tiện ích mở rộng), dán đường dẫn bên dưới, cài xong thì tải lại trang và bấm vào bong bóng nổi chú Cún.

```text
https://github.com/Despolca/PuppyTokenGrill.git
```

Nếu cài thủ công, đặt thư mục chứa `manifest.json` vào thư mục `extensions` của người dùng hiện tại. Chỉ chọn một trong hai cách để tránh tải trùng lặp.

**Người dùng cũ** — Vào "Extensions → Manage Extensions" tìm Puppy ThinkLess, cập nhật rồi tải lại SillyTavern. Người dùng nhánh beta muốn quay về bản chính thức hãy chọn nhánh `main`. Thiết lập cũ và lịch sử thống kê vẫn được giữ nguyên, không cần cài lại patch.

**Patch chuyển tiếp** — SillyTavern 1.20.0 và 1.20.1 dùng chuyển tiếp Native. Người dùng bản 1.13.0 đến 1.19.1 có thể xem [Hướng dẫn cài đặt và gỡ patch chuyển tiếp](VERTEX.md). TauriTavern không cần cài patch này.

## Bắt đầu nhanh

1. Bấm vào bong bóng nổi chú Cún, chọn chế độ ở mục "Kiểm soát suy luận". Mặc định là "Ép nhẹ"; muốn đặt mục tiêu mềm (soft target) cho thinking tokens thì chọn "Ép mạnh".
2. Bật "Đọc thống kê usage" rồi gửi thử một tin nhắn bình thường. Khi phản hồi kết thúc, mở rộng mục "Thời gian lượt này" để xem Chiến báo của cún.
3. Bấm "Lịch sử" để xem lại thống kê 50 lượt gần nhất, hoặc vào "So sánh" trong "Lịch sử tạo" để đối chiếu hiệu quả giữa các thiết lập khác nhau.

## Cập nhật mới nhất · 2.9.1 đến 2.9.2

### 🐶 Tối ưu Chiến báo của cún

Chiến báo sẽ đánh dấu thời gian chờ nghi vấn PVP, lượng Native Thinking và mức độ đạt chuẩn chuỗi suy luận (CoT) của preset. 8 mẫu ảnh đại diện Cún con giữ nguyên nền trong suốt và hiển thị trọn vẹn theo đúng tỷ lệ gốc.

Nếu giây thứ 82 mới nhận được response header và giây thứ 83 bắt đầu ra chữ, bạn có thể sẽ thấy chiến báo kiểu như sau:

> Trận này nghi vấn đánh PVP hết 82 giây, sau đó chỉ mất 1 giây là ra chữ ngay!

PVP được ước đoán dựa trên thời gian chờ, còn Native Thinking có đạt chuẩn hay không thì căn cứ vào usage do API trả về.

### 🔧 Tương thích TauriTavern (TT)

Hỗ trợ thống kê cả streaming lẫn non-streaming cho chat thường trên TauriTavern. Nếu không đọc được gói trả về từ API, Cún sẽ dựa vào phần chính văn SillyTavern nhận được để ghi nhận thời gian và số chữ cục bộ, còn thinking tokens hiển thị "—".

### 🧩 Tối ưu tương thích extension

Khắc phục lỗi thống kê thinking và thời gian có thể bị kẹt ở trạng thái "Chờ yêu cầu" khi request thử lại (retry) hoặc bị nền xử lý tiếp quản. Trong cùng một lượt thử lại, chỉ ghi nhận phản hồi cuối cùng trả về cho SillyTavern. Tóm tắt chạy nền và yêu cầu từ API phụ độc lập không bị tính vào thống kê chính văn.

### 📢 Thông báo cập nhật phiên bản

Cún kiểm tra nhánh hiện tại tối đa mỗi ngày một lần. Khi phát hiện phiên bản mới, bấm "Mở Manage Extensions", tìm Puppy ThinkLess rồi bấm cập nhật. Sau khi tải lại SillyTavern sẽ hiện nội dung cập nhật một lần; bạn có thể tắt nhắc nhở tại "Cài đặt khác → Thông báo cập nhật phiên bản".

## Chọn chế độ

| Chế độ | `reasoning_effort` ở Chế độ chuẩn | Prompt bổ sung |
| --- | --- | --- |
| Tắt | Giữ nguyên thiết lập gốc | Không |
| Ép bằng tham số | low | Không |
| Ép nhẹ (mặc định) | low | Tùy theo mức bảo vệ |
| Chỉ bảo vệ preset | Giữ nguyên thiết lập gốc | Tùy theo mức bảo vệ |
| Ép mạnh | low | Có |
| Ép bằng prompt | Giữ nguyên thiết lập gốc | Có |
| Sáng tác trực tiếp | low | Có, không đặt mục tiêu mềm dạng số |

Nếu chú trọng các đoạn hiển thị của preset, bạn có thể dùng "Ép nhẹ" làm mốc chuẩn trước, rồi thử "Ép mạnh" hoặc "Sáng tác trực tiếp". Mục tiêu mềm có thể chọn 0, 128, 256 hoặc nhập số nguyên từ 0 đến 8192. Prompt chỉ được thêm vào bản sao tin nhắn hệ thống của lượt gửi đó, preset gốc sẽ không bị lưu đè hay thay đổi.

Suy luận nội bộ Native của model khác với các đoạn tóm tắt, ghi chú và chính văn hiển thị mà preset yêu cầu viết ra trong phản hồi. Extension không chặn hay cắt bớt các đoạn đó, không trích xuất suy luận ẩn của model, cũng không thay đổi trình phân tích suy luận (reasoning parser), regex hay thiết lập thu gọn của SillyTavern. Model có sinh đủ theo yêu cầu hay giao diện có hiển thị trọn vẹn không còn tùy thuộc vào model, upstream và cài đặt cục bộ. Nếu thấy thiếu đoạn, hãy thử "Ép nhẹ" trước, sau đó kiểm tra giới hạn xuất (max tokens), thẻ suy luận và regex hiển thị.

## Tính năng bảng điều khiển

- **Kiểm soát suy luận**: Bấm cả dòng để vào danh sách chọn riêng, hỗ trợ Ép bằng tham số, Ép nhẹ, Ép mạnh, Sáng tác trực tiếp, Ép bằng prompt, Chỉ bảo vệ preset và Tắt. Bấm Quay lại hoặc Esc để hủy chọn.
- **Cách chèn tham số**: Với API tương thích OpenAI, khuyên dùng "Chế độ chuẩn" sử dụng `reasoning_effort`. Nếu trung gian hỗ trợ tham số Google, có thể chọn "Chế độ Google" để yêu cầu low và tắt tóm tắt suy luận qua `extra_body.google.thinking_config`. Extension mỗi lần chỉ chèn một bộ tham số hạ mức. Khi dùng Vertex AI, mục này tự động hiển thị và khóa ở "Vertex Native" (SillyTavern bản cũ vẫn cần hỗ trợ từ backend). Bảng điều khiển chỉ xác nhận yêu cầu cục bộ, không đảm bảo trung gian có thực thi đúng yêu cầu hay không.
- **Kiểm tra preset**: Quét trong tin nhắn hệ thống và developer các cách diễn đạt như tự kiểm tra nhiều vòng, lập kế hoạch lặp lại, so sánh nhiều phương án, rà soát toàn bộ lịch sử và lập kế hoạch nội bộ. Chỉ đưa ra cảnh báo, không sửa xóa chỉ dẫn gốc. Kết quả chỉ phản ánh văn bản SillyTavern gửi đi ở lượt đó, có thể báo nhầm hoặc bỏ sót.
- **Chẩn đoán thời gian**: Bấm "Thời gian lượt này" để xem các mốc gửi yêu cầu, nhận response header, gói dữ liệu đầu tiên, đoạn suy luận đầu tiên, chữ đầu chính văn và thời điểm chính văn hiện trên SillyTavern. Các mốc đều tính từ lúc trình duyệt phát yêu cầu; heartbeat mạng có thể đến sớm hơn chính văn. Mốc cuối được ước lượng từ lần cập nhật đầu tiên của vùng chính văn SillyTavern gắn với lượt này, chỉ hỗ trợ các phản hồi liên kết được với trình xử lý stream. Giai đoạn không đo được hiển thị "—".
- **So sánh (So sánh phương án)**: Vào "Lịch sử tạo → So sánh" để xem dữ liệu từ bản 2.0 trở lên trong 50 bản ghi gần nhất của trình duyệt hiện tại. Nhóm theo dòng model, kênh tham số, chế độ, mục tiêu mềm, trạng thái streaming, mức bảo vệ và mục tiêu độ dài preset. Thời gian chữ đầu và thinking tokens lấy trung vị của các mẫu đã hoàn tất có dữ liệu thực (không tính giá trị ước lượng). Tỷ lệ đạt chuẩn preset lấy mẫu số là các bản ghi có bật bảo vệ và mục tiêu > 0; chỉ tính là đạt khi hoàn tất bình thường, thẻ chỉ định đóng đủ và đạt số chữ mục tiêu. Các bí danh model, trung gian khác nhau và preset khác nhau có thể gộp chung nhóm, nên hãy cố gắng giữ điều kiện thử nghiệm đồng nhất. Tính năng này không phát thêm yêu cầu nào.

### Kiểm tra route model

Bật "Đọc thống kê usage" rồi chat bình thường, xem kết quả kiểm tra lượt này ngay bên dưới mục "Lượng suy nghĩ".

- **Khớp dòng model** — Dòng Gemini yêu cầu khớp với dòng API trả về. Trung gian vẫn có thể trả lại nguyên tên bạn đã yêu cầu, nên không thể chỉ dựa vào đây để chắc chắn upstream thực sự chạy đúng model đó.
- **ID model trả về thay đổi / ID model không khớp** — Ví dụ yêu cầu Carbon, lúc đầu báo Carbon nhưng gói kết thúc lại báo 3.1 Flash Lite. Chiến báo sẽ ưu tiên nhắc nhở và tạm dừng chấm điểm lượt đó. Dù phát hiện sai lệch, cũng không thể chỉ dựa vào ID để kết luận có bị hạ cấp hay nguyên nhân cụ thể.
- **Chờ xác nhận route** — API thiếu thông tin model nhận diện được, yêu cầu dùng bí danh lạ hoặc phản hồi chưa hoàn tất bình thường. Một số phiên bản SillyTavern sẽ lược bỏ phiên bản model trong phản hồi Vertex non-streaming.

Trình kiểm tra chỉ đọc dữ liệu phản hồi có sẵn của chính văn lượt này: mỗi gói dữ liệu ưu tiên xem `modelVersion` hoặc `model_version`, tiếp đến là `model`. So sánh theo các dòng Gemini phổ biến, bỏ qua tiền tố kênh và hậu tố ngày tháng. Lịch sử gần đây và chẩn đoán sao chép chỉ lưu tên dòng model đã nhận diện và nguồn trường dữ liệu, không lưu ID thô trả về. Không gửi thêm yêu cầu, không tự thử lại hay tự đổi model.

### Độ dài và tính toàn vẹn của preset

Bấm "Nhận diện thẻ" bên dưới "Bảo vệ mục hiển thị preset" để vào trang chọn riêng. Mặc định là tự động nhận diện, hoặc bạn có thể tự chỉ định thẻ thủ công.

- **Tự động nhận diện**: Trước mỗi lần gửi sẽ tìm các mục ghi chép sáng tác, phân tích cốt truyện hiển thị trong chỉ dẫn hệ thống và developer, sau khi nhận phản hồi hiển thị sẽ đối chiếu thẻ thực tế. Không quét lịch sử tin nhắn người dùng và trợ lý để đoán thẻ, cũng không tính tóm tắt suy luận tách riêng. Khi preset không có thẻ ứng viên, chỉ khớp các tên phổ biến rõ đặc trưng như `story-record`, `ghi-chep-sang-tac`. Khi không chắc chắn sẽ hiển thị "Chưa nhận diện", không lấy toàn bộ chính văn thay thế.
- **Chỉ định thủ công**: Bấm vào ứng viên để cố định, hoặc nhập tên thẻ rồi bấm "Lưu & dùng". Hỗ trợ nhập `story-record` hoặc `<story-record>`, tối đa 48 ký tự. Thẻ chỉ định thủ công được giữ nguyên khi đổi preset; chuyển lại tự động sẽ khôi phục nhận diện từng lượt. Lựa chọn có hiệu lực từ lượt yêu cầu tiếp theo, không tính lại bản ghi cũ.
- **Nhiều ứng viên**: Nếu phản hồi chỉ khớp một ứng viên, hệ thống tự đối chiếu đoạn đó. Nếu khớp nhiều ứng viên khác nhau, đánh dấu là "Khớp nhiều thẻ" và không cộng gộp số chữ — nên chỉ định thủ công. Tự động nhận diện dựa trên quy tắc từ khóa và thẻ, mẫu preset phức tạp có thể sót hoặc nhầm.

Khi cùng một thẻ xuất ra nhiều đoạn rời nhau, hệ thống cộng tổng chữ cái, chữ Hán và chữ số của các đoạn đó, không tính chính văn xen giữa, dấu câu và tên thẻ. Nếu xuất hiện ứng viên khác nhau, lồng thẻ bất thường hoặc đoạn cuối chưa đóng thẻ thì không tính là đạt chuẩn. Đặt mục tiêu trên bảng về 0 sẽ không chèn thêm yêu cầu số chữ. Hỗ trợ nhận diện yêu cầu tách dòng liền kề, các cách viết tối thiểu và khoảng chữ (như "3000~4000 chữ" hay tiếng Trung tương đương). Nếu mức tối thiểu của preset cao hơn sẽ tự nâng mục tiêu; nếu có khoảng rõ ràng sẽ giới hạn mục tiêu trong khoảng đó. Nếu phát hiện cận trên và cận dưới mâu thuẫn nhau, lượt đó sẽ không chèn số chữ. Preset phức tạp có thể nhận diện nhầm, nên xem mục "Yêu cầu lượt này" để đối chiếu. Tổng số chữ đạt chuẩn không chứng minh từng đoạn nhỏ đều đạt yêu cầu riêng lẻ.

### Đổi chế độ và thời gian chữ đầu (TTFT)

"Kiểm soát suy luận" và "Cách chèn tham số" được ghi nhớ riêng biệt. Khi muốn test lại phương án cũ, hãy đối chiếu đồng thời cả hai mục, mục tiêu mềm và preset. Yêu cầu đã phát đi sẽ không đổi theo thiết lập mới. Mở "Thời gian lượt này" để kiểm tra tổ hợp đã gửi tới SillyTavern ở lượt đó. Tắt extension hoặc tắt thống kê sẽ dừng theo dõi trên bảng. Thời gian chữ đầu bao gồm cả thời gian chờ trước khi ra chữ, không thể chỉ nhìn con số này để khẳng định lượng thinking ở upstream hay mức độ thực thi của trung gian.

Mức bảo vệ và mức Native Thinking được lưu tách biệt. Extension không hạ giới hạn xuất (max tokens) và không tự gửi lại khi thiếu chữ. Số chữ và thẻ chỉ xác minh mặt hình thức, không đảm bảo model viết đủ tình tiết, tuân thủ mọi quy tắc hay tránh bị upstream cắt ngang.

Bạn có thể dùng Node.js 22.18 trở lên chạy `node tests/release.mjs` để kiểm thử mô phỏng cục bộ mà không cần khóa API.

## Cách so sánh hiệu quả bảo vệ

1. Giữ cố định model, preset và cùng một câu đầu vào, bật "Bảo vệ mục hiển thị preset" và kiểm tra "Nhận diện thẻ" đã chọn đúng chưa.
2. Chọn "Chỉ bảo vệ preset + Chỉ thống kê" để giữ nguyên thiết lập thinking gốc và không thêm yêu cầu độ dài. Sau đó thử "Chỉ bảo vệ preset + Tăng cường" để quan sát đoạn hiển thị có viết đầy đủ hơn không.
3. Giữ nguyên mức bảo vệ đó, chuyển sang "Ép nhẹ" để thử LOW, rồi dùng "Ép mạnh" để thử LOW kèm mục tiêu mềm. Mở "Lịch sử tạo → So sánh" để so sánh tỷ lệ đạt chuẩn preset, thời gian chữ đầu và lượng thinking API báo về. Mỗi lượt tạo thực tế đều tiêu hao hạn mức API của bạn.

"Tiêu chuẩn" nhắc giữ lại mục hiển thị, độ dài và định dạng. "Tăng cường" nhắc thêm việc triển khai từng đoạn, tránh gộp hoặc lược bỏ. "Chỉ thống kê" chỉ đối chiếu, không chèn thêm chỉ dẫn độ dài.

## Bong bóng nổi

- Bấm vào chú Cún để mở bảng điều khiển, nhấn giữ kéo để đổi vị trí. Vị trí được lưu theo tỷ lệ màn hình trên trình duyệt hiện tại. Trên màn hình hẹp, bảng sẽ căn giữa; khi thu gọn, chú Cún sẽ hiện lại.
- Bấm biểu tượng ghim để cố định bảng, tiện theo dõi usage trong lúc chat. Khi không ghim, bấm ra ngoài bảng là tự thu gọn; cũng có thể bấm nút đóng góc trên bên phải hoặc nhấn Esc.
- Khi thanh trạng thái (viên thuốc) mở rộng, chấm tròn màu xám là đang chờ, vàng là đang nghĩ, hồng là đang xuất, xanh lá là hoàn tất, đỏ cam là tạm dừng, vượt mục tiêu hoặc bất thường. Xem thống kê chi tiết trong bảng điều khiển.
- Trong "Extensions → Puppy ThinkLess" có thể ẩn bong bóng nổi, mở bảng hoặc đặt lại vị trí. Trong "Cài đặt khác" có thể chỉnh tùy chọn thống kê và tên model tùy chỉnh.

### Thanh trạng thái bong bóng (Live Capsule)

Bổ sung viên thuốc trực tiếp 2 dòng, mặc định bật. Có thể tắt riêng trong bảng Cún tại "Cài đặt khác → Thanh trạng thái bong bóng", tùy chọn lưu trên trình duyệt hiện tại. Yêu cầu bật "Đọc thống kê usage" và chọn chế độ khác "Tắt". Khi mở bảng lớn, viên thuốc sẽ nhường chỗ và hiện lại sau khi đóng bảng. Sau khi kết thúc 5 giây sẽ tự thu gọn.

- Dòng 1 hiển thị trạng thái và tổng thời gian. Sau khi chính văn stream bắt đầu, nếu 10 giây liên tiếp không có đoạn mới hoặc tiến triển xuất chữ, dòng này chuyển sang hiển thị thời gian tạm dừng và tự chuyển lại khi tiếp tục ra chữ. Không báo tạm dừng khi đang chờ chữ đầu hoặc đang suy nghĩ riêng. Nếu không liên kết được với trình xử lý stream của SillyTavern lượt này, chỉ phán đoán theo gói trả về. Riêng thông báo tạm dừng sẽ không tự phát yêu cầu; công tắc "Tự viết tiếp sau 10 giây" vẫn mặc định tắt.
- Dòng 2 hiển thị ước lượng đoạn suy luận hoặc usage từ API lúc đang nghĩ; sau khi chính văn bắt đầu sẽ hiện thời gian chữ đầu và tổng xuất ước lượng tích lũy. Thời gian chữ đầu tính theo lúc trình duyệt nhận đoạn chính văn. Yêu cầu non-streaming không có dữ liệu chữ đầu trực tiếp.
- `≈` là ước lượng thô cục bộ, `T` là token, `k` là nghìn. Ước lượng xuất bao gồm cả đoạn preset và thẻ trong kênh chính văn, không tính đoạn suy luận riêng. Khi kết thúc sẽ ưu tiên hiển thị tổng xuất từ API hoặc candidate usage của Vertex (cách tính có thể khác nhau). Khi không có usage trả về sẽ giữ ước lượng; không có dữ liệu thì hiện "—".

### Cún lẩm bẩm

Mở bảng Cún, vào "Cài đặt khác → Thanh trạng thái bong bóng" để tìm mục "Cún lẩm bẩm". Mặc định bật ở mức "Vừa phải". Tắt Cún lẩm bẩm thì viên thuốc vẫn hiển thị dữ liệu trực tiếp bình thường.

Trong lúc tạo phản hồi, viên thuốc thi thoảng chuyển thành câu thoại 2 dòng căn giữa của chú Cún. Mỗi lần dừng khoảng 3 giây rồi quay lại thống kê mới nhất và đếm ngẫu nhiên lại. Các trạng thái tạm dừng, báo lỗi, chuyển sang viết tiếp, chốt luồng và hoàn tất luôn được ưu tiên hiển thị. Khi mở bảng lớn hoặc rời khỏi tab hiện tại, vòng phát sẽ tạm dừng.

| Tần suất | Thời gian hiển thị thống kê giữa hai lần lẩm bẩm |
| --- | --- |
| Thỉnh thoảng | 35–60 giây |
| Vừa phải | 15–35 giây |
| Lắm lời | 8–15 giây |

Tích hợp sẵn 300 câu, xáo trộn ngẫu nhiên, phát hết một vòng mới xáo lại. Bấm "Tự viết" để thêm câu thoại tùy chỉnh: mỗi dòng một câu, dùng `/` ngăn cách hai vế trên dưới, mỗi vế tối đa 28 ký tự, ví dụ `Cún đang cố hết sức/kiếm hộp pate hôm nay`. Thay đổi số lượng câu sẽ tự xáo trộn lại. Xóa trống ô nhập để khôi phục bộ câu mặc định.

Cún lẩm bẩm chỉ hiển thị cục bộ trên trình duyệt; thiết lập, câu tự viết và tiến độ rút câu được lưu theo trang SillyTavern của trình duyệt hiện tại. Không gửi lên model, không ghi vào lịch sử chat và không tốn thêm token.

## Thống kê Native Thinking

- "Thực tế / Mục tiêu mềm" so sánh lượng Native Thinking tokens lượt này báo về với mục tiêu mềm đã gửi. Khi mục tiêu bằng 0 sẽ ẩn thanh tỷ lệ. Thanh ngang biểu thị tỷ lệ usage đã trả về so với mục tiêu; khi vượt mục tiêu, thanh chạm trần còn con số vẫn tiếp tục hiển thị. "Ép nhẹ" không có mục tiêu dạng số.
- "Chờ chữ đầu chính văn" sẽ đếm liên tục. Chỉ khi API gửi về đoạn suy luận tách riêng mới hiện "Đã nhận đoạn suy luận". Sau khi chính văn bắt đầu sẽ hiện "Đang xuất chính văn". Nếu yêu cầu stream đứng yên 10 giây liên tiếp không có nội dung mới, sẽ hiện số giây tạm dừng.
- Cả ba mốc thời gian đều tính từ lúc phát yêu cầu. Khi không có đoạn suy luận trả về riêng, mục đoạn suy luận đầu tiên hiện "—". Yêu cầu non-streaming chỉ thống kê tổng thời gian. Hàng đợi, mạng và bộ đệm trung gian đều có thể làm tăng thời gian chờ.
- Đánh giá đạt chuẩn Native Thinking chỉ dùng số đếm do API báo về. Nhiều trung gian chỉ trả usage ở khung dữ liệu cuối cùng. Nếu chưa nhận được, hãy thử bật "Cài đặt khác → Kèm thống kê usage khi streaming" rồi tạo lại. Khi gặp giới hạn xuất, bị dừng hoặc lỗi, bảng sẽ nhắc nhở; extension không cắt ngang phản hồi vì vượt mục tiêu mềm.
- Bảng điều khiển đã bỏ phần xem trước prompt. Nhắc nhở định dạng preset vẫn có thể bật tắt riêng.

## Cách xác nhận hiệu quả

- Mặc định quan sát cục bộ bản sao phản hồi của yêu cầu khớp, hiển thị lượng thinking gần nhất, tổng xuất và thời gian chờ chữ đầu stream. Tổng xuất có thể bao gồm cả thinking, không nên coi là số chữ chính văn. Chỉ khi API báo rõ bằng 0 mới hiển thị số 0.
- Nếu API stream thiếu thống kê, có thể bật "Kèm thống kê usage khi streaming". Nếu gặp lỗi tham số thì tắt mục này trước. Nếu trung gian từ chối `reasoning_effort`, hãy chọn "Ép bằng prompt". Trung gian cũng có thể âm thầm bỏ qua tham số.
- Dòng "Đã đặt low" trên bảng cho biết đã ghi vào yêu cầu của SillyTavern, không chứng minh được trung gian có thực thi hay không. Nên dùng cùng một đầu vào thử tắt và bật mỗi bên vài lần để so sánh lượng thinking, thời gian chữ đầu và độ đầy đủ của đoạn hiển thị. Extension không tự thử lại hay gọi thêm model.
- Trong "Cài đặt khác" có thể nhập thêm một ID model đầy đủ. OpenAI và Custom trên SillyTavern bản mới dùng body bổ sung riêng. Khi gặp thiết lập thinking xung đột hoặc quy tắc loại trừ, hệ thống sẽ bỏ qua bước hạ mức.

[Tham số Thinking của Google](https://aistudio.google.com/docs/thinking) · [Ánh xạ tương thích OpenAI](https://aistudio.google.com/docs/openai)

[Bảng mức model của Google](https://docs.cloud.google.com/gemini/platform/models/gemini/choosing-a-model) ghi rõ mức thấp nhất của Neon và Carbon đều là LOW. Mục tiêu mềm không phải cam kết cứng. Hạ giới hạn tổng xuất có thể làm đứt chính văn; extension không chỉnh sửa `max_tokens` hay `max_completion_tokens`.

## Vertex AI

Chọn API Google Vertex AI trong SillyTavern, dùng ID model đầy đủ `gemini-4-neon` hoặc `gemini-4-carbon`. Giữ nguyên cấu hình xác thực và khu vực (region) của SillyTavern. Extension xử lý được đoạn stream Native và usage trả về từ Vertex. Candidate output và thinking usage hiển thị riêng. Vertex không dùng `stream_options` của OpenAI.

Backend SillyTavern 1.19.0 chỉ chuyển tiếp cấu hình thinking cho một số dòng cũ, và phản hồi non-streaming mặc định làm rơi usage. Khi chưa tương thích, bạn có thể dùng mục tiêu mềm và thống kê stream; "Yêu cầu LOW" chỉ biểu thị client đã đề nghị. [Tài liệu Neon của Google](https://docs.cloud.google.com/gemini/platform/models/guides/gemini-4-neon) liệt kê đầy đủ các mức hỗ trợ.

### Patch backend SillyTavern tùy chọn

Phạm vi áp dụng cho SillyTavern bản cũ, lệnh cài đặt, sao lưu và cách gỡ vui lòng xem tại [Hướng dẫn patch chuyển tiếp](VERTEX.md).

## Quyền riêng tư và tương thích

Extension lưu tùy chọn bảng điều khiển theo SillyTavern. Mô-đun thống kê chỉ đọc cục bộ bản sao phản hồi khớp ngay trên trang, khi cần sẽ đối chiếu số chữ và thời gian từ phản hồi hiện tại, chỉ lưu lịch sử thống kê trên trình duyệt máy này, không lưu nội dung hội thoại, không đọc khóa API và không tải dữ liệu lên trang khác. Khi tắt chế độ extension, các yêu cầu tiếp theo giữ nguyên như cũ.

## Lịch sử cập nhật

<details>
<summary>Mở rộng xem lịch sử cập nhật các phiên bản</summary>

### 2.9.1 Chính thức · Sửa lỗi thống kê chính văn và nhắc cập nhật

Khắc phục lỗi thống kê chính văn có thể kẹt ở "Chờ yêu cầu" khi request thử lại hoặc bị nền tiếp quản, bổ sung thông báo cập nhật phiên bản.

### 2.9.0 Chính thức · Miễn patch cho SillyTavern mới và kiểm tra route model

Chỉ cần cập nhật extension và tải lại SillyTavern. Người dùng beta vui lòng chuyển lại nhánh `main`. Thiết lập cũ và thống kê cục bộ được giữ nguyên.

- **SillyTavern 1.20.0, 1.20.1** — Khi nhận diện tính năng tham số mới, Vertex AI, OpenAI và Custom tự động dùng chuyển tiếp Native, ẩn lối vào patch và ngừng gửi cờ patch. "Đã ghi tham số" chỉ xác nhận lượt yêu cầu có chứa mức đó, trung gian hoặc model vẫn có thể bỏ qua.
- **SillyTavern 1.13.0 đến 1.19.1** — Giữ lại [patch chuyển tiếp tùy chọn](VERTEX.md). Trước khi nâng cấp SillyTavern, nếu cần gỡ hãy thao tác từ bảng cũ. Cập nhật extension không tự sửa tệp backend.

### 2.8.8 Chính thức · Chỉ theo dõi chính văn chat

Cún chỉ xử lý phản hồi thường, tạo lại (regenerate), lướt tạo mới (swipe) và viết tiếp (continue) của SillyTavern. Tóm tắt nền, yêu cầu im lặng, viết hộ tin nhắn người dùng và yêu cầu từ API phụ độc lập vẫn gửi bình thường; Cún bỏ qua việc chèn tham số và prompt, cũng không tính vào bảng, lịch sử hay chiến báo. Dù API phụ và chính văn dùng chung một model, hệ thống vẫn phân biệt riêng.

Cập nhật extension và tải lại SillyTavern là dùng ngay, không cần cài lại patch chuyển tiếp. Lịch sử cũ được giữ nguyên.

### 2.8.7 Chính thức · Chiến báo của cún

Thêm Chiến báo của cún, 8 mẫu ảnh đại diện Cún con và công tắc bật tắt chiến báo. Có thể xem lại chiến báo từng lượt trong Lịch sử gần đây.

### 2.1.1 Chính thức · Cún Nướng Token

Cập nhật tên hiển thị extension, thêm huy hiệu xiên nướng trên bảng; trên màn hình hẹp chú Cún tự thu phóng theo không gian sẵn có. Địa chỉ cài đặt giữ nguyên, thiết lập và bản ghi cũ vẫn bảo toàn.

### 2.1.0 Chính thức · Bảo vệ độ dài độc lập

Bổ sung chế độ "Chỉ bảo vệ preset" và 3 mức bảo vệ. Hỗ trợ nhận diện yêu cầu số chữ tách dòng, chữ số và khoảng chữ. Cộng dồn số chữ khi cùng một thẻ xuất nhiều đoạn; có thể so sánh theo mức bảo vệ trong "Lịch sử tạo → So sánh".

Chờ phản hồi hiện tại kết thúc, vào "Extensions → Manage Extensions" tìm Puppy ThinkLess, kiểm tra cập nhật rồi tải lại. Người dùng nhánh thử nghiệm chuyển lại nhánh `main` trước. Bản chính thức ưu tiên dùng lại thiết lập, tùy chọn bong bóng nổi và lịch sử của bản chính thức cũ; bản ghi thử nghiệm giữ tách riêng. Nếu chỉ có thiết lập bản thử nghiệm, hệ thống sẽ sao chép thiết lập và tắt tự viết tiếp.

**Lưu ý nâng cấp** — Khi nâng cấp từ 2.0.x, người dùng trước đó chọn "Ép nhẹ" sẽ giữ mức "Chỉ thống kê" để tiếp tục chỉ yêu cầu LOW. Các chế độ cũ khác và cài đặt mới mặc định chọn "Tiêu chuẩn". Công tắc bảo vệ đang tắt sẽ tiếp tục tắt. Lựa chọn mức bảo vệ của bản 2.1 được giữ nguyên. Sau đó khi đổi chế độ suy nghĩ, mức bảo vệ được ghi nhớ độc lập.

### 2.0.1 Sửa lỗi thống kê stream

- Khi SillyTavern liên kết được phản hồi stream hiện tại, Cún ưu tiên theo dõi phản hồi này. Từ bản 2.8.8, yêu cầu nền độc lập cũng bỏ qua chèn tham số và prompt.
- Tương thích phản hồi stream bị gắn nhầm nhãn JSON, sự kiện nhiều dòng và dữ liệu chia mảnh. Khi đọc thống kê bị gián đoạn mà SillyTavern vẫn đang ra chữ, viên thuốc hiển thị theo tiến độ của SillyTavern. Khi SillyTavern kết thúc bình thường sẽ đối chiếu lại số chữ preset từ phản hồi đó.
- "SillyTavern ra chữ khoảng" là thời gian quan sát cục bộ, không tính vào so sánh thời gian chữ đầu của API. Lượng thinking không lấy được giữ "—". Chỉ dựa vào quan sát cục bộ sẽ không kích hoạt tự viết tiếp và không lưu chính văn.
- Tham số hạ mức và prompt trong yêu cầu được đối chiếu tách biệt; thiếu xác nhận mục nào sẽ nhắc riêng mục đó. Logic mức thinking, prompt và chuyển tiếp Vertex giữ nguyên.

### v1.6.0 Cún lẩm bẩm

Thêm tùy chọn tần suất lẩm bẩm và câu thoại tự viết.

### v1.5.1 Cập nhật

Đầu viên thuốc sát chú Cún đổi sang nối phẳng, hai dòng căn trái phải tách biệt, bỏ dấu chấm ngăn cách sau thời gian chữ đầu. Phát hiện tạm dừng đồng thời tham khảo cả gói API và tiến độ stream của SillyTavern, giảm báo nhầm khi bộ đệm trả theo đợt.

### v1.5.0 Thanh trạng thái bong bóng

Bổ sung hiển thị trạng thái, bộ đếm thời gian và usage trực tiếp bên cạnh bong bóng nổi.

### v1.4.0 Cập nhật

- Thêm Gemini 4 Carbon. Chỉ cần chọn ID model thực tế mà trung gian cung cấp, extension tự nhận diện `gemini-4-carbon`, `pg-gemini-4-carbon`, `google/gemini-4-carbon` và `4carbon`. Bí danh khác có thể điền vào "Cài đặt khác → Model ID bổ sung". Extension không sửa đổi ID model.
- Neon và Carbon dùng chung thiết lập bảng điều khiển. Cả hai đều hỗ trợ hạ thinking, nhắc độ dài preset, thống kê và tùy chọn tự viết tiếp khi tạm dừng. Bản ghi mới ghi rõ dòng model nhận diện được, bản ghi cũ giữ nguyên.
- API tương thích OpenAI tùy chỉnh chỉ cần cập nhật trực tiếp extension. Trang đang dùng patch Vertex cũ vui lòng tham khảo [Hướng dẫn nâng cấp patch](VERTEX.md).

### v1.3.1 Cập nhật

Người dùng cài qua địa chỉ kho mã nguồn vào "Extensions → Manage Extensions" tìm Puppy ThinkLess, bấm cập nhật rồi tải lại. Từ bản 1.3.0 đã bật cờ `auto_update`, thời điểm kiểm tra và cập nhật thực tế tùy theo thiết lập SillyTavern. Bản cài từ tệp ZIP không có lịch sử cập nhật Git.

- Mở bảng Cún, kéo thanh trượt tại "Cài đặt khác → Kích thước bong bóng", chú Cún bên cạnh sẽ xem trước đúng kích thước thực. Mặc định 44 px, chỉnh được 28–80 px. Kích thước lưu theo trình duyệt. "Khôi phục mặc định" chỉ đặt lại kích thước; "Đặt lại vị trí" giữ nguyên kích thước đã chọn.
- Thống kê thinking tương thích thêm nhiều trường dữ liệu và chuỗi số của trung gian. Khi nhận được mục chi tiết từ API sẽ ưu tiên hiển thị giá trị thực đo, kể cả số 0 trả về rõ ràng. Khi thiếu mục chi tiết nhưng có đoạn suy luận đọc được, hiển thị "≈" và "Chỉ ước lượng từ đoạn trả về". Lịch sử cũng phân biệt rõ ước lượng và thực đo.
- Ước lượng chỉ tính phần văn bản suy luận hoặc tóm tắt trả về, ước chừng 4 ký tự ASCII ≈ 1 token và mỗi ký tự khác ≈ 1 token. Tóm tắt có thể ngắn hơn suy nghĩ thực tế rất nhiều, không dùng để chấm đạt chuẩn hay tính phí. Không có đoạn đọc được thì hiện "—". Không suy ngược lượng thinking từ tổng xuất, thời gian chữ đầu hay chính văn preset, cũng không tính bù bản ghi cũ.

### v1.3.0 Cập nhật

- **Mức nhanh** gồm 0, 128, 256. Người dùng cũ chọn 32 hoặc 64 khi vào bản mới lần đầu sẽ chuyển sang 0, các mức khác giữ nguyên. Mức 0 chỉ đề nghị cố gắng bỏ qua suy luận Native, API vẫn dùng mức thấp nhất nó hỗ trợ nên thực tế có thể cao hơn. Usage không trả về hiển thị "—".
- **Độ dài preset** chỉnh được dưới mục "Bảo vệ mục hiển thị preset", mục tiêu mặc định là 1500 chữ. Bật lên sẽ tự đối chiếu thẻ hiển thị và số chữ. "Ép mạnh", "Ép bằng prompt" và "Sáng tác trực tiếp" sẽ chèn thêm yêu cầu giữ đoạn. Chi tiết xem mục "Độ dài và tính toàn vẹn của preset" ở trên.
- **Lịch sử** mặc định giữ 50 lượt yêu cầu khớp gần nhất trên cùng trình duyệt và cùng trang SillyTavern. Bấm "Lịch sử" để xem, xóa từng dòng hoặc bấm liên tiếp hai lần để xóa sạch. Bản ghi gồm thời gian, loại kênh, chế độ, mục tiêu, usage, số chữ preset, thời gian và trạng thái. Người dùng chung trình duyệt và trang SillyTavern cũng sẽ thấy thống kê này. Tắt thống kê usage sẽ ngừng ghi mới.
- **Tự viết tiếp khi chính văn dừng 10 giây** mặc định tắt, chỉ bật được khi đã bật thống kê usage. Chỉ áp dụng cho chat đơn, phản hồi thường stream 1 ứng viên, tạo lại và lướt tạo mới. Khi đã có chính văn viết tiếp được mà 10 giây liên tiếp không có nội dung mới, hệ thống dừng luồng cũ trước, đợi SillyTavern chốt xong rồi gọi lệnh "Continue" tích hợp. Có thể phát sinh phí API thêm. Mỗi phản hồi gốc kích hoạt tối đa một lần, bản thân lượt viết tiếp sẽ không kích hoạt tiếp. Bỏ qua khi đang chờ chữ đầu, chỉ nhận được suy luận, dừng thủ công, chuyển chat, ô nhập đang có nháp, đang gọi tool hoặc phát hiện giao diện bị dồn nghẽn. Bộ đệm mạng cũng có thể gây nhận diện nhầm; phần viết tiếp có thể bị lặp hoặc nối chưa tự nhiên.

</details>
