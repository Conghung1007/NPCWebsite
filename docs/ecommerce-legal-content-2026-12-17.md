# Trí Nhân Academy — Bộ nội dung chỉnh sửa website để thông báo thương mại điện tử

Ngày soạn: 17/12/2026  
Website: https://trinhanacademy.com/

> **Trạng thái bản này:** Đã điền pháp nhân CÔNG TY TNHH THƯƠNG MẠI N & P, mã số thuế 0314484288, địa chỉ 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam theo thông tin chủ website cung cấp ngày 17/12/2026. Người đại diện theo pháp luật ghi là Phan Thế Tài theo dữ liệu đăng ký doanh nghiệp công khai — cần đối chiếu lại giấy chứng nhận đăng ký doanh nghiệp trước khi đăng/nộp. Email chính thức info@np-company.vn; điện thoại/Zalo chính thức 0964 885 053 và giờ hỗ trợ 08:00–20:00, thứ Hai–thứ Bảy đã được chủ website xác nhận ngày 17/12/2026. Chỉ còn thời gian khuyến mại `{{NGAY_BAT_DAU}}`–`{{NGAY_KET_THUC}}` cần điền nếu giữ giá gạch, hoặc bỏ giá gạch theo hướng dẫn ở mục 12. Ngày hiệu lực chính sách đang ghi 17/12/2026, sửa thành ngày đăng thực tế nếu đăng khác ngày.

Tài liệu này gồm nội dung **copy đưa thẳng lên website** và danh sách việc cho lập trình viên. Trước khi đăng/nộp hồ sơ, phải thay toàn bộ biến dạng `{{...}}` bằng thông tin thật, khớp giấy đăng ký kinh doanh. Không để nguyên chữ trong ngoặc nhọn, số điện thoại mẫu hoặc email mẫu trên website khi nộp hồ sơ.

## 0. Thông tin phải điền một lần, dùng thống nhất toàn website

| Biến | Nội dung cần điền |
|---|---|
| `CÔNG TY TNHH THƯƠNG MẠI N & P` | Tên đầy đủ công ty/hộ kinh doanh/cá nhân sở hữu website |
| `0314484288` | Mã số doanh nghiệp/mã số thuế |
| `354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam` | Địa chỉ trụ sở đúng giấy đăng ký |
| `Phan Thế Tài` | Người đại diện theo pháp luật (nếu là tổ chức) |
| `0964 885 053` | Điện thoại chính thức có người phụ trách |
| `info@np-company.vn` | Email chính thức nhận liên hệ/khiếu nại |
| `0964 885 053` | Số Zalo chính thức, khớp nút Zalo trên website |
| `08:00–20:00, thứ Hai–thứ Bảy` | Giờ hỗ trợ thật, ví dụ 08:00–20:00, thứ Hai–thứ Bảy |
| `17/12/2026` | Ngày các chính sách bắt đầu áp dụng |

### Quy định thương mại em đề xuất mặc định — anh chốt lại trước khi đăng

Nếu anh chưa có quy định khác, dùng các mốc sau trong toàn bộ chính sách bên dưới. Nếu thực tế vận hành khác, sửa một lần ở đây rồi sửa đồng bộ mọi trang:

- Giá gói đề hiển thị là **giá cuối cùng khách phải trả, đã gồm thuế và phí** (nếu có). Không thu thêm phí kích hoạt.
- Gói đề được kích hoạt tự động sau khi hệ thống xác nhận thanh toán thành công; trường hợp chậm, xử lý tối đa **01 ngày làm việc** kể từ khi khách cung cấp chứng từ thanh toán hợp lệ.
- Thời hạn sử dụng gói đề: **12 tháng** kể từ ngày kích hoạt; trong thời hạn này khách được làm lại không giới hạn số lần, trên tài khoản đã mua.
- Hoàn tiền 100% nếu khách yêu cầu trong **07 ngày** kể từ thanh toán và **chưa mở/làm bất kỳ đề nào** trong gói; hoặc thanh toán trùng; hoặc lỗi hệ thống khiến không sử dụng được và Trí Nhân Academy không khắc phục trong **72 giờ** kể từ khi nhận thông báo.
- Đã mở/làm đề thì không hoàn tiền, trừ lỗi thuộc về Trí Nhân Academy nêu trên.
- Khiếu nại được xác nhận tiếp nhận trong **01 ngày làm việc**, phản hồi hướng xử lý trong **03 ngày làm việc**, giải quyết tối đa **15 ngày làm việc** đối với vụ việc thông thường.

## 1. Cấu trúc trang và vị trí gắn link cho lập trình viên

Tạo các trang sau, nội dung lấy nguyên văn ở mục 3–9:

| Đường dẫn | Tên trang |
|---|---|
| `/dieu-khoan-dich-vu` | Điều khoản dịch vụ |
| `/chinh-sach-bao-mat` | Chính sách bảo mật thông tin cá nhân |
| `/huong-dan-mua-hang` | Hướng dẫn mua hàng và đăng ký |
| `/chinh-sach-thanh-toan` | Chính sách thanh toán |
| `/chinh-sach-cung-cap-dich-vu` | Chính sách cung cấp dịch vụ |
| `/chinh-sach-hoan-tien` | Chính sách đổi trả và hoàn tiền |
| `/giai-quyet-khieu-nai` | Cơ chế giải quyết khiếu nại và tranh chấp |
| `/gioi-thieu` | Giới thiệu (sửa trang đang lỗi 404, nội dung ở mục 10) |

Yêu cầu gắn link:

- Footer mọi trang: liệt kê đủ 7 trang chính sách/điều khoản trên, bấm được, không để chữ thường.
- Trang đăng ký tài khoản: câu đồng ý phải có link mở được tới `/dieu-khoan-dich-vu` và `/chinh-sach-bao-mat` (mẫu câu ở mục 11).
- Giỏ hàng/thanh toán: hiển thị link hướng dẫn mua hàng, chính sách thanh toán, chính sách hoàn tiền trước nút thanh toán; hiển thị tổng tiền cuối cùng trước khi khách xác nhận.
- Form tư vấn miễn phí: link chính sách bảo mật ngay dưới ô đồng ý.
- Thêm 7 trang chính sách vào sitemap; bảo đảm trang mở được khi chưa đăng nhập, in/lưu được, hiển thị tốt trên điện thoại.
- Sau khi được xác nhận thông báo mới gắn biểu tượng “đã thông báo” kèm link đối chiếu ở footer; trước đó không gắn logo mẫu.

## 2. Nội dung footer — thay toàn bộ footer hiện tại

> **Trí Nhân Academy**  
> Website do CÔNG TY TNHH THƯƠNG MẠI N & P sở hữu và vận hành.  
> Mã số doanh nghiệp/Mã số thuế: 0314484288  
> Địa chỉ trụ sở: 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam  
> Người đại diện theo pháp luật: Phan Thế Tài  
> Điện thoại/Zalo: 0964 885 053 · Email: info@np-company.vn  
> Giờ hỗ trợ: 08:00–20:00, thứ Hai–thứ Bảy  
> Website: https://trinhanacademy.com/
>
> **Hỗ trợ khách hàng:** Hướng dẫn mua hàng và đăng ký · Chính sách thanh toán · Chính sách cung cấp dịch vụ · Chính sách đổi trả và hoàn tiền · Cơ chế giải quyết khiếu nại và tranh chấp  
> **Pháp lý:** Điều khoản dịch vụ · Chính sách bảo mật thông tin cá nhân
>
> © 2026 CÔNG TY TNHH THƯƠNG MẠI N & P. Bảo lưu mọi quyền.

Lưu ý cho lập trình viên:

- Bỏ hai số “028 1234 5678”, “0909 123 456” và chữ “Hotline 24/7” nếu không đúng thực tế.
- Nút Zalo, điện thoại bấm gọi và email bấm gửi thư phải dùng đúng `0964 885 053`, `0964 885 053`, `info@np-company.vn` ở trên.
- Nếu email vẫn dùng tên miền np-company.vn thì `CÔNG TY TNHH THƯƠNG MẠI N & P` phải là pháp nhân sở hữu tên miền đó; nếu không, đổi email sang tên miền của chủ quản.

## 3. Trang `/dieu-khoan-dich-vu` — Điều khoản dịch vụ

# Điều khoản dịch vụ

Cập nhật lần cuối: 17/12/2026

Chào mừng bạn đến với website https://trinhanacademy.com/ (“Website”), do CÔNG TY TNHH THƯƠNG MẠI N & P, mã số doanh nghiệp/mã số thuế 0314484288, địa chỉ 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam sở hữu và vận hành. Khi truy cập Website, đăng ký tài khoản, đặt mua gói đề luyện thi, đăng ký lớp học trực tuyến hoặc sử dụng dịch vụ trên Website, bạn đồng ý với các điều khoản dưới đây. Nếu không đồng ý, vui lòng không sử dụng dịch vụ.

## 1. Phạm vi dịch vụ trên Website

Website cung cấp trực tuyến: (i) gói đề luyện thi JLPT dạng số, sử dụng trên tài khoản người dùng; (ii) lớp học trực tuyến khi có lớp mở đăng ký và hiển thị giá, lịch học trên Website. Các nội dung giới thiệu về đào tạo tiếng Nhật, hướng nghiệp, du học, việc làm tại Nhật, biên phiên dịch và tư vấn trên Website là thông tin tham khảo và tiếp nhận yêu cầu tư vấn; việc cung cấp các dịch vụ đó (nếu có) được thực hiện theo thỏa thuận/hợp đồng riêng, không phát sinh chỉ từ việc gửi biểu mẫu tư vấn.

## 2. Tài khoản người dùng

Bạn cần cung cấp thông tin chính xác khi đăng ký tài khoản và chịu trách nhiệm bảo mật mật khẩu. Mỗi tài khoản chỉ dành cho một người dùng; không chia sẻ, cho thuê, chuyển nhượng tài khoản hoặc quyền truy cập gói đề/lớp học cho người khác nếu không có chấp thuận bằng văn bản của chúng tôi. Bạn chịu trách nhiệm về mọi hoạt động phát sinh từ tài khoản của mình. Hãy thông báo ngay cho chúng tôi qua info@np-company.vn nếu phát hiện tài khoản bị truy cập trái phép.

## 3. Đặt hàng và xác nhận giao dịch

Đơn hàng được xác lập khi bạn hoàn tất đặt hàng trên Website và hệ thống xác nhận thanh toán thành công. Trước khi xác nhận thanh toán, bạn có trách nhiệm kiểm tra đúng gói đề/lớp học, tài khoản nhận dịch vụ và tổng số tiền. Quy trình chi tiết tại trang Hướng dẫn mua hàng và đăng ký.

## 4. Giá và thanh toán

Giá hiển thị trên Website là giá cuối cùng bạn phải trả cho gói đề/lớp học tương ứng, đã gồm thuế và các khoản phí bắt buộc (nếu có), trừ khi trang sản phẩm ghi rõ khác. Phương thức thanh toán, xử lý thanh toán lỗi/trùng và chứng từ được quy định tại Chính sách thanh toán.

## 5. Quyền sử dụng nội dung

Gói đề, bài giảng, tài liệu và nội dung trên Website thuộc quyền sở hữu hoặc quyền sử dụng hợp pháp của CÔNG TY TNHH THƯƠNG MẠI N & P. Bạn được sử dụng nội dung cho mục đích học tập cá nhân trong thời hạn gói/lớp đã mua. Nghiêm cấm sao chép, ghi hình, phát tán, bán lại, đăng tải nội dung lên nền tảng khác hoặc sử dụng cho mục đích thương mại khi chưa được chấp thuận bằng văn bản.

## 6. Hành vi bị cấm

Không sử dụng Website để gian lận thanh toán, truy cập trái phép hệ thống/tài khoản của người khác, can thiệp làm gián đoạn dịch vụ, thu thập dữ liệu người dùng trái phép, hoặc đăng tải nội dung vi phạm pháp luật, xâm phạm quyền của bên thứ ba. Chúng tôi có quyền tạm khóa hoặc chấm dứt tài khoản vi phạm, sau khi thông báo cho bạn trừ trường hợp cần xử lý khẩn cấp để bảo vệ hệ thống/người dùng.

## 7. Kết quả học tập

Gói đề luyện thi và lớp học là công cụ hỗ trợ ôn luyện. Chúng tôi không cam kết bạn sẽ đạt điểm số, chứng chỉ JLPT hoặc kết quả tuyển sinh/việc làm cụ thể, vì kết quả phụ thuộc vào năng lực, thời gian học và điều kiện của từng người. Thông tin về cấu trúc đề trên Website mang tính tham khảo theo định dạng kỳ thi JLPT; đề luyện tập không phải đề thi chính thức của đơn vị tổ chức JLPT.

## 8. Tạm ngừng, bảo trì và sự cố

Chúng tôi có thể tạm ngừng một phần dịch vụ để bảo trì, nâng cấp hoặc xử lý sự cố. Trường hợp gián đoạn kéo dài ảnh hưởng đáng kể đến thời hạn sử dụng gói đề/lớp học, chúng tôi sẽ gia hạn tương ứng hoặc áp dụng biện pháp khắc phục theo Chính sách cung cấp dịch vụ và Chính sách đổi trả, hoàn tiền.

## 9. Giới hạn trách nhiệm

Trong phạm vi pháp luật cho phép, trách nhiệm của chúng tôi đối với thiệt hại phát sinh từ việc sử dụng dịch vụ trên Website không vượt quá số tiền bạn đã thanh toán cho gói đề/lớp học liên quan. Điều khoản này không loại trừ trách nhiệm trong các trường hợp pháp luật không cho phép giới hạn.

## 10. Khiếu nại và tranh chấp

Mọi phản ánh, khiếu nại được tiếp nhận và giải quyết theo Cơ chế giải quyết khiếu nại và tranh chấp đăng trên Website. Các bên ưu tiên thương lượng; nếu không đạt được thỏa thuận, tranh chấp được giải quyết theo quy định pháp luật Việt Nam tại cơ quan có thẩm quyền.

## 11. Thay đổi điều khoản

Chúng tôi có thể cập nhật điều khoản này và công bố phiên bản mới trên Website kèm ngày hiệu lực. Thay đổi không làm giảm quyền lợi đã phát sinh từ giao dịch bạn đã thanh toán trước ngày hiệu lực, trừ khi pháp luật yêu cầu khác.

## 12. Liên hệ

CÔNG TY TNHH THƯƠNG MẠI N & P — 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam  
Điện thoại/Zalo: 0964 885 053 · Email: info@np-company.vn · Giờ hỗ trợ: 08:00–20:00, thứ Hai–thứ Bảy

## 4. Trang `/chinh-sach-bao-mat` — Chính sách bảo mật thông tin cá nhân

# Chính sách bảo mật thông tin cá nhân

Cập nhật lần cuối: 17/12/2026

CÔNG TY TNHH THƯƠNG MẠI N & P (“chúng tôi”), mã số doanh nghiệp/mã số thuế 0314484288, địa chỉ 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam, là đơn vị kiểm soát dữ liệu cá nhân thu thập qua website https://trinhanacademy.com/. Chính sách này giải thích dữ liệu chúng tôi thu thập, mục đích sử dụng, thời gian lưu trữ và quyền của bạn.

## 1. Dữ liệu chúng tôi thu thập

- Thông tin tài khoản: họ tên, email, số điện thoại, mật khẩu đã mã hóa.
- Thông tin tư vấn: họ tên, số điện thoại, email, dịch vụ quan tâm và nội dung bạn gửi qua biểu mẫu.
- Thông tin giao dịch: gói đề/lớp học đã mua, số tiền, thời gian và trạng thái thanh toán, mã giao dịch. Chúng tôi không lưu thông tin thẻ ngân hàng của bạn trên Website.
- Dữ liệu học tập: lịch sử làm bài, kết quả luyện thi, tiến độ học trên tài khoản.
- Dữ liệu kỹ thuật: địa chỉ IP, loại thiết bị/trình duyệt, nhật ký truy cập và cookie cần thiết cho đăng nhập, giỏ hàng và bảo mật.

## 2. Mục đích sử dụng

Chúng tôi sử dụng dữ liệu để: tạo và quản lý tài khoản; kích hoạt gói đề/lớp học; xác nhận và đối soát thanh toán; hỗ trợ học tập và chăm sóc khách hàng; tiếp nhận, giải quyết khiếu nại; gửi thông báo về giao dịch, lịch học, bảo trì; bảo vệ hệ thống, phòng chống gian lận; và thực hiện nghĩa vụ pháp lý về kế toán, thuế, lưu trữ giao dịch thương mại điện tử. Chúng tôi chỉ gửi thông tin quảng cáo/khuyến mại khi bạn đồng ý và bạn có thể hủy đăng ký bất kỳ lúc nào.

## 3. Chia sẻ dữ liệu

Chúng tôi không bán dữ liệu cá nhân của bạn. Dữ liệu chỉ được chia sẻ trong phạm vi cần thiết với: ngân hàng/đơn vị xử lý thanh toán để xác nhận giao dịch; nhà cung cấp hạ tầng lưu trữ, gửi email/tin nhắn phục vụ vận hành Website; và cơ quan nhà nước có thẩm quyền khi có yêu cầu hợp pháp. Các bên nhận dữ liệu phải bảo mật và chỉ sử dụng cho mục đích đã nêu.

## 4. Thời gian lưu trữ

Dữ liệu tài khoản được lưu trong thời gian tài khoản còn hoạt động. Dữ liệu giao dịch, hợp đồng điện tử và chứng từ liên quan được lưu tối thiểu theo thời hạn pháp luật quy định đối với hoạt động thương mại điện tử và kế toán, thuế. Khi hết thời hạn và không còn căn cứ pháp lý để lưu giữ, dữ liệu sẽ được xóa hoặc ẩn danh.

## 5. Quyền của bạn

Bạn có quyền được biết, truy cập, chỉnh sửa dữ liệu cá nhân của mình; rút lại sự đồng ý đối với mục đích không bắt buộc; yêu cầu xóa dữ liệu hoặc hạn chế xử lý trong các trường hợp pháp luật quy định; và khiếu nại về việc xử lý dữ liệu. Để thực hiện, gửi yêu cầu tới info@np-company.vn hoặc liên hệ 0964 885 053. Chúng tôi xác nhận tiếp nhận trong 01 ngày làm việc và phản hồi kết quả trong thời hạn pháp luật quy định; một số dữ liệu giao dịch bắt buộc lưu trữ theo luật có thể chưa được xóa ngay và chúng tôi sẽ giải thích rõ lý do.

## 6. Bảo mật dữ liệu

Chúng tôi áp dụng biện pháp kỹ thuật và quản lý phù hợp để bảo vệ dữ liệu, gồm mã hóa mật khẩu, phân quyền truy cập nội bộ và sao lưu hệ thống. Không hệ thống nào an toàn tuyệt đối; nếu xảy ra sự cố ảnh hưởng đến dữ liệu cá nhân, chúng tôi sẽ xử lý và thông báo theo quy định pháp luật.

## 7. Cookie

Website sử dụng cookie cần thiết để duy trì đăng nhập, giỏ hàng và bảo mật. Bạn có thể chặn cookie trong trình duyệt, nhưng một số chức năng như đăng nhập, giỏ hàng có thể không hoạt động đúng.

## 8. Trẻ em

Dịch vụ trên Website dành cho người dùng có khả năng tự giao kết giao dịch theo pháp luật. Người chưa thành niên cần có sự đồng ý và giám sát của cha mẹ hoặc người giám hộ khi đăng ký, thanh toán.

## 9. Thay đổi chính sách và liên hệ

Phiên bản mới của chính sách sẽ được đăng trên Website kèm ngày hiệu lực. Mọi câu hỏi về dữ liệu cá nhân, vui lòng liên hệ: CÔNG TY TNHH THƯƠNG MẠI N & P, 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam; điện thoại/Zalo 0964 885 053; email info@np-company.vn.

## 5. Trang `/huong-dan-mua-hang` — Hướng dẫn mua hàng và đăng ký

# Hướng dẫn mua hàng và đăng ký

Cập nhật lần cuối: 17/12/2026

## Mua gói đề luyện thi JLPT

1. Chọn gói đề phù hợp (ví dụ N5, N4) tại mục Luyện thi và đọc kỹ số lượng đề, thời hạn sử dụng, giá bán.
2. Bấm “Mua gói” hoặc thêm vào giỏ hàng. Nếu chưa có tài khoản, đăng ký tài khoản bằng email/số điện thoại của bạn; gói đề sẽ được kích hoạt vào đúng tài khoản này.
3. Kiểm tra giỏ hàng: tên gói, thời hạn sử dụng, tổng số tiền cuối cùng. Bạn có thể xóa hoặc thay đổi gói trước khi thanh toán.
4. Chọn thanh toán bằng mã QR chuyển khoản, quét mã và chuyển đúng số tiền, đúng nội dung chuyển khoản hệ thống hiển thị.
5. Sau khi hệ thống xác nhận thanh toán thành công, gói đề được kích hoạt tự động trên tài khoản. Đăng nhập, vào mục Luyện thi để bắt đầu làm bài.
6. Nếu đã chuyển khoản mà gói chưa được kích hoạt sau 01 ngày làm việc, gửi chứng từ chuyển khoản kèm email tài khoản tới info@np-company.vn hoặc Zalo 0964 885 053 để được kiểm tra, kích hoạt.

## Đăng ký lớp học trực tuyến

Khi có lớp mở, trang lớp học sẽ hiển thị nội dung, lịch học, thời lượng, học phí và điều kiện tham gia. Bạn chọn lớp, đăng nhập tài khoản, kiểm tra thông tin và thanh toán theo hướng dẫn trên màn hình. Sau thanh toán thành công, trạng thái đăng ký và thông tin lớp học hiển thị trong tài khoản; nếu lớp bị hủy hoặc thay đổi lịch, chúng tôi thông báo qua email/số điện thoại bạn đã đăng ký và áp dụng Chính sách đổi trả, hoàn tiền.

## Hủy đơn hàng

Đơn chưa thanh toán sẽ tự hết hiệu lực theo thời gian hệ thống hiển thị và bạn không phải trả phí. Đơn đã thanh toán được xử lý theo Chính sách đổi trả và hoàn tiền.

## Lưu ý trước khi thanh toán

Kiểm tra đúng tài khoản nhận gói/lớp, đúng gói và đúng tổng tiền. Không chuyển khoản vào tài khoản cá nhân hoặc mã QR được gửi từ nguồn không phải Website/kênh chính thức info@np-company.vn, 0964 885 053. Mọi yêu cầu hỗ trợ, liên hệ info@np-company.vn hoặc 0964 885 053 trong giờ hỗ trợ 08:00–20:00, thứ Hai–thứ Bảy.

## 6. Trang `/chinh-sach-thanh-toan` — Chính sách thanh toán

# Chính sách thanh toán

Cập nhật lần cuối: 17/12/2026

## 1. Giá bán

Giá gói đề/lớp học hiển thị trên Website tính bằng đồng Việt Nam (VNĐ), là tổng số tiền bạn phải trả, đã gồm thuế và các khoản phí bắt buộc (nếu có). Tổng tiền cuối cùng luôn hiển thị tại giỏ hàng/màn hình thanh toán trước khi bạn xác nhận. Giá có thể thay đổi theo thời gian; giao dịch đã thanh toán thành công không bị tính thêm chênh lệch.

## 2. Phương thức thanh toán

Website chấp nhận thanh toán bằng mã QR chuyển khoản ngân hàng hiển thị tại màn hình thanh toán. Vui lòng chuyển đúng số tiền và đúng nội dung chuyển khoản hệ thống cung cấp để giao dịch được xác nhận tự động. Chỉ thanh toán theo thông tin hiển thị trên https://trinhanacademy.com/; chúng tôi không yêu cầu bạn chuyển tiền vào tài khoản cá nhân qua tin nhắn từ tài khoản lạ.

## 3. Xác nhận thanh toán và kích hoạt

Giao dịch hoàn tất khi hệ thống ghi nhận thanh toán thành công; gói đề/lớp học được kích hoạt vào tài khoản đã đặt hàng. Trường hợp ngân hàng chậm ghi nhận hoặc nội dung chuyển khoản không khớp, việc đối soát thủ công được thực hiện tối đa 01 ngày làm việc kể từ khi bạn cung cấp chứng từ hợp lệ qua info@np-company.vn hoặc Zalo 0964 885 053.

## 4. Thanh toán sai, thiếu, thừa hoặc trùng

- Chuyển thiếu hoặc sai nội dung: liên hệ chúng tôi để được hướng dẫn bổ sung/đối soát; dịch vụ chỉ kích hoạt khi đủ số tiền của đơn hàng.
- Chuyển thừa hoặc thanh toán trùng cho cùng một đơn: phần tiền thừa/trùng được hoàn lại theo Chính sách đổi trả, hoàn tiền hoặc chuyển thành quyền sử dụng dịch vụ khác nếu bạn đồng ý.
- Chuyển nhầm tới tài khoản không thuộc thông tin thanh toán chính thức trên Website: chúng tôi hỗ trợ cung cấp thông tin đối soát trong khả năng, nhưng không chịu trách nhiệm hoàn trả khoản tiền không vào tài khoản của chúng tôi.

## 5. Hóa đơn, chứng từ

Bạn có thể yêu cầu chứng từ/hóa đơn cho giao dịch bằng cách gửi thông tin xuất hóa đơn tới info@np-company.vn trong vòng 07 ngày kể từ ngày thanh toán, kèm mã đơn hàng/email tài khoản. Việc xuất hóa đơn thực hiện theo quy định pháp luật về hóa đơn, chứng từ và thông tin bạn cung cấp.

## 6. Liên hệ hỗ trợ thanh toán

CÔNG TY TNHH THƯƠNG MẠI N & P — điện thoại/Zalo 0964 885 053, email info@np-company.vn, giờ hỗ trợ 08:00–20:00, thứ Hai–thứ Bảy.

## 7. Trang `/chinh-sach-cung-cap-dich-vu` — Chính sách cung cấp dịch vụ

# Chính sách cung cấp dịch vụ

Cập nhật lần cuối: 17/12/2026

## 1. Hình thức cung cấp

Gói đề luyện thi và lớp học trực tuyến là dịch vụ số, được cung cấp qua tài khoản của bạn trên https://trinhanacademy.com/; chúng tôi không giao hàng vật lý cho các dịch vụ này. Bạn cần thiết bị có kết nối Internet và trình duyệt cập nhật để sử dụng.

## 2. Thời gian kích hoạt

Gói đề được kích hoạt tự động ngay sau khi hệ thống xác nhận thanh toán thành công. Trường hợp cần đối soát thủ công, thời gian kích hoạt tối đa 01 ngày làm việc kể từ khi bạn cung cấp chứng từ thanh toán hợp lệ. Lớp học trực tuyến được xác nhận chỗ trong tài khoản sau thanh toán thành công; thông tin lịch học, đường dẫn lớp học được hiển thị trong tài khoản và/hoặc gửi qua email/số điện thoại đã đăng ký trước buổi học đầu tiên.

## 3. Thời hạn sử dụng

Gói đề có thời hạn sử dụng 12 tháng kể từ ngày kích hoạt, trừ khi trang gói đề ghi rõ thời hạn khác. Trong thời hạn này, bạn được làm lại các đề trong gói không giới hạn số lần trên tài khoản đã mua. Hết thời hạn, quyền truy cập gói đề chấm dứt; kết quả luyện tập đã thực hiện có thể được lưu trong tài khoản theo Chính sách bảo mật thông tin cá nhân. Lớp học trực tuyến được cung cấp theo lịch và thời lượng công bố tại trang lớp học.

## 4. Bảo trì và gián đoạn

Chúng tôi có thể tạm ngừng dịch vụ để bảo trì, nâng cấp và sẽ thông báo trước trên Website khi có thể. Nếu gián đoạn do lỗi của chúng tôi kéo dài, thời hạn sử dụng gói đề/lớp học bị ảnh hưởng sẽ được gia hạn tương ứng; trường hợp không khắc phục được, áp dụng Chính sách đổi trả, hoàn tiền.

## 5. Thay đổi nội dung dịch vụ

Chúng tôi có thể cập nhật, bổ sung đề luyện tập và tài liệu để cải thiện chất lượng. Việc cập nhật không làm giảm số lượng đề tối thiểu của gói bạn đã mua trong thời hạn sử dụng. Nếu buộc phải ngừng một gói/lớp đã bán, chúng tôi thông báo trước và hoàn lại phần giá trị chưa sử dụng theo Chính sách đổi trả, hoàn tiền.

## 6. Hỗ trợ sử dụng

Hỗ trợ kỹ thuật và sử dụng dịch vụ qua email info@np-company.vn, điện thoại/Zalo 0964 885 053, giờ hỗ trợ 08:00–20:00, thứ Hai–thứ Bảy.

## 8. Trang `/chinh-sach-hoan-tien` — Chính sách đổi trả và hoàn tiền

# Chính sách đổi trả và hoàn tiền

Cập nhật lần cuối: 17/12/2026

Gói đề luyện thi và lớp học trực tuyến là dịch vụ số được kích hoạt trên tài khoản, không áp dụng đổi trả hàng vật lý. Chính sách hoàn tiền dưới đây áp dụng cho giao dịch thanh toán trên https://trinhanacademy.com/.

## 1. Trường hợp được hoàn tiền 100%

- Bạn yêu cầu hoàn tiền trong 07 ngày kể từ ngày thanh toán và chưa mở/làm bất kỳ đề nào trong gói, chưa tham dự buổi học nào của lớp đã đăng ký.
- Thanh toán trùng cho cùng một đơn hàng: hoàn lại khoản thanh toán trùng.
- Lỗi hệ thống thuộc về chúng tôi khiến bạn không sử dụng được gói đề/lớp học và chúng tôi không khắc phục trong 72 giờ kể từ khi nhận thông báo hợp lệ.
- Lớp học bị hủy bởi chúng tôi trước khi khai giảng, hoặc gói đề bị ngừng cung cấp trước khi kích hoạt.

## 2. Hoàn tiền một phần

Nếu lớp học bị thay đổi lịch/nội dung trọng yếu hoặc bị ngừng giữa chừng do lỗi của chúng tôi mà bạn không đồng ý phương án thay thế, chúng tôi hoàn lại phần học phí tương ứng với phần dịch vụ chưa được cung cấp. Nếu gói đề bị ngừng cung cấp trong thời hạn sử dụng do lỗi của chúng tôi, chúng tôi hoàn lại giá trị tương ứng thời gian chưa sử dụng.

## 3. Trường hợp không hoàn tiền

- Đã mở/làm đề trong gói hoặc đã tham dự lớp học, trừ các trường hợp lỗi thuộc về chúng tôi tại mục 1 và 2.
- Mua nhầm gói nhưng đã kích hoạt và sử dụng; trường hợp chưa sử dụng, áp dụng mục 1.
- Không sử dụng được dịch vụ do thiết bị, kết nối Internet, trình duyệt của bạn hoặc do bạn chia sẻ tài khoản, vi phạm Điều khoản dịch vụ dẫn đến khóa tài khoản.
- Hết thời hạn sử dụng gói đề mà bạn chưa dùng hết quyền truy cập.

## 4. Cách yêu cầu hoàn tiền

Gửi yêu cầu tới info@np-company.vn hoặc Zalo 0964 885 053, gồm: email/số điện thoại tài khoản, mã đơn hàng hoặc chứng từ chuyển khoản, lý do hoàn tiền và thông tin tài khoản ngân hàng nhận hoàn (tên chủ tài khoản, số tài khoản, ngân hàng). Chúng tôi xác nhận tiếp nhận trong 01 ngày làm việc, thông báo kết quả kiểm tra trong 03 ngày làm việc.

## 5. Thời gian và phương thức hoàn tiền

Khoản hoàn được chuyển về tài khoản ngân hàng bạn cung cấp, ưu tiên tài khoản đã thanh toán, trong tối đa 07 ngày làm việc kể từ khi yêu cầu được chấp thuận. Phí chuyển khoản hoàn tiền (nếu ngân hàng thu) do chúng tôi chịu đối với trường hợp lỗi thuộc về chúng tôi; trường hợp bạn đổi ý khi chưa sử dụng dịch vụ, phí ngân hàng thực tế (nếu có) được trừ vào khoản hoàn và thông báo trước cho bạn.

## 6. Liên hệ

CÔNG TY TNHH THƯƠNG MẠI N & P — 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam; điện thoại/Zalo 0964 885 053; email info@np-company.vn; giờ hỗ trợ 08:00–20:00, thứ Hai–thứ Bảy.

## 9. Trang `/giai-quyet-khieu-nai` — Cơ chế giải quyết khiếu nại và tranh chấp

# Cơ chế giải quyết khiếu nại và tranh chấp

Cập nhật lần cuối: 17/12/2026

## 1. Kênh tiếp nhận

Mọi phản ánh, khiếu nại về gói đề, lớp học, thanh toán, tài khoản hoặc dữ liệu cá nhân trên https://trinhanacademy.com/, vui lòng liên hệ:

- Email: info@np-company.vn
- Điện thoại/Zalo: 0964 885 053
- Địa chỉ: CÔNG TY TNHH THƯƠNG MẠI N & P, 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam
- Giờ tiếp nhận: 08:00–20:00, thứ Hai–thứ Bảy

Khi gửi khiếu nại, vui lòng cung cấp họ tên, email/số điện thoại tài khoản, mã đơn hàng (nếu có), nội dung vụ việc và chứng từ liên quan để chúng tôi kiểm tra nhanh chóng.

## 2. Thời hạn xử lý

Chúng tôi xác nhận tiếp nhận khiếu nại trong 01 ngày làm việc; phản hồi hướng xử lý trong 03 ngày làm việc; giải quyết vụ việc thông thường trong tối đa 15 ngày làm việc kể từ ngày nhận đủ thông tin. Vụ việc phức tạp cần thêm thời gian kiểm tra sẽ được thông báo lý do và thời hạn dự kiến cho bạn.

## 3. Nguyên tắc giải quyết

Khiếu nại được xử lý dựa trên thông tin giao dịch ghi nhận trên hệ thống, chứng từ thanh toán và các chính sách đã công bố tại thời điểm bạn đặt hàng. Nếu lỗi thuộc về chúng tôi, biện pháp khắc phục có thể gồm kích hoạt lại dịch vụ, gia hạn thời hạn sử dụng, cung cấp dịch vụ thay thế tương đương hoặc hoàn tiền theo Chính sách đổi trả, hoàn tiền.

## 4. Tranh chấp

Các bên ưu tiên giải quyết tranh chấp bằng thương lượng trên tinh thần thiện chí. Nếu không đạt được thỏa thuận, mỗi bên có quyền yêu cầu cơ quan nhà nước có thẩm quyền hoặc Tòa án có thẩm quyền tại Việt Nam giải quyết theo quy định pháp luật. Trong thời gian giải quyết, các bên vẫn thực hiện phần nghĩa vụ không bị tranh chấp.

## 10. Trang `/gioi-thieu` — nội dung sửa trang đang lỗi 404

# Giới thiệu Trí Nhân Academy

Trí Nhân Academy là thương hiệu giáo dục và dịch vụ thuộc CÔNG TY TNHH THƯƠNG MẠI N & P, mã số doanh nghiệp/mã số thuế 0314484288, địa chỉ 354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam.

Trên website https://trinhanacademy.com/, chúng tôi cung cấp gói đề luyện thi JLPT trực tuyến và lớp học trực tuyến (khi mở đăng ký), đồng thời giới thiệu thông tin, tiếp nhận yêu cầu tư vấn về đào tạo tiếng Nhật, hướng nghiệp, du học, việc làm tại Nhật, biên phiên dịch và kỹ năng mềm. Các dịch vụ tư vấn được thực hiện theo thỏa thuận riêng sau khi hai bên thống nhất phạm vi, chi phí và điều kiện; việc gửi biểu mẫu tư vấn trên Website không tự động phát sinh hợp đồng hay nghĩa vụ thanh toán.

Mọi giao dịch mua gói đề/lớp học trên Website tuân theo Điều khoản dịch vụ, Chính sách thanh toán, Chính sách cung cấp dịch vụ, Chính sách đổi trả và hoàn tiền, Chính sách bảo mật thông tin cá nhân và Cơ chế giải quyết khiếu nại, tranh chấp được công bố trên Website.

Liên hệ: điện thoại/Zalo 0964 885 053 · email info@np-company.vn · giờ hỗ trợ 08:00–20:00, thứ Hai–thứ Bảy.

Lưu ý: nếu đào tạo tiếng Nhật vận hành dưới tên miền tnjs.vn hoặc pháp nhân khác, sửa đoạn trên cho đúng: nêu rõ đơn vị nào cung cấp đào tạo, website nào nhận đăng ký/thanh toán. Không để khách hiểu nhầm bên bán hàng.

## 11. Câu đồng ý tại form đăng ký, tư vấn và thanh toán

Trang đăng ký tài khoản (checkbox bắt buộc, hai link mở được):

> Tôi đã đọc và đồng ý với [Điều khoản dịch vụ](/dieu-khoan-dich-vu) và [Chính sách bảo mật thông tin cá nhân](/chinh-sach-bao-mat) của Trí Nhân Academy.

Form tư vấn miễn phí:

> Tôi đồng ý để CÔNG TY TNHH THƯƠNG MẠI N & P liên hệ tư vấn qua số điện thoại/email tôi cung cấp và xử lý thông tin theo [Chính sách bảo mật thông tin cá nhân](/chinh-sach-bao-mat).

Màn hình giỏ hàng/thanh toán, đặt ngay trên nút thanh toán:

> Bằng việc bấm thanh toán, bạn xác nhận đã kiểm tra đúng gói/lớp, tài khoản nhận dịch vụ và tổng số tiền, đồng thời đồng ý với [Điều khoản dịch vụ](/dieu-khoan-dich-vu), [Chính sách thanh toán](/chinh-sach-thanh-toan) và [Chính sách đổi trả, hoàn tiền](/chinh-sach-hoan-tien).

## 12. Nội dung trang gói đề — sửa mâu thuẫn giá và thông tin còn thiếu

### Khối thông tin chung đặt dưới danh sách gói đề

> **Điều kiện sử dụng gói đề:** Giá hiển thị là giá cuối cùng, đã gồm thuế và phí (nếu có). Gói đề được kích hoạt tự động vào tài khoản của bạn sau khi thanh toán thành công, thời hạn sử dụng 12 tháng kể từ ngày kích hoạt, làm lại không giới hạn số lần trong thời hạn. Mỗi gói chỉ dùng trên một tài khoản cá nhân, không chia sẻ/chuyển nhượng. Gói đề là tài liệu luyện tập theo định dạng JLPT, không phải đề thi chính thức và không cam kết kết quả đậu. Điều kiện hoàn tiền xem tại Chính sách đổi trả và hoàn tiền.

### Mẫu mô tả từng gói

> **GÓI ĐỀ N5** — 3 đề luyện thi trình độ N5. Giá: 10.000đ. Thời hạn sử dụng: 12 tháng kể từ kích hoạt. Làm lại không giới hạn số lần. Kích hoạt tự động sau thanh toán QR chuyển khoản thành công.

> **GÓI ĐỀ N4** — 4 đề luyện thi trình độ N4. Giá: 20.000đ. Thời hạn sử dụng: 12 tháng kể từ kích hoạt. Làm lại không giới hạn số lần. Kích hoạt tự động sau thanh toán QR chuyển khoản thành công.

### Khuyến mại và giá gạch

Chỉ giữ giá gạch/giảm 33% khi ghi kèm thời gian và điều kiện, ví dụ:

> Giá ưu đãi 10.000đ (giá niêm yết 15.000đ), áp dụng từ {{NGAY_BAT_DAU}} đến {{NGAY_KET_THUC}} cho khách thanh toán trực tuyến trên Website.

Nếu không có chương trình khuyến mại thật với thời hạn rõ ràng, bỏ giá gạch và phần trăm giảm, chỉ hiển thị giá bán.

### Sửa lỗi hiển thị bắt buộc

- Gói N5 thu phí: các đề trong gói không được ghi “Miễn phí” khi khách chưa mua. Đổi nhãn thành “Thuộc gói N5” hoặc “Mở khóa sau khi mua gói”. Chỉ đề dùng thử thật mới ghi “Miễn phí”.
- Gói N3/N2/N1 chưa có đề: ẩn giá và nút mua, chỉ ghi “Sắp ra mắt”. Không nhận thanh toán cho gói chưa cung cấp được.
- Trang lớp học khi chưa có lớp mở: giữ thông báo “Chưa có lớp đang mở” và bỏ/ẩn nút thanh toán; khi mở lớp phải hiển thị lịch học, thời lượng, học phí, điều kiện hoàn tiền trước khi cho thanh toán.

## 13. Danh sách việc kỹ thuật cho lập trình viên

- [ ] Thay toàn bộ biến `{{...}}` bằng thông tin thật; rà soát không còn số điện thoại mẫu, email mẫu, chữ “Hotline 24/7” sai thực tế.
- [ ] Tạo 7 trang chính sách/điều khoản và sửa `/gioi-thieu`; gắn link footer, form đăng ký, form tư vấn, giỏ hàng/thanh toán theo mục 1 và 11.
- [ ] Sửa nhãn đề trong gói N5, ẩn giá/nút mua gói N3/N2/N1 chưa mở bán, bổ sung khối điều kiện sử dụng gói đề và điều kiện khuyến mại theo mục 12.
- [ ] Kiểm tra chuyển hướng `/luyen-thi/online-exam`, mọi link menu/footer, sitemap: không còn 404, không còn chữ kỹ thuật cho lập trình viên hiển thị cho khách.
- [ ] Làm rõ liên kết tnjs.vn: ghi rõ đơn vị cung cấp đào tạo tiếng Nhật và nơi nhận thanh toán; nếu tnjs.vn có đặt hàng trực tuyến thì chuẩn bị thông báo riêng.
- [ ] Luồng mua thử đầu-cuối: đăng ký tài khoản → thêm giỏ → xem tổng tiền → quét QR → thanh toán thử → kích hoạt gói → làm bài → yêu cầu hoàn tiền thử. Lưu bằng chứng kiểm thử.
- [ ] Lưu trữ dữ liệu giao dịch/hợp đồng điện tử và thông tin hàng hóa, dịch vụ đã đăng theo thời hạn pháp luật quy định; bảo đảm truy xuất được khi cơ quan quản lý hoặc khách hàng yêu cầu.
- [ ] Sau khi được xác nhận thông báo: gắn biểu tượng xác nhận điện tử kèm link đối chiếu ở footer, kiểm tra tên miền hiển thị đúng trên Hệ thống quản lý hoạt động thương mại điện tử.

## 14. Nghiệm thu trước khi nộp hồ sơ

Chỉ nộp hồ sơ khi đạt đủ các điểm sau:

1. Footer hiển thị đúng pháp nhân, mã số thuế, địa chỉ, người đại diện, điện thoại/email thật và khớp tờ khai Mẫu số 01.
2. Bấm được cả 7 link chính sách/điều khoản từ footer, trang đăng ký và màn hình thanh toán; nội dung không còn biến `{{...}}`.
3. Giá, thời hạn gói, điều kiện hoàn tiền trên trang gói đề khớp chính sách đã đăng; không còn đề thu phí ghi “Miễn phí”, không bán gói chưa có đề.
4. Không còn trang 404 trong menu/sitemap, không còn thông tin liên hệ mẫu hoặc mâu thuẫn giữa footer, Zalo, email.
5. Phạm vi khai trong tờ khai khớp dịch vụ bán trực tuyến thật trên Website; dịch vụ ngành nghề có điều kiện chỉ khai khi có giấy phép tương ứng.
