# Changelog

[English](./CHANGELOG.md) · **Tiếng Việt**

Mọi thay đổi đáng chú ý của dự án được ghi lại trong file này.
Định dạng dựa trên [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
và dự án tuân theo [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.29.0] - 2026-12-24

### Added
- Server có thêm hai MCP prompt, `create_landing_page` và `clone_landing_page`, để bắt đầu quy trình tạo trang từ mô tả ngắn hoặc sao chép trang từ một URL.
- `get_generation_guide` trả thêm `worked_example`, một trang nhỏ hoàn chỉnh gồm section hero, form đặt hàng và popup cảm ơn.
- `get_element` có thêm ví dụ cho `section`, `form`, `group`, `carousel`, `gallery`, `countdown`, `video`, `list-paragraph` và `line`.

### Changed
- Phần instructions của server mở đầu bằng lộ trình ngắn cho việc tạo, sao chép và sửa trang, nên ứng dụng chỉ hiển thị đoạn đầu instructions vẫn nhận được.
- Hướng dẫn từ `get_generation_guide` chỉ cho AI sao chép trang đang chạy bằng `clone_page`, rồi `create_page` và `review_clone`, kèm cách sửa các lỗi được báo.
- Ví dụ sử dụng công cụ trong `inputSchema.examples` là lời gọi sát thực tế thay cho giá trị mẫu chung chung.
- Mô tả của `clone_page`, `review_clone`, `ingest_html` và `get_page` ngắn gọn hơn.

### Fixed
- Video cài đặt trên trang hướng dẫn phóng to đúng vùng đang thao tác mà không cắt mất mép, và chữ Terminal to hơn.

## [1.28.1] - 2026-12-22

### Changed
- Cả hai video cài đặt trên trang hướng dẫn nét hơn, ở độ phân giải 1920×1080.
- Cửa sổ trình duyệt, ứng dụng và Terminal trong video cài đặt phủ kín khung hình, không còn nền lộ ra xung quanh.
- Đoạn quay Claude trong video cài đặt chỉ làm mờ thông tin cá nhân, nên danh sách plugin và mục Webcake hiện rõ.

### Fixed
- Các chấm mốc thời gian trong mục "Có gì mới" của trang hướng dẫn nằm đúng giữa đường kẻ.

## [1.28.0] - 2026-12-21

### Added
- Trang hướng dẫn có mục "Cách hoạt động" kèm sơ đồ luồng Bạn → AI → MCP → Webcake.

### Changed
- Video cài đặt lấp đầy khung hình, phụ đề rộng hơn và nằm ở giữa.

## [1.27.0] - 2026-12-21

### Added
- Trang hướng dẫn có mục "Các tính năng hữu ích" kèm hình minh họa và mục "Có gì mới"; phần đầu trang hiển thị tiêu đề cùng hình minh họa chat → trang và hai nút "Cài ngay" và "Xem tính năng".

### Changed
- Trang hướng dẫn dùng màu thương hiệu Webcake lấy từ logo, chữ nội dung nhỏ hơn, và các mục xếp theo thứ tự tính năng, cài đặt, có gì mới, câu hỏi thường gặp.
- Cảnh bấm nút copy trong video cài đặt dùng ảnh chụp trang hướng dẫn thật trước và sau khi bấm thay vì mô phỏng.
- Ảnh xem trước khi chia sẻ (og.png) được vẽ lại theo màu mới.

## [1.26.1] - 2026-12-21

### Changed
- Trang hướng dẫn loại bỏ phần chữ, CSS và icon không còn dùng sau lần rút gọn ở 1.26.0, nên tải nhẹ hơn một chút.

## [1.26.0] - 2026-12-21

### Added
- Trang hướng dẫn có hai cách kết nối ngang hàng, "Kết nối bằng đường link" và "Cài bằng lệnh npx"; chọn cách nào thì video hướng dẫn chuyển theo, và ngược lại. Bảng 2×2 tóm tắt việc server làm được: dựng landing page, sao chép trang có sẵn, hình ảnh và nội dung, kiểm tra và xuất bản, kèm tên công cụ.

### Changed
- Trang hướng dẫn ngắn hơn hẳn: một câu giới thiệu, video và các bước kết nối, bảng tính năng, câu hỏi thường gặp và chân trang. Bỏ cảnh 3D, thanh menu mục và các phần dài; cách cài bằng npx không còn nằm ẩn trong mục "Nâng cao".

## [1.25.0] - 2026-12-21

### Added
- Trang hướng dẫn có hai video cài đặt theo tab: "Kết nối bằng đường link" là cảnh quay thật lúc thêm kết nối trong Claude, ChatGPT và Gemini, kèm Claude Code; "Cài bằng lệnh npx" hướng dẫn cài bằng một dòng lệnh. Mỗi video có phụ đề tiếng Việt và tiếng Anh, chia chương, ảnh bìa riêng và giọng đọc tự nhiên của ElevenLabs.

### Changed
- Trang hướng dẫn chuyển sang giao diện gọn, dễ nhìn: nền trơn, thẻ đặc có viền mỏng, thanh menu đặc và hình minh họa 3D nhỏ gọn hơn, bỏ hiệu ứng kính mờ, phát sáng và lưới; chữ vẫn tương phản từ 7:1 trở lên.
- Các bước Claude và ChatGPT theo đúng màn hình hiện tại của app (Claude: Plugins → Add → Add custom connector → Server URL → Name → Add), và nút trên trang đăng nhập WebCake được gọi đúng là "Kết nối" ở mọi nơi.

## [1.24.0] - 2026-12-21

### Added
- Trang hướng dẫn tại `/` mở đầu bằng video hướng dẫn cài đặt có giọng đọc tiếng Việt, phụ đề tiếng Việt và tiếng Anh, chia chương Claude, ChatGPT và Gemini. Video tự chạy không tiếng, phụ đề hiện dưới hình, và nút lớn "Bật tiếng" phát lại từ đầu kèm giọng đọc; các file được phục vụ ở `/guide/` có hỗ trợ tua.

### Changed
- Kết nối không còn phải copy token hay link `?jwt=`: trang hướng dẫn và README chỉ cách chọn app (Claude web hoặc máy tính, ChatGPT, Gemini, Claude Code, Cursor, VS Code hoặc app khác), thêm đường link kết nối, bấm Kết nối rồi đăng nhập WebCake. Lệnh cài một dòng bằng `npx` chuyển vào mục "Nâng cao".
- Trang hướng dẫn dễ đọc hơn: chữ tương phản ít nhất 7:1, viền focus rõ, nút bấm 44px, không dùng riêng màu để truyền thông tin, và không tải cảnh 3D khi hệ thống bật giảm chuyển động.

## [1.23.0] - 2026-12-21

### Added
- `clone_page` giờ trả kèm ảnh chụp trang gốc bên cạnh bản nháp: một ảnh tổng quan rộng 512px, rồi mỗi section của trang gốc một ảnh có nhãn `SECTIONn` trùng với phần tóm tắt, để model đọc được màu sắc, hình ảnh, khoảng cách mà phép đo bỏ sót và so trang đã dựng với chúng.

### Changed
- Trước khi chụp từng section, các xử lý resize và media query của trang được tạm giữ, bố cục được chờ cho đứng yên, nội dung hiện dần khi cuộn và hiệu ứng được đưa về trạng thái cuối, các lớp nổi (popup, thanh cookie, nút chat) được ẩn, nên slider không còn bị trống và lớp phủ không còn che ảnh.
- `clone_page` thêm cảnh báo khi ảnh trên trang gốc còn đang tải hoặc tải lỗi, để chỗ trống không bị hiểu nhầm là thiết kế bỏ trống.

## [1.22.2] - 2026-12-18

### Changed
- Mọi tool MCP giờ công bố lệnh gọi mẫu trong `inputSchema.examples` thay vì dòng `Example:` gắn vào mô tả, giúp mô tả tool ngắn hơn và ví dụ nằm đúng chỗ mà bộ chấm điểm tin cậy MCP đọc.

## [1.22.1] - 2026-12-17

### Changed
- Mô tả của mọi tool MCP giờ kết thúc bằng một dòng `Example:` minh hoạ một lệnh gọi với các tham số bắt buộc, giúp agent thấy cách gọi hợp lệ cho từng tool.
- Mô tả tool và tham số ở các nhóm tool reference, generation, media, ingest, clone, persistence và API gateway (gồm `create_page`, `get_page`, `find_pages` và `list_pages`) được rút gọn, giúp giảm số token dành cho danh sách tool.
- Phần hướng dẫn của server giờ nêu rằng trang chưa hoàn thành khi `validate_page` còn cảnh báo, thay vì cấm agent báo với người dùng là đã xong.

### Fixed
- Vá lỗ hổng bảo mật đã biết (CVE) trong dependency `css-what`.

## [1.22.0] - 2026-12-10

### Added
- Tool mới `review_clone` chấm độ giống giữa clone và trang gốc ở 1200px và 420px (coverage chữ, vị trí, xuống dòng, cỡ chữ, font, chiều cao trang, thang 0–100 theo từng breakpoint) và liệt kê các chỗ lệch nặng nhất để sửa bằng `patch_page`.

### Changed
- `clone_page` nay đo vị trí và số dòng của một đoạn chữ theo line box thực tế được render, thay vì theo box của phần tử, nên nhãn được căn giữa bằng flex hoặc có padding sẽ nằm đúng chỗ nó hiển thị và được cấp đúng khoảng dư cho chữ một dòng.
- `clone_page` nay nhận diện cỡ chữ, độ đậm và font mà phần lớn ký tự của một phần tử thực sự được render bằng (vd. một heading được dựng từ các `<span>` có cỡ chữ riêng) và dùng đó làm style của cả khối chữ, thay vì dùng computed style của chính phần tử khối.
- `clone_page` nay giữ lại cỡ chữ riêng (theo `em`) và font riêng của từng đoạn chữ inline, bên cạnh màu, độ đậm, chữ nghiêng và gạch chân, nên các đoạn code inline hoặc span có cỡ khác vẫn giữ đúng hình thức.
- `clone_page` nay bù trừ việc transform CSS scale khi đo chữ, nên chữ nằm trong một khối bị scale (vd. `transform: scale()`) được ghi nhận theo cỡ hiển thị thực tế thay vì cỡ computed chưa scale.
- `clone_page` nay bù lại việc renderer làm tròn `font-size` về số nguyên px bằng cách chỉnh `line-height` và chiều rộng khung chữ, để các dòng trong clone xuống dòng đúng vị trí như bản gốc; `letter-spacing` có phần lẻ nay được ghi vào `specials.custom_css` theo đơn vị `em` thay vì bị làm tròn mất về 0.
- `clone_page` nay giữ `<video>` tắt tiếng, lặp, tự động phát trong trang gốc tiếp tục tự động phát trong clone, thay vì phải bấm mới chạy.

### Fixed
- Sửa race condition trong bộ tải Playwright (lazy load) của `clone_page`, khi các lệnh gọi đầu tiên chạy đồng thời có thể thấy module cũ chưa tải xong thay vì cùng chờ một lượt import đang chạy.

## [1.21.0] - 2026-12-10

### Added
- `clone_page` và `ingest_url`/`ingest_html` nay giữ lại các font tự host được chia theo `unicode-range` (vd. next/font, Fontsource, và các cặp subset latin+vietnamese), vốn `settings.fontGroups` không thể biểu diễn: các rule `@font-face` của mỗi family đang dùng được giữ nguyên văn và ghi thành một khối `<style data-wc-fonts>` duy nhất trong `settings.bhet`, thay thế khối cũ mỗi khi áp lại; các file font được tham chiếu vẫn được re-host vào media collection khi lưu.
- `clone_page` nay còn đọc trực tiếp các rule `@font-face` từ chính đối tượng stylesheet của trình duyệt (CSSOM), không chỉ từ CSS tĩnh của trang, nên các font được chèn bởi JavaScript hoặc CSS-in-JS (kể cả next/font) cũng được ghi nhận.

## [1.20.2] - 2026-12-09

### Internal
- Đổi tên hằng số nội bộ `OAUTH_CALLBACK` thành `CALLBACK_PATH` trong route callback OAuth để công cụ phân tích tĩnh không còn nhận nhầm giá trị `Path=` của cookie là dữ liệu nhạy cảm; không thay đổi hành vi.

## [1.20.1] - 2026-12-05

### Fixed
- Cookie phiên chờ `/authorize` gắn trình duyệt và phiên chờ tương ứng lưu ở server nay sống 30 phút thay vì 10, vì đăng nhập PancakeID và chọn workspace có thể lâu hơn mốc đó; một request `/oauth/callback` đến mà thiếu cookie này (hết hạn, hoặc mở ở trình duyệt khác) nay redirect về `redirect_uri` của app đang kết nối kèm `error=invalid_request`, thay vì hiện trang cụt "This connection was not started in this browser", để app có thể cho người dùng kết nối lại.

## [1.20.0] - 2026-12-04

### Added
- OAuth server nay cho phép thêm redirect host `oauth-redirect.googleusercontent.com` (Google Assistant / Actions), và cho phép bất kỳ redirect URI `https://` nào có hostname là `pancake.vn` hoặc một subdomain của nó, nên các yêu cầu `/authorize` từ các client này không còn bị từ chối vì `redirect_uri` lạ.

## [1.19.0] - 2026-12-04

### Added
- OAuth server nay cho phép thêm các redirect host: Gemini web connector, Mistral Le Chat, Perplexity, Microsoft Copilot Studio, Postman, Gemini Enterprise/Agentspace, Microsoft 365 Copilot agents, Manus, Dify, n8n Cloud, Zapier, Make, Smithery, Raycast và Poe, cùng với một ngoại lệ khớp chính xác cho callback custom-scheme `cursor://anysphere.cursor-mcp/oauth/callback` của Cursor và một URL callback riêng cho connector TP Solar, nên các yêu cầu Dynamic Client Registration và `/authorize` từ các client này không còn bị từ chối vì `redirect_uri` lạ.

### Fixed
- `install` nay ghi cấu hình MCP server của Antigravity vào cả `~/.gemini/config/mcp_config.json` (bản build mới) và `~/.gemini/antigravity/mcp_config.json` (bản build cũ), và `uninstall` xoá khỏi cả hai đường dẫn, thay vì chỉ dùng đường dẫn cũ mà các bản Antigravity mới không còn đọc nữa.

## [1.18.4] - 2026-12-02

### Fixed
- `render_preview` nay không còn nhận header `x-render-screenshot-base` theo từng request để chọn host proxy chụp ảnh mà server này gọi, vì một caller từ xa có thể dùng nó để khiến server gửi request tới host do kẻ tấn công kiểm soát (SSRF); host proxy nay chỉ lấy từ biến môi trường `RENDER_SCREENSHOT_BASE` do operator cấu hình.
- `api_get`/`api_call` nay từ chối giá trị `path_params` là `"."` hoặc `".."`, vì `encodeURIComponent` giữ nguyên các giá trị này và URL parser sau đó sẽ gộp chúng sang một route khác, vượt qua danh sách allow/deny của gateway.
- Script AppleScript hỗ trợ `login` dùng để đưa terminal app lên foreground nay escape dấu backslash trước khi escape dấu nháy trong tên app, thay vì chỉ escape dấu nháy, bịt lỗ hổng chèn AppleScript với tên app chứa backslash.

## [1.18.3] - 2026-12-01

### Fixed
- Trang consent `/authorize` của OAuth nay không còn tin vào tham số query `client_host`/`client_name` trên chính link đăng nhập của nó để quyết định hiển thị app nào, vì các tham số này ai cũng giả mạo được và có thể khiến trang hiển thị sai app đang xin quyền; nó nay gọi endpoint mới `GET /oauth/client-info?state=…` để tra client của yêu cầu `/authorize` đang chờ theo `state` lưu ở server, và chỉ trả về host cùng tên thật của client đó, không tiêu thụ yêu cầu đang chờ.

## [1.18.2] - 2026-12-01

### Fixed
- Route screenshot Playwright tự host của `render_preview` nay mặc định bật sandbox cho Chromium thay vì luôn truyền `--no-sandbox`, nên một lỗ hổng renderer trên URL do người gọi chọn không còn thoát thẳng được lên user của process host; host nào không cung cấp được user namespace không đặc quyền hay seccomp profile cần thiết có thể tắt lại qua `CHROMIUM_NO_SANDBOX=1`, biến môi trường này nay cũng ghi cảnh báo lúc khởi động, và một lượt khởi chạy Chromium lỗi nay ghi log nguyên nhân thật (vd. "No usable sandbox!") thay vì chỉ trả 502 chung chung.

## [1.18.1] - 2026-12-01

### Fixed
- Authorization code và access/refresh token OAuth do remote HTTP server (`serve`) cấp nay được tra cứu bằng sha256 hash của chúng ở cả in-memory store và Postgres store, thay vì bằng giá trị gốc, nên một dòng dữ liệu bị lộ không còn bị replay thành bearer token còn sống được; giá trị token gốc chỉ được trả về cho client đúng một lần, lúc cấp.
- Credential Webcake được bọc trong mỗi OAuth token (`ljwt`/`wsid`) nay được mã hoá AES-256-GCM tại rest trong Postgres khi biến môi trường mới `WEBCAKE_TOKEN_KEY` (base64 của 32 byte) được thiết lập; nếu chưa thiết lập, credential vẫn được lưu dạng plaintext và `serve` ghi cảnh báo một lần lúc khởi động, các dòng plaintext cũ được tự động migrate sang dạng mã hoá theo lô 500 dòng mà không làm mất hiệu lực các phiên đang dùng, và `serve` nay dừng ngay khi khởi động nếu `WEBCAKE_TOKEN_KEY` được thiết lập nhưng sai định dạng.
- Thu hồi một JWT Webcake đã chết nay cũng khớp các OAuth token đã lưu theo sha256 hash của credential, vì `ljwt` lưu trữ được mã hoá với IV ngẫu nhiên theo từng dòng và không còn so sánh trực tiếp được nữa.

## [1.18.0] - 2026-12-01

### Fixed
- Remote HTTP server (`serve`) nay chặn `render_preview`, `ingest_url`, `clone_page`, và việc re-host ảnh/font (`upload_images` cùng lượt re-host tự động khi `create_page`/`update_page`/`add_section`) truy cập tới địa chỉ loopback, private, link-local, CGNAT, multicast và metadata cloud — kể cả qua một chuỗi redirect hoặc địa chỉ IPv6 dạng mapped/translated — thay vì chỉ kiểm bước đầu tiên; server stdio vẫn cho phép trang `localhost` mà người dùng tự đưa vào, nhưng chặn LAN đối với redirect và tài nguyên con của một trang PUBLIC.
- Endpoint `/mcp` nay từ chối body request vượt 20 MB và các route OAuth token/registration vượt 64 KB bằng HTTP 413, và một body quá khổ nay thực sự tới được client dưới dạng 413 thay vì làm reset kết nối (`EPIPE`/`ECONNRESET`).
- Đổi `refresh_token` nay yêu cầu đi kèm đúng `client_id` đã được cấp token đó; `client_id` không khớp nhận `invalid_grant` và token vẫn còn hiệu lực (trước đây bất kỳ `client_id` nào cũng đổi được — và âm thầm làm mất hiệu lực — refresh token của client khác), còn thiếu `client_id` vẫn đổi được như cũ mà không làm yếu ràng buộc ban đầu.
- Callback đăng nhập OAuth nay mang token, session id và state qua `#fragment` của URL thay vì `?query`, phục vụ một trang nhỏ cùng origin đọc chúng rồi tự POST lại — giữ credential không lọt vào access log server, lịch sử trình duyệt hay header `Referer`; dạng `?token=&wsid=&state=` cũ vẫn được chấp nhận để tương thích ngược, và trang consent `/authorize` nay hiển thị host và tên của app đang xin quyền.
- Một phiên MCP qua HTTP nhàn rỗi quá lâu (30+ phút) nay tự đóng, server tự giới hạn tối đa 500 phiên đồng thời và 20 phiên cho mỗi credential, và một lượt `initialize` mới được kiểm một lần với backend Webcake (đóng phiên với 401 nếu JWT bị từ chối) trước khi tạo phiên — nên một đợt gọi `initialize` giả không còn đẩy được phiên thật ra ngoài hay làm cạn tài nguyên tiến trình.
- `upload_images` và lượt re-host ảnh/font tự động khi lưu nay nhận response không có `content-type` hoặc `application/octet-stream` bằng cách nhận diện magic bytes của file, thay vì bỏ qua nó; loại file không còn bị đoán theo URL hay `#hash` nữa.
- Tham số `width` và `band_height` của `render_preview` nay bị kẹp trong khoảng 320–1920 và 200–4000, thay vì nhận mọi giá trị.

## [1.17.1] - 2026-12-01

### Fixed
- Luồng OAuth của remote connector đã hosted nay từ chối các yêu cầu Dynamic Client Registration và `/authorize` có `redirect_uri` không phải callback của một MCP client đã biết (claude.ai, claude.com, chatgpt.com, platform.openai.com, vscode.dev, insiders.vscode.dev) hoặc URI loopback dạng `http://localhost`, thay vì chấp nhận bất kỳ URL `http(s)` tuyệt đối nào; có thể thêm host khác qua `WEBCAKE_OAUTH_REDIRECT_HOSTS`.
- Bước `/authorize` của OAuth nay đặt một cookie ngắn hạn gắn yêu cầu đang chờ với đúng trình duyệt đã khởi tạo nó, và `/oauth/callback` từ chối hoàn tất nếu thiếu cookie đó, nên một link đăng nhập mang `state` của người khác không còn gắn được đăng nhập của nạn nhân vào client của kẻ tấn công.
- Remote HTTP server nay không còn nhận tham số query `api_base`/`app_base`/`builder_base` hay bất kỳ header `x-webcake-*-base` nào từ caller, chặn đường cho một caller từ xa chuyển hướng lời gọi backend sang host tuỳ ý họ chọn; và `x-webcake-env: local` nay bị bỏ qua trừ khi chính server đang chạy với `WEBCAKE_ENV=local`.
- Header `x-webcake-jwt` rỗng nay được coi như thiếu credential khi OAuth đang bắt buộc, thay vì được chấp nhận như một credential đã có.

### Internal
- Nâng dependency `zod` từ 3 lên 4 để vá GHSA-mrhx-c7xc-m3w5, và chuyển phần sinh schema của tool storefront sang dùng `z.toJSONSchema` có sẵn của zod 4, bỏ dependency `zod-to-json-schema`.

## [1.17.0] - 2026-11-28

### Fixed
- `clone_page` và `ingest_html`/`ingest_url` với `intent:'clone'` nay bỏ các lớp cookie/consent/newsletter, modal quảng cáo và widget chat (bấm nút chấp nhận/đóng của chúng trước, cả tiếng Việt và tiếng Anh) trước khi đo, thay vì chụp luôn chúng vào thiết kế.
- `clone_page` và `ingest_html`/`ingest_url` với `intent:'clone'` nay biến thanh header cố định (fixed) của trang thành sticky native của section đầu tiên, thay vì một lớp overlay nổi, miễn là trang có chừa khoảng trống cho nó.
- `clone_page` và `ingest_html`/`ingest_url` với `intent:'clone'` nay nhìn xuyên qua một lớp `div` bọc đơn bên trong `<main>` cao (ví dụ `<main><div>…`) khi tách nó thành các section, và section trong suốt hoàn toàn nay lấy màu nền của lớp bọc mà nó được tách ra thay vì lấy màu nền của trang; band rỗng còn sót lại do header cố định (một khoảng đệm) không còn trở thành một section trống riêng.
- `clone_page` và `ingest_html`/`ingest_url` với `intent:'clone'` nay vẽ badge hoặc nhãn đặt tuyệt đối (absolute) đè lên một link (ví dụ nhãn "MUA 1 TẶNG 1" trên một mục menu) thành box và text riêng, thay vì gộp nó vào chung một đoạn text của link.
- `clone_page` và `ingest_html`/`ingest_url` với `intent:'clone'` nay giữ lại trường nhập nằm ngoài mọi `<form>` (ví dụ ô tìm kiếm độc lập) dưới dạng một box có nền cùng placeholder, thay vì bỏ hẳn nó.
- `clone_page` và `ingest_html`/`ingest_url` với `intent:'clone'` nay đo các phần tử con của một lớp bọc kích thước 0 và không clip (ví dụ thẻ `<a>` inline bọc một item ticker đặt tuyệt đối), thay vì bỏ qua chúng vì coi là ẩn.
- `clone_page` và `ingest_html`/`ingest_url` với `intent:'clone'` nay giữ `font-family` tự host kèm fallback chung của nó (ví dụ `'pangea', sans-serif`) thay vì rơi về font serif mặc định của trình duyệt trong lúc font còn đang tải.
- `clone_page` và `ingest_html`/`ingest_url` với `intent:'clone'` nay ẩn các phần tử mà bản mobile thực sự loại bỏ (ví dụ menu desktop gập thành nút burger) mỗi khi cùng band section đó có mặt trên mobile, thay vì chỉ ẩn khi phần lớn phần tử của section đã khớp; một header desktop trước đây khớp quá ít không còn bị thu nhỏ và chen chúc trên mobile nữa.

## [1.16.2] - 2026-11-28

### Fixed
- `login` và luồng OAuth connect nay cũng lấy thêm session id landing (`wsid`, tức cookie `lwsid` của SPA) cùng với JWT, và các lượt gọi persistence gửi nó lên backend dưới dạng header `x-session-id` (lấy từ thông tin đăng nhập đã lưu, biến môi trường `WEBCAKE_SESSION_ID`, hoặc header request `x-webcake-session-id`); route `/users/@me` của backend yêu cầu header này và trước đó bị lỗi khi thiếu nó.

## [1.16.1] - 2026-11-25

### Fixed
- Công thức ước lượng chiều cao chữ của `validate_page` nay khớp với giá trị `line-height: 1.5` thật của renderer (trước đó giả định 1.4), nên một `text-block` không đặt `styles.lineHeight` không còn bị báo thiếu chiều cao khoảng 7% và bị phần tử phía dưới tràn đè lên; công thức chiều cao badge/pill trong generation guide cũng được cập nhật theo.

## [1.16.0] - 2026-11-25

### Added
- `list_pages`, `find_pages`, `get_page`, `update_page`, `add_section`, `patch_page` và `publish_page` nay nhận thêm tham số `organization_id` (một id tổ chức, hoặc `'personal'`) để giới hạn lượt gọi vào đúng tổ chức của trang; với tài khoản có 2+ tổ chức và chưa chọn tổ chức nào, các tool này trả về `ok:false reason:'organization_required'` kèm danh sách tổ chức, thay vì âm thầm không thấy trang.
- `get_page` nay ghi nhớ trang thuộc tổ chức nào, nên các lượt gọi `update_page`/`add_section`/`patch_page`/`publish_page` sau đó trên cùng `page_id` tự xác định tổ chức mà không cần hỏi lại.
- Phản hồi "không tìm thấy trang" từ `get_page`, `patch_page`, hoặc `publish_page` nay kèm `organization_hint` khi tài khoản có nhiều tổ chức, gợi ý khả năng `organization_id` bị sai hoặc thiếu.

## [1.15.0] - 2026-11-23

### Added
- Danh mục route của `api_find`/`api_get`/`api_call` nay có thêm `get:/api/v1/pages/options`, một endpoint lấy danh sách trang dạng gọn, lọc được, trên backend Webcake.

## [1.14.0] - 2026-11-23

### Added
- `ingest_html` và `ingest_url` với `intent:'clone'` nay đo trang không phải export dạng canvas tuyệt đối bằng một trình duyệt thật, giống cách `clone_page` làm, và trả về một `draft_id` dựng sẵn (`mode:'browser_clone'`) để lưu bằng `create_page`; không có trình duyệt trên host thì quay về AST tĩnh kèm cảnh báo giải thích lý do.
- `clone_page` nhận thêm `base_url` đi cùng `html` thô, để ảnh, stylesheet và font tương đối của một trang đã lưu/export load đúng theo URL gốc của trang.
- `clone_page` nay dựng accordion và FAQ (`<details>`, Bootstrap collapse, `aria-expanded`) thành một nhóm click-để-thu-gọn, và các bộ tab (`[role=tabpanel]`, `.tab-pane`) thành một carousel chuyển bằng chính nút tab của nó, thay vì làm phẳng cả hai thành nội dung tĩnh.
- `clone_page` nay mang `@keyframes` của trang vào `settings.extra_css` theo đúng phần tử, cùng với xử lý `:hover`/transition đã có.
- `clone_page` nay chuyển SVG nhiều màu (logo, minh hoạ, gradient) thành `image-block` thay vì mask một màu; icon một màu vẫn giữ `svgMask` gốc.

### Fixed
- `clone_page` và `ingest_html`/`ingest_url` nay dựng mỗi control của form (`select`, radio, checkbox, textarea, ngày/giờ, file) thành đúng kiểu field Webcake, giữ nguyên options và placeholder, thay vì biến mọi control thành một `input` trơn.
- `clone_page` nay đo nguyên khối một `<form>` được chọn làm band/root của clone thay vì làm rớt input của nó, nhận cả form submit bằng JavaScript không có thẻ `<form>`, và gộp một control radio/checkbox ẩn sau nhãn tự vẽ thành một field thay vì vẽ nhãn hai lần.
- Các mục `form_fields` của `ingest_html`/`ingest_url` nay mang theo placeholder, options và nhãn (label bọc ngoài, `aria-label`, `legend`) cùng một object `webcake: {type, specials}` có thể dán thẳng làm con của form, và nay cũng nhận diện form không có thẻ `<form>`; một section chứa form giữ nguyên chữ và ảnh xung quanh thay vì mất chúng.
- `validate_page` nay cảnh báo khi một `form` không có `button` nào trong số con trực tiếp, vì form như vậy không thể submit được.
- Chữ trong một `group`, slide carousel hoặc form do `clone_page`/`ingest_html`/`ingest_url` dựng nay không còn nới quá khung chứa, hết các cảnh báo tràn chữ giả.

## [1.13.7] - 2026-11-22

### Fixed
- `install` nay ghi config Claude Desktop vào mọi vị trí Claude có thể đọc trên Windows (container gói Store/MSIX, `Claude-Data`, `%APPDATA%\Claude`) thay vì đoán một nơi, bỏ BOM UTF-8 trước khi parse config có sẵn, và cảnh báo khi Claude Desktop đang chạy (phải thoát hẳn rồi mở lại để nạp server). `uninstall` dọn mọi vị trí đó. `install.ps1` làm tương tự.

## [Unreleased]

### Fixed
- `install` nay ghi config Claude Desktop vào mọi vị trí Claude có thể đọc trên Windows (container gói Store/MSIX, `Claude-Data`, `%APPDATA%\Claude`) thay vì đoán một nơi, bỏ BOM UTF-8 trước khi parse config có sẵn, và cảnh báo khi Claude Desktop đang chạy (phải thoát hẳn rồi mở lại để nạp server). `uninstall` dọn mọi vị trí đó. `install.ps1` làm tương tự.

## [1.13.6] - 2026-11-20

### Fixed
- `update_page`/`patch_page` nay không còn tính diff theo từng section với một trang có hai element dùng chung id (điều mà chính editor Webcake vẫn cho phép) — vì bộ patch của backend sẽ sửa node nào gặp trước trong hai node đó, nên lượt lưu nay chuyển sang ghi cả cây thay vì có rủi ro sửa nhầm node.
- Các op patch áp dụng cục bộ của `patch_page` nay duyệt cây theo đúng thứ tự bộ patch của backend dùng (tiền thứ tự theo chiều sâu, `page` trước `popup`) và từ chối đúng các op sai dạng mà backend cũng từ chối (chèn ở cấp cao nhất một node không phải `section`/`popup`, hoặc `set` làm đổi `type` của chính một section/popup), nên kết quả patch được cache cục bộ không còn lệch khỏi những gì backend thực sự đã lưu.
- `patch_page` trên một trang đang chạy nay không còn báo `patched:true` mà thực chất không ghi gì khi bản cache của trang đã cũ và vô tình cho diff rỗng so với bản mới — nay nó xác nhận version hiện tại của trang với backend trước khi coi diff rỗng là bằng chứng không có gì thay đổi.
- Bước auto-publish của `publish_page` và `create_page` nay chỉ chuyển version được cache/served của trang sang version mà chính lượt publish đó vừa ghi sau khi xác nhận đó đúng là version hiện tại của backend, và xoá cache nếu có một lượt lưu từ editor chen vào giữa — khép lại một race trước đây có thể khiến một `update_page` sau đó âm thầm làm mất một thay đổi vừa lưu từ editor Webcake trong lúc publish.
- `update_page` không có `base_version` rõ ràng và không có lượt đọc cả cây qua `get_page`/`patch_page`/`create_page` nào trước đó trong phiên hiện tại nay bị từ chối với `reason:"unverified_overwrite"` thay vì cứ chạy khi lượt ghi vô tình không xoá id element nào, vì không có gì cục bộ gắn cây đang gửi với một version đã biết của trang đang chạy.
- `get_page({ outline: true })` và `get_page({ element_id })` (một phần của trang) nay không còn được ghi nhớ làm mốc để một `update_page` ghi cả cây sau đó so sánh; chỉ một lượt `get_page` đọc cả nguồn đầy đủ mới được tính là mốc.
- Một bản cache cục bộ của nguồn trang nay chỉ được tin dùng mà không hỏi lại backend khi mốc version của nó là đúng `source_hash` (md5); mốc `updated_at` có độ chính xác tới giây không còn được coi là chính xác tuyệt đối, khép lại một khoảng hở mà một lượt lưu xảy ra trong cùng giây với một lượt đọc đã cache có thể không bị phát hiện.
- Một lượt lưu bị timeout hoặc lỗi mạng trong `update_page`/`patch_page` nay giữ draft để thử lại đúng bằng cây sẽ được lưu (ảnh đã được rehost, link CSS font đã được áp) thay vì cây trước khi lưu, nên việc thử lại sau một lượt lưu thực ra đã thành công được nhận diện đúng là đã xong.

## [1.13.5] - 2026-11-20

### Fixed
- `update_page`/`patch_page` không còn bị chặn bởi một event click mà chính editor Webcake đã lưu với `action:null` (một event được thêm qua picker EventTrait của editor trước khi chọn hành vi, và renderer đơn giản bỏ qua nó) — page schema nay chấp nhận giá trị `null` cho `action` của event, cùng với giá trị animation lặp `repeat:"infinite"` đã hỗ trợ trước đó, nên một trang đang chạy mang một trong hai giá trị này không còn bị validate cả cây từ chối khi sửa.

## [1.13.4] - 2026-11-20

### Changed
- Tất cả tool chỉ-đọc (`get_generation_guide`, `list_elements`, `get_element`, `get_page_schema`, `new_element`, `new_page_skeleton`, `validate_page`, `compute_layout`, `ingest_html`, `ingest_url`, `search_images`, `get_icon_svg`, `render_preview`, `list_organizations`, `list_pages`, `find_pages`, `get_page`) nay khai báo rõ `destructiveHint:false`, giúp các MCP client và người review directory thấy rõ tính không phá hủy của các tool này thay vì để trống annotation.

## [1.13.3] - 2026-11-20

### Fixed
- `settings.thumbnail`/`settings.favicon` không còn bị thành URL resize `sNaN` lỗi 404 sau khi lưu qua MCP rồi publish lại từ editor: bước rehost nay bỏ qua `content.pancake.vn` (CDN resize của chính editor) thay vì thay một URL đang hoạt động của editor bằng bản sao thiếu thông tin kích thước.
- `publish_page` nay tự sửa URL thumbnail/favicon `sNaN` đã lỗi sẵn trong trang trước khi build và publish, thay vì publish lại nguyên bản lỗi đó.
- `update_page` và `add_section` nay file ảnh được rehost vào đúng organization của trang khi không có organization nào khác được xác định, nhờ vậy route upload vào collection trả về URL mang đủ thông tin kích thước mà bước publish của editor cần.

## [1.13.2] - 2026-11-20

### Added
- Danh mục có thêm element `live-comment` (luồng bình luận kiểu livestream cuộn lên trên một ô input giả), kèm tài liệu đầy đủ trong `get_element`/`list_elements`/`new_element`, seed khớp editor, tự sửa các hình dạng dễ crash khi lưu, và `validate_page` kiểm tra nguồn dữ liệu (`dataSourceType`/`datasetId`/`formId`), các mảng `config.commentItemBackground`/`commentInputBackground` bắt buộc, cùng liên kết `popupId`/`formId`.

### Changed
- `update_page`, `patch_page`, `add_section` nay kiểm tra việc ghi trang đang chạy dựa trên đúng phiên bản phía server của nguồn mà model đọc gần nhất (qua `get_page` hoặc một lần `patch_page`/`add_section` trước đó trong cùng phiên) thay vì một fingerprint tính cục bộ, nên một lần lưu có thể đè mất thay đổi của editor, của agent khác, hoặc của chính lần sửa trước trong phiên này giờ bị chặn chắc chắn với `page_changed_externally` thay vì ghi đè âm thầm.
- `update_page` và `patch_page` nay chỉ gửi phần section thực sự đổi của nguồn (qua endpoint `patch_page_source` của backend) thay vì cả cây mỗi khi phần đó nhỏ hơn, và quay về ghi cả trang khi backend cũ hoặc khi backend từ chối các op đã tính; nhờ vậy hầu hết các lần sửa một element chỉ còn một request nhỏ thay vì một vòng đọc-rồi-ghi toàn trang.
- Sau khi `update_page`/`patch_page`/`add_section` ghi thành công, nguồn trang kết quả được cache ngay từ lần ghi đó, nên một lần `get_page` hoặc sửa tiếp theo ngay sau không còn phải tải lại trang.
- `patch_page` trên trang đang chạy nay tự động thử lại một lần — đọc lại trang và áp lại đúng các op — khi backend báo trang đã đổi giữa lúc đọc và lúc ghi.
- Các op `duplicate`/`move` nội bộ của `patch_page` (`REF_SPECIALS`) nay cũng remap `formId`/`popupId` của `live-comment` khi sao chép một subtree có chứa nó.

### Fixed
- Bảng `keys` của `get_element` và kiểm tra `[NO_EFFECT]` của `validate_page` nay tính đúng theo các key `specials` mà chính mã renderer của mỗi type đọc, bỏ các báo sai còn sót (ví dụ key `ggc_*` của form, `maxFile` của `input-file`, các key riêng của `timegroup`) trước đây bị báo nhầm là không có tác dụng render.
- Danh mục element, bộ preset, và bảng tra key renderer/editor nay được khai thác từ đúng bản deploy `origin/master` của renderer và editor thay vì một checkout cục bộ đã lệch, sửa một số giá trị mặc định và thông tin key bị cũ.

## [1.13.1] - 2026-11-20

### Fixed
- `update_page`, `patch_page`, `add_section` (đường fallback cho backend cũ), và việc hoàn tất một draft đã cache qua `create_page`/`patch_page`/`update_page` với `draft_id` nay đều chỉ chặn lưu vì lỗi validate do chính lần sửa này tạo ra, không còn chặn vì lỗi trang đang chạy đã có từ trước — mở rộng quy tắc trước đây chỉ áp dụng cho sửa trực tiếp qua `update_page`/`patch_page`.
- Kiểm tra `[NO_EFFECT]` của `validate_page` và bảng `keys` của `get_element` không còn coi `currentTime`/`typeTimeGroup` là có render trên mọi loại element (chỉ `timegroup` mới đọc chúng) hay `multiOption` là có render trên mọi type (chỉ `survey` mới đọc nó), và không còn báo sai `columns`, `margin`, `alignment`, `checkboxSize`, `hoveredBorder`, `imageHeight`, `imageWidth`, `head_background`, `head_color`, `row_even_background`, `row_even_color`, `row_odd_background`, `row_odd_color`, `selectedBackground`, `selectedBorder` là các key có render.
- Mô tả `fb_event_type` của element `form`, trả về qua `get_element`/`list_elements`/`new_element`, nay ghi rõ form dựng từ `new_element` mang mặc định sự kiện Facebook pixel `CompleteRegistration` của chính editor, và sự kiện này chỉ bắn khi trang có cài Facebook pixel.

## [1.13.0] - 2026-11-19

### Added
- `new_element` và skeleton của `get_element`/`list_elements` nay trả về đúng node mà editor Webcake thả ra cho type đó — màu, font, viền, kích thước mặc định, cùng children mặc định (form có ô tên/SĐT và nút submit, carousel có slide, grid có item, group-select có ba mục) — thay vì chỉ một seed cấu trúc trơn; ảnh trả về là placeholder đúng kích thước, sẵn sàng để thay bằng nội dung thật.
- `validate_page` nay cảnh báo `[EMPTY_RENDER]` khi một element render ra vô hình hoặc trống trên trang đã publish: `html-box` có `specials.html` rỗng, `rectangle` không có background/viền/shadow, `form` không có ô nhập, `select`/`radio`/`checkbox-group` không có `specials.options`, `table` không có dữ liệu nguồn, hoặc `group`/`group-select` không có children.

### Changed
- `validate_page` nay chặn (lỗi `[NOT_RENDERED]`) mọi type trong catalog mà renderer thật không có nhánh xử lý — `checkbox`, `cart-items`, `product-select`, `alertMessage` — thay vì chỉ cảnh báo với `checkbox`, và mỗi lỗi nêu rõ phương án thay thế nếu có.

### Fixed
- Element `random-number` nay seed `specials.startNumber`/`endNumber`/`jumpNumber` mặc định là `"0"`, khớp với giá trị factory mặc định của chính editor, nhờ vậy trang dựng từ `new_element`/`get_element` mà không set đủ cả ba giá trị sẽ không còn hiện đếm số bị NaN.

## [1.12.0] - 2026-11-19

### Added
- `get_element`/`list_elements` nay trả thêm `keys` (mỗi dòng là một key `specials`/`config`/`styles` mà renderer thật có đọc, kèm ý nghĩa, kiểu giá trị, enum, default, và key nào lưu trữ nhưng không có tác dụng render) và `relations` (type phải nằm trong parent nào, chứa children gì trên trang thật), khai thác từ mã renderer, các panel của editor và một bộ trang thật.
- `validate_page` nay báo key lạ trên element (kèm gợi ý "có phải bạn muốn"), key lưu trữ nhưng không render (`NO_EFFECT`), giá trị nằm ngoài enum mà picker của editor cung cấp, và con đặt dưới parent type mà nó chưa từng nằm trong đó trên trang thật.
- `validate_page` nay chặn `settings.extra_css` chứa `</style>`, `<script>` hoặc comment HTML, vì nội dung này được chèn thẳng vào tag `<style>` và sẽ thoát ra khỏi đó để chạy như markup của trang.
- `get_page` có thêm `outline:true` (cây rút gọn mỗi element một dòng: id, type, text, khung desktop/mobile, cờ ẩn/events) và `element_id` (chỉ trả về subtree của element đó kèm `parent_id`, `root` và đường dẫn id), nhờ vậy agent đọc được cấu trúc trang mà không cần lấy toàn bộ source.
- `patch_page` có thêm 4 op mới: `move` (đổi parent và/hoặc thứ tự của element, giữ nguyên vị trí hiển thị trừ khi có `left`/`top`), `duplicate` (sao chép sâu một element với id mới, remap event nội bộ, có thể lệch vị trí theo từng bản copy), `style` (chỉ merge `styles`), và selector `match` (`type`/`text`/`section_id`/`within`) mà `update`/`style`/`remove` có thể dùng thay cho một `id` duy nhất, áp dụng cho mọi kết quả khớp tới một `limit`.
- `patch_page` nay báo `dangling_events` khi `remove` xoá một element mà event của element khác (`open_popup`, `scroll_to`…) vẫn đang nhắm tới.
- `clone_page` nay dựng lại slider (Swiper, Slick, Splide, Owl Carousel, Bootstrap carousel, Glide, Flickity, Keen, Embla) thành `carousel` kiểu native với children `slide` kiểu native, thay vì chụp tĩnh.
- `clone_page` nay chuyển embed YouTube/Vimeo hoặc tag `<video>` thành element `video` kiểu native thay vì iframe `html-box`.
- `clone_page` nay nhận diện modal/dialog bị ẩn khi tải là element `popup` (kèm liên kết/nút mở nó được gắn event `open_popup`) và link neo trong trang thành event `scroll_to`, thay vì để chúng là markup vô tác dụng.
- `clone_page` nay gỡ khung cuộn nội bộ của trang gốc và cuộn qua trang chậm trước khi đo, để ảnh lazy-load và nội dung hiện khi cuộn được chụp đầy đủ thay vì trống; một `<main>` cao bọc nhiều khối full-width được tách thành các section riêng.
- `clone_page` nay ghép desktop và mobile toàn cục theo khung section (ưu tiên DOM path, sau đó theo nội dung hiển thị) thay vì chỉ theo vị trí, và không còn ẩn nội dung trên mobile đối với section có độ tin cậy khớp thấp.
- Bước auto-fix layout của `clone_page` nay tin vào chiều cao đã đo của text (`config.virtualHeight`) thay vì đo lại bằng font metrics, và chỉ phình container hoặc đẩy phần tử liền kề theo đúng phần tràn thực tế, không theo mọi chỗ chồng mép đã khai báo.

### Changed
- `update_page` và `patch_page` (sửa trang đang chạy) nay không còn từ chối lưu vì lỗi validate mà trang đã có từ trước khi sửa; chỉ lỗi do chính lần sửa này tạo ra mới chặn lưu, và số lỗi có sẵn được báo riêng.
- `clone_page` nay chỉ lấy stylesheet icon font vào `settings.bhet` khi nó được phục vụ từ CDN icon/font công khai đã biết, thay vì mọi link stylesheet có trong head của trang.
- CSS `:hover`/`transition` và URL link icon font mà `clone_page` lấy được nay được lọc trước khi ghi vào `settings.extra_css`/`settings.bhet`, để markup có thể thoát khỏi tag `<style>` hoặc URL bất thường bị loại bỏ.
- `clone_page` nay chỉ coi nguồn video/iframe cùng origin, `http(s)` là có thể nhúng, và chặn kết nối WebSocket ra ngoài trong lúc đo (tăng cường chống SSRF bên cạnh các kiểm tra host riêng tư/link-local đã có).
- Văn bản trong `clone_page` nay giữ nguyên mọi màu CSS (kể cả `hsl`/`oklch`/…) dưới dạng `rgba()` mà color picker của editor hiểu được, thay vì chỉ những màu đã chuẩn hoá từ trước.

### Internal
- Thêm `scripts/mine-renderer.mjs`, `scripts/mine-editor.mjs` và bộ dữ liệu key của element (2.614 key trên 48 type) khai thác từ renderer thật, panel editor và 130 trang thật, làm nền cho bảng tham chiếu key mới của `get_element` và các kiểm tra key của `validate_page`.

## [1.11.0] - 2026-11-19

### Added
- Ba tool mới `api_find`, `api_get`, `api_call` cho phép gọi toàn bộ API của landing_page_backend mà token của tài khoản có quyền truy cập, vượt ra ngoài phạm vi các tool chuyên biệt (dataset, domain, form data, tag, UTM, campaign, thư viện media, tổ chức/nhóm, cài đặt trang…); `api_find` tìm kiếm và mô tả một operation, `api_get` chạy các GET chỉ đọc, `api_call` chạy mọi phương thức, các write mặc định `dry_run` và từ chối các route đã có tool chuyên biệt đảm nhiệm (`create_page`, `update_page`, `add_section`, `publish_page`, `upload_images`, `list_organizations`…) hoặc là thao tác không thể hoàn tác ở cấp tài khoản (xoá trang/domain, thành viên tổ chức, phân quyền, thanh toán, thông tin đăng nhập).
- `clone_page` nay tái tạo nhiều hiệu ứng của trang bằng setting có sẵn thay vì custom code: gradient (kể cả chữ gradient), `filter`/`backdrop-filter` (blur), và animation xuất hiện kiểu AOS / animate.css / WOW được map vào `config.animation`.
- `clone_page` nay chuyển header dính (sticky/fixed) thành sticky kiểu native của section, và hộp `overflow:hidden` có nội dung tràn ra ngoài mép thành một group cắt (`specials.custom_css: overflow:hidden`) thay vì kéo phần tràn vào lại bên trong.
- `clone_page` nay lấy luôn các rule `:hover` và transition CSS của trang gốc thành `settings.extra_css` giới hạn theo `#w-<id>` của element, vì không có setting native nào xử lý trạng thái hover.
- `clone_page` nay lấy stylesheet icon font vào `settings.bhet` và font `@font-face` tự host vào `settings.fontGroups` (file font được re-host khi lưu).
- Văn bản trong `clone_page` nay đo theo content box (đã trừ padding và border) và giữ nguyên các đoạn inline có màu/đậm/nghiêng/gradient dưới dạng `<span style>` thay vì làm phẳng thành chữ thường.

### Changed
- `validate_page` và bước auto-fix layout nay coi một group cắt (`specials.custom_css` có `overflow:hidden`) là chủ ý: children tràn ra ngoài mép group không còn bị cảnh báo off-canvas hay bị kéo vào lại / không còn làm group tự phình ra để chứa con.
- Mỗi lần lưu (`create_page`/`update_page`/`add_section`/`patch_page`) nay cũng xoá các rule trong `settings.extra_css` chỉ nhắm vào id của element không còn trên trang.

### Fixed
- `upload_images` và luồng tự re-host ảnh khi lưu không còn bị lỗi 406 từ host builder khi tra thư mục gốc bộ sưu tập của tổ chức hoặc khi upload vào đó.

## [1.10.0] - 2026-11-19

### Added
- Tool mới `clone_page` clone bất kỳ trang web nào (kể cả trang render bằng JavaScript như React/Vue/Next) bằng cách đo trực tiếp trong trình duyệt Chrome headless ở cả độ rộng desktop (1200px) và mobile (420px), rồi dựng lại thành source landing page với layout mobile đo thực tế thay vì chỉ scale đơn giản từ desktop sang mobile; kết quả được lưu nháp dưới dạng `draft_id` để dùng với `create_page`.
- `validate_page` nay chặn thêm nhiều dạng input làm sập renderer build trang thật: `specials.code` của `spin-wheel` không phải chuỗi, `specials.html` của `html-box`/`editor-blog` không phải chuỗi, `specials.text` của `text-block`/`button` không phải chuỗi, `grid` không có children, `carousel` có `children` không phải array, và `gallery` có `config.thumbnailPosition` khác `top`/`bottom`/`left`/`right`.
- `validate_page` nay từ chối `specials.language` của `countdown` nếu không phải chuỗi, và cảnh báo khi một element đặt `events` trên loại mà publisher lặng lẽ bỏ qua events (`video`, `carousel`, `slide`, `popup`, `notify`, `spin-wheel`, `table`, `grid`, `grid-item`, `auto-number`, `random-number`, `list-product`, `search-list-product`, `group-select`, `group-select-item`).
- Mỗi lần lưu (`create_page`/`update_page`/`add_section`/`patch_page`) nay chạy thêm một bước tự sửa lỗi (auto-repair) trước khi validate, tự âm thầm sửa các input mà renderer sẽ sập hoặc render sai: thiếu `settings.width_section`/`options`/`popup`, `settings.fontGeneral` bị bọc dấu nháy, mã locale (ví dụ `vi`/`en`) trong `specials.language` của `countdown`, thiếu `specials.field_placeholder` trên `select`/`country-select`/`group-select-item`, event không có `action`, style `borderRadius` là số, `animation.repeat` là chuỗi, và `grid` rỗng (tự thêm một `grid-item`).
- `page-schema.json` nay nhận các giá trị do chính editor ghi ra: `config.animation.repeat` dạng `"infinite"` (hoặc bất kỳ chuỗi nào), `options.mobileOnly` dạng `null`, và key `colorBtn` trong config theo breakpoint của `list-product`.

### Changed
- `checkbox-group` và `radio` không còn được coi là element kiểu container (chúng không bao giờ render `children`; các lựa chọn nằm trong `specials.options`), nên `validate_page` nay báo lỗi nếu có children đặt dưới các element này.
- Sửa lại nhiều mô tả element trả về từ `get_element`/`list_elements` cho đúng với hành vi renderer thật, gồm `text-block` với `styles.background` (renderer luôn tự ép clip phần chữ nên không còn cần `-webkitBackgroundClip`), các specials của `commerce` (cart-quantity/search-list-product/table), giá trị mặc định `showDay`/`showHour`/`showSecond` của `countdown`, specials của `notify`/`spin-wheel`/`survey`, và vị trí của `popup` (popup nằm trong mảng `popup` riêng ở cấp cao nhất).
- Seed mặc định của các element `line`, `button`, `countdown`, `notify` nay khớp sát hơn với kích thước/style mặc định của chính editor (ví dụ `button` seed ở 139×40, `countdown` ở 232×52, `notify` nay có sẵn viền/bo góc mặc định và `notiPos` được ghim sẵn).
- `defaultSettings()` nay seed `settings.fontGeneral` bằng tên font trần (ví dụ `"Roboto"`) thay vì giá trị CSS font-family có dấu nháy, đúng với cách renderer tự thêm dấu nháy lúc build.
- `get_generation_guide` và instructions của server nay ghi rõ những loại element nào bị bỏ `events` lúc publish, và `fontSize`/`letterSpacing`/`margin*`/`padding*` phải là số px thuần (chuỗi có đơn vị như `"1.5rem"` sẽ bị cắt cụt lúc build).

### Internal
- Thêm `scripts/render-check`, `scripts/fuzz-render`, `scripts/mine-pages` để kiểm chứng model element và tài liệu so với renderer `landing_page_build` thật cùng một tập trang thật; thêm `scripts/clone-check` để chấm điểm kết quả `clone_page` so với renderer thật.

## [1.9.0] - 2026-11-19

### Changed
- Một JWT Webcake bị backend từ chối nay được đánh dấu "chết" trong một store chung (Redis + Postgres) thay vì chỉ nằm trong bộ nhớ của một process, nên mọi instance server remote phía sau load balancer đều trả 401 cho nó, và OAuth token bọc quanh JWT đó bị revoke ở mọi nơi.
- Khi nhiều cửa sổ IDE có server stdio cùng gặp token hết hạn tại một thời điểm, nay chúng dùng chung một lần mở Connect trên trình duyệt qua một file lock trên máy, thay vì mỗi cửa sổ tự mở một tab riêng; các cửa sổ còn lại sẽ lấy luôn token mà cửa sổ đầu tiên lưu được.

## [1.8.0] - 2026-11-19

### Added
- Server stdio nay tự phát hiện `WEBCAKE_JWT` đã hết hạn hoặc bị backend từ chối, tự mở lại trang Connect trên trình duyệt, rồi thử lại tool bị lỗi một lần với token mới.
- Server HTTP remote nay trả về 401 kèm `WWW-Authenticate` khi JWT Webcake phía sau session OAuth đã hết hạn hoặc bị backend từ chối, để Claude/ChatGPT tự mở lại trang Connect.

### Changed
- Token JWT Webcake mới hơn được lưu từ lần đăng nhập sau nay thắng một `WEBCAKE_JWT` đã hết hạn được ghim trong config MCP của IDE.
- Access token OAuth nay thắng một giá trị `?jwt=`/`x-webcake-jwt` cũ còn mang JWT đã hết hạn.
- Việc refresh token OAuth và resolve access token nay từ chối một JWT Webcake đã "chết" thay vì cấp lại nó vô hạn.

### Fixed
- 3D scene trên trang web guide không còn nhấp nháy các label dồn ở góc trên-trái khi three.js đang tải; canvas và label nay chỉ hiện dần sau khi khung hình đầu tiên được vẽ, và chỗ cho nút tạm dừng/phát được giữ sẵn từ đầu để panel không bị giãn cao khi nút xuất hiện.

## [1.7.0] - 2026-11-05

### Added
- `install` nay có thêm cờ `--dev` để mở lại wizard từng bước kiểu cũ (chọn environment, đăng nhập hoặc dán JWT, chọn organization, chọn IDE) cho ai vẫn muốn dùng.
- `install` nay backup file config của IDE trước khi sửa (`<file>.webcake-landing-mcp-backup`), còn file config nào không thực sự thay đổi thì được giữ nguyên, không viết lại.
- `uninstall` nay cũng dọn khối `servers` (khóa riêng của VS Code) bên cạnh `mcpServers`, và xóa luôn file `~/.vscode/mcp.json` cũ do các bản trước ghi ra.
- Trang web guide nay có thêm một 3D scene (three.js, chỉ tải khi mục đó gần tới khung nhìn, có danh sách bước dạng text làm phương án dự phòng) minh họa bốn điểm dừng khi dựng một trang: bạn, AI, Webcake MCP, và Webcake.

### Changed
- `install` khi không truyền cờ nay không hỏi gì cả: nhắm vào environment `prod`, mở trình duyệt tới trang "Connect" một chạm, và tự cấu hình mọi ứng dụng AI phát hiện được trên máy, thay vì đi qua wizard hỏi environment/auth/org/IDE.
- `install` nay viết config VS Code vào khóa `servers` kèm `type: "stdio"` thay vì `mcpServers`, vì khóa cũ khiến VS Code không bao giờ hiện server.
- `install` nay thêm entry MCP cho Claude Code với `--scope user` thay vì chỉ áp dụng cho folder hiện tại.
- `install` nay không còn dừng cấu hình các IDE còn lại khi một IDE bị lỗi; lỗi đó được báo ra còn các IDE khác vẫn được cấu hình tiếp.
- Giao diện trang web guide được làm lại theo phong cách "liquid glass", và độ tương phản chữ được nâng lên đạt chuẩn 4.5:1 ở cả chế độ sáng/tối, desktop/điện thoại.

### Fixed
- Khối lệnh cài đặt trên trang web guide không còn bị tràn trên màn hình điện thoại hẹp.
- Phần FAQ trên trang web guide không còn khẳng định mã đăng nhập không bao giờ bị lưu; nay giải thích đúng là cài trên máy thì mã chỉ nằm trên máy, còn dùng link thì mã nằm trong link đó.

## [1.6.2] - 2026-10-27

### Fixed
- `expand` nay đồng bộ `properties.field_default` của field element theo `specials.field_name`: bật cho các cột hệ thống của editor (`phone_number`, `full_name`, `email`…) và tắt cho mọi field khác, nên một field tùy ý sẽ không còn bị khóa ID vĩnh viễn ngay từ đầu, còn cột hệ thống thì luôn được khóa đúng như editor.
- `validate_page` nay cảnh báo khi `specials.field_name` là một biến thể tự đặt của cột hệ thống (ví dụ `phone`/`sdt`/`dien_thoai` thay cho `phone_number`, `name`/`ho_ten` thay cho `full_name`), vì editor dành riêng các tên chuẩn đó và field có thể sẽ không bao giờ đổi được sang tên cột hệ thống về sau.
- Ví dụ field `single_input` và tài liệu nay dùng field_name chuẩn `phone_number` thay vì `phone`.

## [1.6.1] - 2026-10-21

### Fixed
- `publish_page` nay tra cứu danh sách domain đã xác minh của account (`GET /api/v1/domains/all`) và publish đúng vào domain theo đúng dạng account đã lưu: khớp chính xác thì giữ nguyên, lệch www/non-www thì tự sửa về dạng đã lưu (báo qua trường `domain_note` mới), còn một `custom_domain` tường minh mà account chưa từng thêm sẽ bị từ chối với `reason:"domain_not_in_account"` kèm danh sách domain gợi ý, thay vì publish vào một domain record không tồn tại.

## [1.6.0] - 2026-10-14

### Added
- Route screenshot self-hosted phía sau `render_preview` nay giới hạn số lượt chụp Playwright chạy đồng thời theo `RENDER_SCREENSHOT_CONCURRENCY` (mặc định 2), các request vượt quá sẽ xếp hàng thay vì tạo không giới hạn browser context, đồng thời đóng instance Chromium khi rảnh quá `RENDER_SCREENSHOT_IDLE_MS` (mặc định 5 phút, 0 để giữ chạy mãi mãi), giúp giới hạn mức dùng RAM trên các VPS tự host cấu hình nhỏ.

## [1.5.11] - 2026-10-13

### Fixed
- HTTP server nay trả lời request `HEAD` giống như `GET` trên mọi route công khai chỉ-đọc (`/privacy`, `/privacy-policy`, `/terms`, `/tos`, `/favicon.ico`, `/favicon.png`, `/favicon.svg`, `/icon.png`, `/icon.svg`, `/apple-touch-icon.png`, `/og.png`, `/og.svg`, `/`, `/health`, và các endpoint metadata OAuth), khắc phục việc các công cụ kiểm tra link (bao gồm form nộp hồ sơ connector-directory) dò bằng `HEAD` và trước đây nhận về 404.

## [1.5.10] - 2026-10-13

### Changed
- Viết lại toàn bộ mô tả tool và tham số (`new_element`, `new_page_skeleton`, `validate_page`, `layout`, `ingest_html`, `ingest_url`, `search_images`, `get_icon_svg`, `render_preview`, `upload_images`, `create_page`, `find_pages`, `get_page`, `update_page`, `add_section`, `patch_page`, `publish_page`, `get_element`) để chỉ nêu đúng thực tế mỗi tool làm gì, nhận vào gì, trả về gì, bỏ các hướng dẫn về việc nên gọi tool nào tiếp theo để tuân thủ chính sách của Connectors Directory.
- Chuyển phần hướng dẫn trình tự gọi tool đã bị loại bỏ (tọa độ, element, validate, trang tham chiếu, ảnh, icon, lưu trang, kiểm tra hình ảnh, publish) vào một mục "TOOL NOTES" mới trong generation guide trả về từ `get_generation_guide`.

### Fixed
- `ingest_url` nay áp dụng cùng chính sách chống SSRF cho việc fetch trang như khi fetch stylesheet: chặn host private, loopback, và link-local, và các redirect được theo dõi thủ công với từng hop được kiểm tra lại (`RENDER_ALLOW_PRIVATE=1` để bỏ qua).

## [1.5.9] - 2026-10-13

### Fixed
- HTTP server nay trả về 404 (thay vì 400) khi nhận request với `mcp-session-id` không xác định, giúp client tự re-initialize thay vì bị kẹt ở trạng thái "đã kết nối" nhưng không có tool nào sau mỗi lần server restart (session được lưu trong memory nên mỗi lần redeploy sẽ làm mất toàn bộ session).

## [1.5.8] - 2026-10-13

### Fixed
- Endpoint OAuth authorize nay chấp nhận redirect URI `http://localhost`/`127.0.0.1`/`[::1]` ở bất kỳ port nào miễn là scheme, host, path, và query khớp với redirect URI đã đăng ký, khắc phục lỗi đăng nhập cho các client native như Claude Code đăng ký `http://localhost/callback` nhưng redirect về một port ngẫu nhiên khác mỗi lần.

## [1.5.7] - 2026-10-13

### Changed
- Mô tả của tool `ingest_url` và `render_preview` nay có thêm link tới tài liệu API (`docs/tools.md` cho cả hai, cùng với link tham chiếu API của Microlink cho `render_preview`), giúp dễ tìm tài liệu liên quan hơn ngay từ trong MCP client.

## [1.5.6] - 2026-10-13

### Fixed
- HTTP server nay phục vụ PNG 192px tại `/favicon.ico`, `/favicon.png`, và `/apple-touch-icon.png` (kèm thẻ `<link rel="icon">`/`<link rel="apple-touch-icon">` tương ứng trên trang landing của connector), khắc phục việc các công cụ lấy favicon bỏ qua icon chỉ-có-SVG (ví dụ Google s2 fetcher mà danh sách connector của claude.ai dùng) và hiển thị quả địa cầu mặc định.

## [1.5.5] - 2026-10-13

### Fixed
- Các tham số `page`/`source`/`sections`/`patches` của `validate_page`, `create_page`, `update_page`, `add_section`, và `patch_page` nay khai báo JSON Schema có kiểu rõ ràng (object, array, hoặc chuỗi JSON) thay vì kiểu `any` không xác định, khắc phục việc các công cụ review directory/MCP client từ chối tham số tool không có kiểu khai báo.
- `upload_images` nay được đánh dấu `destructiveHint:false`, phản ánh đúng việc tool này chỉ thêm media và không bao giờ xóa hay ghi đè dữ liệu hiện có.

## [1.5.4] - 2026-10-09

### Added
- `ingest_html` và `ingest_url` nay trả về `font_groups` (các font `@font-face` tự host của trang, đã đóng gói theo đúng dạng `settings.fontGroups`) và `typography`/`text_styles` theo từng section (các giá trị `font_size`/`mobile_font_size`/`font_weight`/`font_family`/`line_height` đã tính toán cho heading, nội dung, và CTA), nên việc clone hay adapt có thể sao chép đúng font và kích thước chữ thay vì đoán.
- `ingest_html` có thêm tham số `base_url`, và cả `ingest_html` cùng `ingest_url` nay fetch thêm các stylesheet ngoài của trang (và các `@import` của chúng, sâu hai cấp, có chặn SSRF) để lấy được các rule `@font-face` và khai báo type nằm ngoài HTML inline.
- `create_page`, `update_page`, `add_section`, và `patch_page` nay đồng bộ `settings.fontGroups` của trang đã lưu vào Font Groups của tổ chức (Font Manage trong editor) sau một lượt lưu thật, báo cáo qua trường `fonts` mới (`registered`/`merged`/`existing`/`failed`/`hotlinked`); việc này giữ cho font đã clone không bị mất ở lượt lưu kế tiếp từ editor.
- Bước tự-host ảnh trên `create_page`/`update_page`/`add_section`/`patch_page` nay cũng tự-host luôn các file font tự host (`.woff2`/`.woff`/`.ttf`/`.otf`, kể cả URL không có đuôi được đánh dấu qua fragment) được tham chiếu từ `settings.fontGroups`, upload cùng với ảnh vào bộ sưu tập media.
- `create_page`/`update_page` nay thêm link stylesheet font-weight của Google Fonts vào `settings.bhet` khi trang dùng các weight (500/600/800/200) mà build không tự tải theo mặc định; `add_section` thì trả về `font_weights_notice` vì không thể chỉnh settings của trang, nhắc gọi tiếp `patch_page`/`update_page` để áp dụng link.

### Changed
- `page-schema.json` nay có mô tả cho `settings.fontGroups` (mảng font tùy chỉnh mà build render thành `@font-face`).

### Fixed
- `settings.width_section` nay được gán mặc định `960`/`420` (desktop/mobile) khi một object `settings` viết tay bị thiếu trường này, khắc phục lỗi crash khi publish do build host đọc `width_section.mobile` mà không kiểm tra tồn tại.

## [1.5.3] - 2026-09-17

### Added
- `validate_page` nay phát hiện ảnh base64 nhúng (URI `data:image/…;base64,…`) ở bất kỳ đâu trong `specials` của phần tử, nền `styles`, gallery `item.link`, poster video, hoặc `settings` (favicon, og image, `extra_css`/`bhet`/`bbet`), và báo warning nêu rõ khóa vi phạm thay vì bỏ qua.
- `create_page`, `update_page`, `add_section`, và `patch_page` nay tự động host ảnh base64 nhúng qua cùng bước tự-host với URL ảnh ngoài: payload được decode rồi upload lên CDN của Webcake (hoặc bộ sưu tập media của tổ chức đã xác định), và URI `data:` được ghi đè thành URL đã host trong source lưu trữ, nên base64 dán vào từ tham chiếu hay người dùng không bao giờ nằm lại trong dữ liệu lưu trữ; số lượng này được tính vào báo cáo `rehost` của response.

### Changed
- Generation guide và instruction của server nay yêu cầu model không bao giờ tự sinh dữ liệu ảnh base64, vì nó đi qua kết nối MCP trong payload và vài MB ở đó có thể làm rớt kết nối, đồng thời làm rõ rằng base64 đến từ tham chiếu hay người dùng dán vào thì không cần sửa tay vì bước lưu đã tự upload.
- Cache key của bước re-host ảnh nay băm (hash) các giá trị dài hơn một URL thông thường (ví dụ payload base64 nhúng) thay vì dùng nguyên văn, giữ cho cache khử trùng lặp vẫn dùng được khi ảnh lưu là base64 dán vào.

## [1.5.2] - 2026-08-25

### Fixed
- Các giá trị màu được viết ở bất kỳ dạng CSS nào khác ngoài dạng `rgba(r,g,b,a)` kiểu cũ (hex, `rgb()`, `hsl()`, tên màu CSS, và cú pháp `rgba()` mới dùng khoảng trắng/dấu gạch chéo) — kể cả từng điểm dừng màu bên trong `linear-gradient()`/`radial-gradient()` — nay được chuẩn hóa về `rgba(r,g,b,a)` trên mọi lượt expand (`create_page`/`update_page`/`add_section`/`patch_page`/`validate_page`) cho tất cả các khóa mang giá trị màu (`color`, `background`, `backgroundTxt`, `borderColor`, `overlay`, và các khóa `*color*` khác), khắc phục việc trait màu và nền của editor Webcake hiển thị màu đen thay vì màu thực sự mong muốn.
- Giá trị `styles.color`/`backgroundTxt`/`borderColor` chỉ được đặt trên một breakpoint nay được nhân bản sang breakpoint còn lại khi lưu, vì trait màu của editor chỉ đọc từng breakpoint riêng lẻ mà không có cơ chế dự phòng desktop/mobile, trước đây khiến breakpoint thiếu giá trị hiển thị (và có thể bị lưu) thành màu đen.

### Changed
- `validate_page` nay cảnh báo khi một giá trị `styles`/`config` mang màu không thể chuyển đổi sang `rgba()` (ví dụ `var(--x)`, `color-mix(...)`), nêu rõ phần tử liên quan và cách khắc phục bằng `patch_page`.
- Generation guide và mô tả trong `page-schema.json` cho `styles.color`/`background`/`borderColor`/`overlay` nay ghi rõ yêu cầu chỉ dùng dạng rgba(), yêu cầu đặt trên cả hai breakpoint, và cơ chế tự động chuyển đổi/nhân bản.

## [1.5.1] - 2026-08-24

### Added
- `update_page` nay phát hiện khi trang đang sống đã bị chỉnh sửa bên ngoài phiên làm việc này (ví dụ trong editor Webcake) kể từ lần đọc gần nhất, và từ chối ghi đè với `reason:"page_changed_externally"` hoặc `reason:"unverified_overwrite"` thay vì âm thầm xóa mất những thay đổi đó; truyền `force:true` sau khi người dùng xác nhận để vẫn ghi đè.
- `get_page` nay trả về trường `source_version`; truyền lại giá trị này vào tham số `base_version` mới của `update_page` để việc kiểm tra tính mới của dữ liệu được chính xác.
- `update_page` và `patch_page` có thêm tham số `force` để bỏ qua bước kiểm tra mới này khi commit một draft `update` đã cache.

### Changed
- `get_page` và đường đọc nguồn dùng chung cho `update_page`/`add_section`/`patch_page` nay chuẩn hóa các giá trị style/config dạng số mà editor Webcake lưu thành chuỗi (`fontSize:"59"`, `height:"600"`, `opacity:"50%"`, `top:"unset"`, v.v.) về lại số, nên một trang đã chỉnh tay trong editor không còn bị khóa khỏi `update_page`/`add_section`/`patch_page`.
- `page-schema.json` nay chấp nhận giá trị string/null cho `top`/`left`/`width`/`height`/`zIndex`/`fontSize`/`borderWidth`/`opacity` và các trường số khác theo từng breakpoint khi đọc, đồng thời mở rộng enum `borderStyle` và `type` (trigger) của event cho khớp với các tùy chọn của chính editor (thêm kiểu viền `groove`/`ridge`/`inset`/`outset`/`hidden` và trigger sự kiện `error`/`delay`).
- `validate_page` nay cảnh báo khi `styles.top`/`left`/`width`/`height` của một phần tử không sticky mang giá trị chuỗi không phải số thuần túy, vì renderer sẽ nối thêm `px` trực tiếp và tạo ra CSS không hợp lệ.
- Các lần đọc `get_page`/`patch_page` lặp lại trên cùng một trang nay dùng lại bản sao nguồn đã cache khi backend xác nhận không có gì thay đổi kể từ lần đọc trước, tránh tải lại toàn bộ dữ liệu một cách dư thừa.

## [1.5.0] - 2026-07-23

### Added
- `search_images` nay trả về một `sizes` map trên mỗi ảnh (kích thước width/height thực tế theo px của từng biến thể src, có tính đến `dpr` cho màn hình retina) cùng trường `size_guide` giải thích cách khớp chiều rộng biến thể với chiều rộng hiển thị của ô chứa, để model chọn `src.large`/`src.large2x` cho hero, `src.medium` cho card/thumb, và `src.tiny` cho avatar thay vì đoán mò — tránh ảnh bị vỡ khi phóng to biến thể quá nhỏ và trang bị nặng vì dùng biến thể quá lớn trong ô nhỏ.

### Changed
- Quy tắc IMAGES trong generation guide nay hướng dẫn khớp kích thước biến thể với ô chứa (dùng dữ liệu `sizes`/`size_guide` mới và chiều rộng gốc của từng ảnh) thay vì quy tắc chung chung trước đây "large cho hero, medium cho card".

## [1.4.0] - 2026-07-23

### Changed
- `publish_page` nay tự động dùng lại domain đang gắn với trang khi bỏ trống `custom_domain` — giống cách modal publish của editor hoạt động, gọi `publish_page({ page_id })` đơn giản để publish lại sẽ giữ trang sống ở domain hiện có thay vì âm thầm rơi về link `/preview/<page_id>` tạm thời; domain được đọc từ `get_page_source`, nếu không có thì tra cứu qua `find_pages` theo id, và phản hồi dry-run nay ghi chú khi domain được kế thừa theo cách này. Truyền `custom_domain: ''` để chủ động ép publish không gắn domain.

## [1.3.0] - 2026-07-17

### Added
- `upload_images` và bước tự động re-host ảnh khi lưu trong `create_page`, `update_page`, `add_section`, `patch_page` nay lưu ảnh đã upload vào bộ sưu tập (media collection) của tổ chức — cùng thư viện mà trình chọn ảnh của editor đọc — tạo một bản ghi `Asset` để ảnh có thể được chọn lại trong editor, thay vì chỉ đẩy dữ liệu lên CDN công khai; phản hồi đánh dấu các mục này `collection:true` kèm `asset_id` (`upload_images`) hoặc `rehost.collection`/`rehost.collection_org_id` (đường lưu trang).
- `upload_images` có thêm tham số `in_folder` và `organization_id` để nhắm vào một thư mục cụ thể trong bộ sưu tập hoặc bộ sưu tập của một tổ chức cụ thể.

### Changed
- `upload_images` nay yêu cầu tổ chức phải được xác định trước khi lưu vào bộ sưu tập: nếu tài khoản có từ 2 tổ chức trở lên mà chưa chọn, tool trả về `ok:false` với `reason:"organization_required"` cùng danh sách tổ chức, giống cách `create_page` hoạt động; tài khoản chỉ có một tổ chức vẫn được tự động chọn, còn tài khoản không có thông tin xác thực vẫn rơi về endpoint CDN công khai như cũ.
- Ảnh upload qua đường bộ sưu tập nay được đặt tên theo URL/tên file nguồn thay vì tên chung chung `upload.<ext>`.
- Instruction của server nay yêu cầu người dùng cho phép (approve) bộ công cụ của server một lần duy nhất, ngay từ đầu, trong lúc intake (để tránh việc mỗi lần gọi tool đều bị hỏi quyền làm gián đoạn quá trình dựng trang), và chuyển bước xác định tổ chức mục tiêu qua `list_organizations` lên đầu intake, trước khi thực hiện bất kỳ công việc ảnh hoặc dựng trang nào.

## [1.2.1] - 2026-06-21

### Changed
- Instruction của server và `get_generation_guide` nay giới hạn bước visual-check chỉ trong ba trường hợp cụ thể — clone trang tham chiếu để so sánh độ trung thực pixel, người dùng yêu cầu xem hoặc xác nhận giao diện, hoặc có nghi ngờ thẩm mỹ cụ thể mà `validate_page` không thể phán xét — nên model không còn chụp màn hình mặc định sau mỗi lần build; khi cần chụp, một lần chụp duy nhất thay thế hướng dẫn lặp hai đến ba vòng trước đây, giảm token và độ trễ không cần thiết trong các build trang thông thường.

## [1.2.0] - 2026-06-21

### Added
- Tool mới `layout` tính toán chính xác tọa độ `top/left/width/height` cho cả hai breakpoint để model không cần tự tính `left`/`top` bằng tay (nguyên nhân hàng đầu gây lỗi lệch tâm); bốn chế độ — `center` (một hộp căn giữa canvas), `row` (N hộp xếp hàng ngang căn giữa trên desktop và tự động xếp chồng thành cột đơn trên mobile), `grid` (N ô đồng đều theo `cols` cột, block căn giữa; xếp chồng trên mobile), và `stack` (danh sách dọc theo cột nội dung chung trên cả hai breakpoint) — tuân theo trục page-margin (cột nội dung 80..880 desktop / 20..400 mobile theo mặc định), hỗ trợ canvas 960/1200 và 420/360, nhận căn lề trái/phải, và gắn cờ đầu vào nằm ngoài canvas hoặc quá rộng trong `notes`; tool là phép toán thuần túy, không yêu cầu mạng hay biến môi trường.

### Fixed
- Trường `serverInfo.version` trong MCP luôn báo cứng `"1.0.0"` tới mọi client bất kể phiên bản package đã cài; nay đọc phiên bản thực từ `package.json` lúc khởi động, để các MCP client và registry connector luôn thấy đúng phiên bản.

## [1.1.0] - 2026-06-20

### Added
- `create_page`, `add_section` và `validate_page` nay tự động áp dụng một lần auto-fix layout xác định trước khi validate hoặc lưu: các phần tử con nằm ngoài canvas được kéo về trong canvas (left được kẹp vào `[0, canvasW − width]`; `top` âm được đặt về 0); chiều cao `text-block` bị thu nhỏ được resize theo số dòng thực tế ước tính dùng cùng số liệu font mà validator dùng để cảnh báo; các phần tử nằm bên dưới một text-block đã reflow được đẩy xuống để tránh tràn; và các container cha được kéo dài để chứa đủ nội dung đã sửa — bản sửa mang tính bảo thủ (chỉ thêm khoảng trắng hoặc kéo hộp vào trong, không bao giờ di chuyển các phần tử được xếp lớp có chủ ý như badge overlay hay backdrop), idempotent, và chỉ áp dụng cho các công cụ tạo trang mới (`update_page` và `patch_page` được cố tình loại trừ để tránh di chuyển phần tử trên các trang hiện có).
- Mọi chỉnh sửa layout do `create_page`, `add_section` hoặc `validate_page` thực hiện nay được hiển thị trong trường phản hồi `auto_fixed` mới cùng với chỉ thị `auto_fixed_notice`, thay thế vòng lặp validate→cảnh báo→`patch_page`→re-validate trước đây bằng không cần round-trip nào cho hai lớp lỗi này trên các lần tạo trang mới.

## [1.0.84] - 2026-06-17

### Added
- `create_page` nay gửi thêm trường `by_ai` trong body của request tạo trang (giá trị mặc định `"mcp"`) để backend có thể đánh dấu từng trang được tạo qua MCP vào cột `by_ai`; đặt biến môi trường `WEBCAKE_BY_AI` để ghi đè tag này theo từng deployment.

## [1.0.83] - 2026-06-16

### Added
- Web guide của server (`GET /`) nay có thêm mục video hướng dẫn cài đặt song ngữ với các card theo từng ứng dụng (Claude, Codex, Antigravity); card có video đã ghi sẵn hiển thị thumbnail YouTube và mở embed `youtube-nocookie` bảo vệ quyền riêng tư trong lightbox modal khi nhấp; card chưa có video hiển thị placeholder "sắp có".
- Web guide của server (`GET /`) nay có thanh điều hướng sticky theo section, cho phép người đọc nhảy giữa các mục (Cách hoạt động, Tạo được gì, Copy trang, Kết nối, Video, Hỏi đáp) và tự động highlight mục hiện tại khi cuộn trang.

## [1.0.82] - 2026-06-16

### Added
- `render_preview` nay nhận tham số `tiles`: truyền `tiles:true` để nhận trang dưới dạng stack các ảnh dải ngang từ trên xuống dưới thay vì một ảnh full-page bị thu nhỏ đến giới hạn cạnh dài của model, giúp từng section hiển thị rõ nét ở độ phân giải đầy đủ; yêu cầu Playwright host tự host (`RENDER_SCREENSHOT_BASE`) và tự động fallback về ảnh full-page đơn khi chưa cấu hình.
- Các `serve` host nay chấp nhận `?tiles=1` (hoặc `?tiles=true`) trên route Playwright `GET /api/render/screenshot`, trả về JSON với mảng `tiles` (mỗi phần tử chứa `y`, `height`, và `data` base64) thay vì ảnh thô; tham số query `band_height` cho phép ghi đè chiều cao dải mặc định theo từng request.
- Biến môi trường mới `RENDER_SCREENSHOT_BAND_HEIGHT` đặt chiều cao dải tính theo CSS pixel mặc định cho engine tiling trên các `serve` host (mặc định 1400 px; tối thiểu 200).

## [1.0.81] - 2026-06-16

### Changed
- Engine chụp màn hình Playwright phục vụ route `GET /api/render/screenshot` của `render_preview` nay mặc định xuất ảnh JPEG thay vì PNG, giúp giảm kích thước payload base64 mà model nhận được khoảng 5–10× mà không ảnh hưởng đến khả năng so sánh layout và màu sắc; định dạng, chất lượng và mật độ điểm ảnh có thể điều chỉnh qua ba biến môi trường mới: `RENDER_SCREENSHOT_FORMAT` (`jpeg` hoặc `png`, mặc định `jpeg`), `RENDER_SCREENSHOT_QUALITY` (1–100, mặc định 72, chỉ áp dụng cho JPEG), và `RENDER_SCREENSHOT_SCALE` (deviceScaleFactor 0–2, mặc định 1).

## [1.0.80] - 2026-06-16

### Added
- Tool mới `render_preview` chụp màn hình `/preview/<id>` của một trang hoặc bất kỳ URL công khai nào và trả về ảnh PNG để model có thể NHÌN THẤY kết quả, cho phép vòng lặp so sánh trực quan và vá lỗi sau khi `create_page` hoặc `publish_page`; sử dụng Microlink làm engine mặc định miễn phí zero-config (~50 ảnh/ngày mỗi IP; trả về `ok:false` khi HTTP 429 để build loop bỏ qua bước kiểm tra trực quan thay vì thất bại), tự động chuyển sang engine Playwright tự host khi `RENDER_SCREENSHOT_BASE` (hoặc header per-request `x-render-screenshot-base`) được cấu hình; `MICROLINK_API_KEY` / `x-microlink-key` tăng hạn mức Microlink; `RENDER_SCREENSHOT_PRIMARY` kiểm soát engine nào được thử trước.
- Các `serve` host nay expose `GET /api/render/screenshot` — engine chụp màn hình Playwright (headless Chromium) mà `render_preview` chuyển sang từ Microlink khi `RENDER_SCREENSHOT_BASE` trỏ vào host; trả về `503` khi Playwright chưa được cài (`npm i playwright && npx playwright install --with-deps chromium` trên VPS, hoặc `playwright-core` + `CHROME_BIN` để tái sử dụng browser có sẵn của hệ thống); mặc định chặn các target private và loopback để phòng SSRF (tắt bằng `RENDER_ALLOW_PRIVATE=1`).

### Changed
- `get_generation_guide` và instruction server nay bổ sung bước VISUAL CHECK tường minh trong workflow xây dựng trang: sau khi `create_page` auto-publish hoặc sau `publish_page`, chụp màn hình trang đã render bằng khả năng browser của agent (ưu tiên, không giới hạn) hoặc qua `render_preview` làm fallback, so sánh với trang tham chiếu (thứ tự section, màu sắc, khoảng cách, vị trí ảnh, văn bản), `patch_page` từng mismatch theo id, publish lại và lặp 2–3 vòng cho đến khi trang khớp.
- Trang Privacy Policy tại `/privacy` được cập nhật để công khai rằng URL preview công khai của trang được gửi tới Microlink (hoặc renderer tự host) khi model thực hiện kiểm tra trực quan, và bổ sung Microlink vào danh sách dịch vụ bên thứ ba.

## [1.0.79] - 2026-06-15

### Changed
- Trang Privacy Policy tại `/privacy` được cập nhật với các tiêu đề phân loại dữ liệu theo chuẩn GDPR, ghi rõ mục đích xử lý từng loại dữ liệu, bổ sung tài liệu hóa PostgreSQL và Redis là các backend lưu trữ bền vững cho OAuth token và draft cache (với fallback về in-memory), mở rộng danh sách dịch vụ bên thứ ba bao gồm Iconify, và thêm mục "Dữ liệu chúng tôi KHÔNG thu thập" nêu rõ connector không bao giờ xử lý dữ liệu thẻ thanh toán, dữ liệu sức khỏe, số định danh chính phủ, bí mật xác thực, hay toàn bộ lịch sử hội thoại của người dùng.

## [1.0.78] - 2026-06-15

### Added
- Kho lưu trữ OAuth token (clients, authorization code, access và refresh token) nay sử dụng Postgres khi `DATABASE_URL`, `WEBCAKE_POSTGRES_URL`, hoặc `WEBCAKE_DATABASE_URL` được đặt: token tồn tại qua lần khởi động lại `serve` và được chia sẻ giữa các instance phía sau load balancer; các bảng cần thiết được tạo tự động lúc khởi động lần đầu; server tự động quay về store in-memory như trước khi không có Postgres, nên `serve` single-instance, stdio/`npx`, và smoke gate offline không cần thay đổi hạ tầng.
- Cache lưu trữ draft source dùng để khôi phục khi `create_page`, `update_page`, `add_section`, và `patch_page` gặp lỗi nay sử dụng Redis khi `REDIS_URL` hoặc `WEBCAKE_REDIS_URL` được đặt: draft tồn tại qua lần khởi động lại `serve` và được chia sẻ giữa các instance; server quay về in-memory khi không có Redis, và hành vi mất cache (model gửi lại source) không thay đổi với triển khai single-instance.
- Cache dedup image re-host nay sử dụng Redis khi `REDIS_URL` hoặc `WEBCAKE_REDIS_URL` được đặt: bảng ánh xạ `URL gốc → CDN URL` được chia sẻ giữa các instance `serve` và tồn tại qua khởi động lại, tránh upload lặp lại cùng một ảnh; quay về in-memory khi không có Redis, và cache miss chỉ đơn giản là upload lại thay vì gây lỗi.

## [1.0.77] - 2026-06-15

### Added
- Transport `serve` từ xa nay triển khai một OAuth 2.1 Authorization Server chuẩn spec (Authorization Code + PKCE S256, Dynamic Client Registration, refresh token, thu hồi token, và metadata `/.well-known` authorization-server và protected-resource), cho phép thêm server như một Claude custom connector hoặc ChatGPT plugin trực tiếp từ URL mà không cần sao chép JWT thủ công.
- Access token do OAuth cấp là chuỗi ngẫu nhiên mờ được ánh xạ phía server tới landing JWT Webcake của người dùng; các đường dẫn xác thực hiện có `?jwt=`, header `x-webcake-jwt`, và raw Bearer JWT tiếp tục hoạt động song song với OAuth token mà không có thay đổi nào.
- Trang Privacy Policy (`/privacy`) và Terms of Service (`/terms`) nay được phục vụ ngay trên origin của connector, đáp ứng yêu cầu URL công khai để nộp vào Claude Connectors Directory và ChatGPT App Directory.
- Web guide của server (trình duyệt `GET /`) nay có thêm mục "Clone" song ngữ giới thiệu việc clone từ URL trang web thật, màn hình Google Stitch, và file Figma; bổ sung icon copy/image/Figma vào bộ icon nội tuyến.

### Changed
- Transport `serve` nay bật OAuth enforcement theo mặc định: các yêu cầu `/mcp` không xác thực nhận `401 + WWW-Authenticate` để các client hỗ trợ OAuth (Claude, ChatGPT, MCP Inspector) tự động khởi động consent flow; đặt `WEBCAKE_OAUTH=0` để khôi phục hành vi truy cập mở như trước.

## [1.0.76] - 2026-06-15

### Added
- `validate_page` nay cảnh báo khi `specials.custom_css` đặt các thuộc tính CSS layout hoặc cấu trúc (`position`, `top`, `left`, `right`, `bottom`, `inset`, `width`, `height`, `display`, `float`, `flex`, `grid`) ghi đè lên box absolute-canvas của phần tử và phá vỡ layout trang; chỉ các thuộc tính visual (`background`, `box-shadow`, `filter`, `backdrop-filter`, `transition`, `transform`, v.v.) mới được phép dùng.
- `validate_page` nay cảnh báo khi `settings.extra_css` có dấu ngoặc nhọn không cân bằng hoặc chứa selector không được scope vào `#w-<element id>` hoặc `specials.custom_class` cụ thể — bao gồm tag element trần (`body`, `div`, `p`, v.v.), selector `*` toàn trang, và tên class nội bộ Webcake (`.section-container`, `.rectangle-css`, `.group-*`, v.v.) — vì các selector này sẽ áp style lại toàn bộ trang và phá vỡ layout.
- `validate_page` nay cảnh báo khi `settings.bhet` hoặc `settings.bbet` không chứa thẻ HTML nào (CSS/JS thô đặt nhầm field thay vì dùng `settings.extra_css` / `settings.extra_script`), khi block `<style>` bên trong có selector không được scope, hoặc khi thẻ `<script>`, `<style>`, hoặc `<div>` bị để mở không đóng.

### Changed
- `get_generation_guide` và instruction server nay bổ sung các quy tắc SAFETY tường minh cho các escape hatch custom-code: scope mọi rule `settings.extra_css` vào `#w-<id>` hoặc `specials.custom_class`; giới hạn `specials.custom_css` chỉ ở khai báo visual (không dùng layout prop); đảm bảo mọi HTML trong `bhet`/`bbet` được đóng đầy đủ; bọc `extra_script` trong `try/catch` và chạy trên `DOMContentLoaded`; `validate_page` gắn cờ mọi vi phạm như cảnh báo yêu cầu sửa trước khi publish.

## [1.0.75] - 2026-06-15

### Added
- Tool mới `get_icon_svg` resolve tên icon-font Material Symbols (`ms:<name>`) và Font Awesome (`fa:<name>`) thành SVG inline thực sự qua Iconify API công khai, giúp clone trang Stitch và các trang dùng icon-font khác render icon gốc thay vì bị bỏ qua; không cần thông tin xác thực Webcake.
- `new_page_skeleton` nay nhận thêm tham số `desktopWidth` (960 hoặc 1200) và `mobileWidth` (420 hoặc 360) để khởi tạo `settings.width_section` ngay trên skeleton trả về.

### Changed
- `settings.width_section.desktop` và `settings.width_section.mobile` nay là trường enum trong schema (desktop: 960 hoặc 1200, mobile: 420 hoặc 360); hướng dẫn sinh trang và instruction server nay ghi nhận chiều rộng canvas là lựa chọn theo từng breakpoint và khuyên dùng 1200 cho layout rộng, nhiều cột, hoặc editorial, và khi clone reference rộng hơn 960 (ví dụ màn hình Google Stitch ~1280).
- `validate_page` nay cảnh báo khi phần tử `rectangle` có `config.svgMask` nhưng không có `styles.background`, vì icon bị mask sẽ vô hình nếu không có màu nền; các text-block chứa glyph icon-font (Material Symbols / Font Awesome `<span>`) không còn bị cảnh báo emoji-only hay text-overflow nữa.
- `ingest_html` và `ingest_url` nay phân loại top bar `<nav class="fixed top-0…">` theo kiểu Stitch (không có thẻ `<header>`) thành role `header`; `<nav>` ghim dưới cùng (action bar) được loại trừ khỏi quy tắc này.
- `ingest_html` và `ingest_url` nay phân loại grid 2 card lặp lại thành role `features` (trước đây yêu cầu ≥3 card), và gán role `about` cho section nội dung có heading và đoạn văn xuôi (trước đây là `unknown`).
- `ingest_html` và `ingest_url` nay surface tên icon Material Symbols và Font Awesome trong `IngestedBlock.icon` dưới dạng `ms:<name>` / `fa:<name>`, để model có thể gọi `get_icon_svg` lấy SVG thực và render phần tử icon native của Webcake.
- `ingest_html` và `ingest_url` nay nhận diện thẻ anchor nút kiểu Tailwind pill (rounded + background/border + padding utilities) là CTA, mở rộng phân loại CTA band cho section có tối đa 3 đoạn hỗ trợ (trước đây là 1), và surface Tailwind gradient string trong AST chế độ compact (trước đây chỉ ở full mode).
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server được cập nhật để ghi nhận hướng dẫn chọn chiều rộng canvas và toàn bộ workflow render icon: gọi `get_icon_svg`, đặt SVG vào `config.svgMask` của cả hai breakpoint, đặt `styles.background` là màu icon, và giữ box hình vuông.

## [1.0.74] - 2026-06-13

### Added
- `ingest_html` và `ingest_url` nay trích xuất các utility gradient Tailwind (`bg-gradient-to-*`/`from-*`/`via-*`/`to-*`) từ các thuộc tính class của trang, resolve color stops thông qua palette từ `tailwind.config`, và trả về chúng dưới dạng `gradients` trong AST — bao gồm nền gradient CTA và hero của Stitch mà Play CDN không bao giờ phát ra CSS đã được resolve.
- `ingest_html` và `ingest_url` nay phát hiện các hiệu ứng hover và transition theo section từ các utility class Tailwind (`hover:`, `group-hover:`, `active:`) và trả về chúng dưới dạng `hover_effects` trên mỗi `IngestedSection`, được chuẩn hóa thành tên hiệu ứng (`scale`, `image-zoom`, `lift`, `slide`, `fade`, `underline`, `shadow`, `bg-color-change`, `text-color-change`, `border-color-change`) để model có thể tái hiện chúng qua Webcake hover events thay vì tạo ra trang tĩnh.
- `validate_page` nay cảnh báo khi `specials.custom_css` hoặc `specials.custom_class` được đặt trên một phần tử nhưng `specials.customAdvance` không phải `true`, vì renderer sẽ bỏ qua cả hai mà không có flag đó.
- `validate_page` nay cảnh báo khi `specials.custom_css` chứa CSS selector, `:hover`, `@keyframes`, hoặc media query — các cấu trúc đó làm hỏng rule declaration `#w-<id>{…}` của phần tử và phải đặt trong `settings.extra_css` thay thế.

### Changed
- Mô tả schema cho `settings.extra_css` và `settings.extra_script` được cải thiện; hai trường injection cấp page chưa được ghi nhận trước đây `settings.bhet` (khối HTML thô inject trước `</head>` — webfont, `<meta>`, analytics pixel) và `settings.bbet` (khối HTML thô inject trước `</body>` — chat widget, GTM `<noscript>`, embed bên thứ ba) nay được ghi nhận trong schema.
- Mô tả schema `specials` nay ghi nhận các escape-hatch key phổ quát có thể dùng trên bất kỳ phần tử nào: `customAdvance` (boolean gate — phải là `true` để `custom_css`/`custom_class` có hiệu lực), `custom_css` (CSS declaration được inject bên trong rule `#w-<id>{…}` của phần tử), và `custom_class` (tên class bổ sung được thêm vào `#w-<id>`, có thể target từ `settings.extra_css`); `isCustomTracking`/`customTracking` dành riêng cho section để nhúng tracking snippet cũng được ghi nhận.
- Instruction server nay quy định rõ ràng đường dẫn escape-hatch "BEYOND ELEMENT CAPABILITY": dùng `specials.custom_css`/`specials.custom_class` (với `specials.customAdvance:true`) cho CSS per-element vượt ngoài specials tích hợp sẵn, và `settings.extra_css`/`settings.extra_script`/`settings.bhet`/`settings.bbet` để inject CSS, JS, và HTML tùy ý ở cấp page (hover rule, `@keyframes`, analytics pixel, webfont link), thay vì bỏ qua các hiệu ứng đó; tài liệu reference-input Google Stitch được cập nhật để bao gồm `gradients` và `hover_effects` trong danh sách các trường AST trả về.

## [1.0.73] - 2026-06-13

### Added
- `ingest_html` và `ingest_url` nay trích xuất toàn bộ design system từ block script `tailwind.config` khi có (trang Google Stitch và các trang Tailwind-CDN khác): AST có thêm trường `palette` (bản đồ màu theo tên token, ví dụ `primary→#a43b38`, `surface-container-low→#f3f3f3` — ánh xạ các utility class như `text-primary` / `bg-surface-container-low` về giá trị hex thực) và trường mới `design_tokens` chứa spacing grid, border radii, và type scale đã được resolve (ví dụ `display-lg→48px`, `xl→80px`), giúp trang rebuild khớp chính xác với kích thước và màu sắc gốc thay vì phải đoán.
- Instruction server nay ghi nhận Google Stitch là chế độ reference-input thứ tư: gọi tool `get_screen` của Stitch MCP, truyền `htmlCode.downloadUrl` nhận được vào `ingest_url(detail:'full')`, đọc `palette` và `design_tokens` từ AST trả về để khóa design system, tái sử dụng URL ảnh của trang (chúng được auto-host khi lưu — kể cả ảnh `googleusercontent.com` của Stitch), rồi gọi `create_page`.

### Fixed
- Cơ chế auto-rehost của `ingest_html` và `ingest_url` nay nhận diện đúng các CDN ảnh phục vụ ảnh không có phần mở rộng trong đường dẫn URL (ví dụ `lh3.googleusercontent.com` dùng bởi Google Stitch), giúp các ảnh Stitch được đưa vào `specials.src` được re-host lên Webcake CDN khi lưu thay vì bị lưu dưới dạng URL hotlink tạm thời sẽ sớm bị 404.

## [1.0.72] - 2026-06-13

### Fixed
- Khi clone trang LadiPage hoặc Webcake-published qua `ingest_html` / `ingest_url`, nội dung HTML passthrough của các phần tử `html-box` nay được đổi tên các class token của builder nguồn sang tiền tố trung lập của Webcake (`ladi-html-code` → `webcake-html-box`; các `ladi-*` khác → `webcake-*`), tránh để class name của LadiPage lọt vào source được lưu; các đường dẫn URL CDN ảnh (`ladicdn.com`) vẫn được giữ nguyên.

## [1.0.71] - 2026-06-13

### Added
- `ingest_html` và `ingest_url` nay tự động chuyển đổi các bản export từ builder absolute-canvas (LadiPage-family / Webcake-published HTML) thành `source` trang Webcake sẵn sàng để lưu, được gấp vào phản hồi dưới dạng `source` + `clone_notes` + `clone_notice`; geometry per-element nặng được tóm tắt thành `canvas_summary` và model truyền `source` thẳng vào `create_page` thay vì phải tự tay rebuild từng phần tử từ canvas.
- `create_page`, `update_page`, `add_section`, và `patch_page` nay tự động tải về và re-host các URL ảnh ngoài tìm thấy ở bất kỳ đâu trong source (specials.src, background `url(...)`, gallery `item.link`, video poster) lên Webcake CDN trước khi lưu; trường `rehost` trong phản hồi báo cáo số candidates/rehosted/failed, vì vậy model không cần gọi `upload_images` trước cho các URL ảnh tham chiếu hoặc từ web — chỉ có đường dẫn file cục bộ từ máy người dùng vẫn cần gọi `upload_images` tường minh.

### Changed
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server được cập nhật để ghi nhận hành vi auto-host tại thời điểm lưu: URL ảnh tham chiếu và từ web có thể đặt thẳng vào specials.src / gallery `item.link` / background `url(...)` và được re-host tự động khi lưu; `upload_images` nay chỉ bắt buộc cho đường dẫn file cục bộ mà server không thể đọc.
- Mô tả tham số `sections` của `ingest_html` và `ingest_url` được cập nhật: khi re-fetch một section cụ thể, kết quả trả về `source` của section đó sẵn sàng truyền thẳng vào `add_section`, thay vì chỉ là chi tiết canvas per-element thô.

### Fixed
- Parser canvas LadiPage nay lưu ảnh background của spin-wheel face (`.ladi-spin-lucky-screen:before`) và spin button (`.ladi-spin-lucky-start`) vào map `spin` riêng biệt thay vì map `child` CSS-rule dùng chung, tránh việc hai ảnh đè lên nhau và xóa ảnh kia.
- `expand` nay derive đúng `styles.background` từ `specials.src` thực sự ngay cả khi factory seed đã điền sẵn `styles.background` bằng URL placeholder (placehold.co), ngăn placeholder render trên trang đã publish thay vì ảnh thực.

## [1.0.70] - 2026-06-13

### Changed
- Mặc định của `upload_images` được đổi từ `dry_run:true` thành `dry_run:false` — tool này nay upload ảnh và trả về bản đồ URL trong mọi lần gọi mà không cần truyền `dry_run:false` tường minh; chỉ truyền `dry_run:true` khi muốn xem trước những gì sẽ được xử lý mà không thực hiện bất kỳ hoạt động mạng hay filesystem nào.
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server được cập nhật để ghi nhận rằng `upload_images` upload theo mặc định; `dry_run:true` nay là tùy chọn preview no-op tường minh, không còn là mặc định.
- Giới hạn số phần tử canvas của `ingest_html` và `ingest_url` tăng gấp đôi từ 500 lên 1000, và giới hạn kích thước payload canvas tăng từ 80.000 lên 1.000.000, cho phép phân tích đầy đủ các file HTML xuất lớn hơn từ LadiPage và Webcake.

## [1.0.69] - 2026-06-12

### Changed
- Phản hồi dry-run của `upload_images` nay trả về trường `action_required` (thay thế `hint` mềm trước đó) để chặn model lắp ráp trang hoặc dùng placeholder trước khi gọi lại với `dry_run:false`.
- Phản hồi upload thành công của `upload_images` nay có thêm trường `usage` hướng dẫn model đặt URL được host vào mọi phần tử đã tham chiếu ảnh gốc (`specials.src`, `item.link` trong gallery, background section); với các entry thất bại, chuỗi fallback (`search_images` → tìm web rồi re-upload → placeholder cuối cùng) được ghi rõ ngay trong phản hồi.
- Mô tả tool `upload_images`, hướng dẫn sinh trang (`get_generation_guide`), và instruction server nay ghi rõ rằng mặc định `dry_run=true` không upload gì cả và không trả về URL nào; model bắt buộc phải gọi với `dry_run:false`, chia batch hơn 20 entry thành nhiều lần gọi, và chờ images map được trả về trước khi điền bất kỳ `specials.src`, gallery link, hay background nào.

## [1.0.68] - 2026-06-12

### Added
- `ingest_html` và `ingest_url` nay tự động phát hiện các bản export từ builder absolute-canvas (trang LadiPage-family và HTML đã publish của Webcake): layout toàn div định vị có geometry nằm trong CSS rules theo per-id được phân tích từng phần tử và trả về dưới dạng payload `canvas` — `builder`, `width` (420 mobile / 960 desktop, khớp canvas Webcake nên geometry chuyển 1:1), `mobile_only`, `sections[].{id,height,background,elements}`, và `popups`; mỗi phần tử mang theo `type` (giải mã từ id prefix của builder), `box` (`top`/`left`/`width`/`height` tính bằng px; `fixed:true` cho phần tử ghim), `text`, `src` (URL ảnh full-size với CDN size prefix đã được loại bỏ), `crop`, `style`, `animation` (hiệu ứng entrance/attention từ builder), `input`, `events`, `sticky`, và `config` (danh sách giải thưởng spin-wheel được giải mã thành `{label,chance}`, số phút countdown, độ trễ popup); khi có `canvas`, model rebuild trang từ đó theo từng phần tử và giữ popup trong mảng top-level.
- `ingest_html` và `ingest_url` chấp nhận tham số `sections` mới (mảng canvas section id lấy từ `canvas.sections[].id` của lần gọi trước; `"SECTION_POPUP"` chọn popup) để re-fetch các section cụ thể với chi tiết đầy đủ không bị cắt khi `canvas.truncated:true`, phù hợp tự nhiên với quy trình build từng section qua `add_section`.
- `ingest_html` và `ingest_url` nay tự sửa văn bản tiếng Việt bị lỗi do UTF-8 bị giải mã nhầm thành Latin-1 (mojibake), phổ biến trong các file LadiPage lưu ra disk, và đưa vào kết quả một `warning` mô tả việc sửa khi có áp dụng.

### Fixed
- Draft cache nay thực hiện sliding expiration thực sự: `getDraft` làm mới TTL sau mỗi lần đọc, thêm vào bên cạnh mỗi lần ghi đã làm trước đó, giúp draft đang được chỉnh sửa không bao giờ hết hạn giữa chừng workflow dù có bao nhiêu vòng sửa lỗi read-only trước khi `patch_page` commit.

## [1.0.67] - 2026-06-12

### Added
- `upload_images` nay chấp nhận đường dẫn file cục bộ trong tham số `urls` — đường dẫn POSIX tuyệt đối (`/…`), đường dẫn thư mục home (`~/…`), URI `file://`, và đường dẫn ổ đĩa Windows (`C:\…`) — giúp AI re-host ảnh trực tiếp từ máy người dùng mà không cần relay qua dịch vụ bên thứ ba; đường dẫn cục bộ chỉ được phép khi server chạy ở chế độ stdio và sẽ bị từ chối từng entry trên HTTP transport từ xa.
- Giới hạn kích thước mỗi ảnh của `upload_images` được nâng từ 8 MB lên 200 MB, khớp với giới hạn multipart `Plug.Parsers` của backend.

### Changed
- `upload_images` nay upload ảnh qua multipart/form-data thay vì JSON mã hóa base64, cải thiện hiệu suất truyền tải cho ảnh lớn; MIME type của file cục bộ được xác định bằng cách sniff magic byte (với extension làm fallback).
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server được cập nhật để ghi rõ rằng đường dẫn file cục bộ từ máy người dùng có thể truyền thẳng vào `upload_images` mà không cần qua host upload bên thứ ba.

## [1.0.66] - 2026-06-12

### Changed
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server nay quy định thứ tự ưu tiên bốn bước để lấy ảnh: (1) re-host ảnh do người dùng cung cấp hoặc lấy từ HTML tham chiếu qua `upload_images`; (2) gọi `search_images` cho các vị trí chưa có ảnh; (3) nếu `search_images` trả về `ok:false`, không truy cập được, hoặc không có ảnh phù hợp, tự tìm ảnh thực bằng khả năng tìm kiếm web hoặc fetch hiện có rồi re-host qua `upload_images`; (4) chỉ dùng placeholder `placehold.co` như phương án cuối cùng sau khi cả (2) lẫn (3) đều thất bại — hướng dẫn ghi rõ không được bỏ qua bước (3) để dùng placeholder ngay sau khi tìm kiếm thất bại.

## [1.0.65] - 2026-06-12

### Added
- `validate_page` nay cảnh báo khi nhãn `text-block` một dòng đặt trên `rectangle` bo góc (kiểu badge/pill) bị lệch tâm theo chiều dọc hoặc ngang: sử dụng số liệu font thực từng ký tự để xác định vị trí line box được render và tâm hình học của pill, đồng thời báo cáo chính xác giá trị `top` và `left` cần chỉnh khi độ lệch vượt vài pixel.
- `validate_page` cũng cảnh báo khi văn bản nhãn badge rộng hơn pill rectangle của nó và gợi ý chiều rộng pill chính xác với padding ngang tiêu chuẩn.
- Hướng dẫn sinh trang (`get_generation_guide`) nay bổ sung công thức tạo BADGE/PILL: xây dựng pattern bằng hai phần tử — một `rectangle` bo góc (pill) cộng một `text-block` đặt chồng lên — kích thước pill tính từ chiều rộng ước tính của văn bản, căn giữa LINE BOX (không phải `styles.height`) vì renderer vẽ `text-block` với chiều cao auto từ `top`; đồng thời ghi lại rằng việc áp dụng `styles.background` cho `text-block` sẽ kích hoạt chế độ gradient-text-fill (renderer đặt `-webkit-text-fill-color:transparent`), khiến các ký tự bị ẩn thay vì tạo nền.

## [1.0.64] - 2026-06-12

### Added
- `validate_page` nay cảnh báo khi `svgMask` của phần tử `rectangle` bị cấu hình sai: đặt nhầm vào `specials` hoặc `styles` thay vì `responsive.<bp>.config` (nơi renderer đọc), chỉ set trên một breakpoint, SVG không bắt đầu bằng `<svg`, thiếu `viewBox`, không có shape element nào có thể vẽ, hoặc thiếu `styles.background` hiển thị (SVG chỉ là mask — màu sắc hoàn toàn đến từ `styles.background`).
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server nay nhúng sẵn toàn bộ danh mục loại phần tử (tất cả các type theo nhóm category), giúp model luôn biết đầy đủ menu các type hiện có mà không cần gọi `list_elements`.

### Changed
- Kiểm tra text-overflow của `validate_page` (own-box và collision với sibling) nay sử dụng advance width thực của từng ký tự kết hợp greedy word-wrap, tôn trọng `fontWeight`, `letterSpacing`, `textTransform`, và `lineHeight`; phép tính phẳng cũ `chars × fontSize × 0.55 / width` đã đếm thiếu dòng cho tiêu đề UPPERCASE và bold, khiến các trường hợp tràn text bị bỏ qua.
- Hướng dẫn ước lượng chiều cao text trong `get_generation_guide` được cập nhật để khuyến cáo dùng hệ số ký tự rộng hơn (0.7) cho tiêu đề ALL-CAPS/uppercase, đồng thời ghi nhận rằng `validate_page` sẽ kiểm tra lại kích thước bằng số liệu font thực.

## [1.0.63] - 2026-06-11

### Added
- `create_page` nay tự động publish sau khi tạo thành công: build rendered app qua build host rồi gọi route `publish_html` của editor để preview trang mới render ngay lập tức; auto-publish thất bại không làm hỏng việc tạo trang — `result.publish` chứa kết quả và gợi ý retry.
- `create_page` chấp nhận tham số `publish` mới (mặc định `true`); đặt `false` để tạo source-only và bỏ qua auto-publish.
- `editor_url` được trả về bởi `create_page`, `update_page`, và `add_section` nay là link tự đăng nhập (được route qua endpoint `/transport` của builder kèm JWT của caller), giúp chủ trang có thể mở link mà không cần đăng nhập vào Webcake trước.
- Kết quả của `publish_page` nay có thêm trường `live` boolean (`true` khi route `publish_html` đã chạy và bản ghi `PagePublishedV2` đã được ghi).
- TTL của draft cache được tăng từ 30 phút lên 2 giờ; nay có thể ghi đè qua biến môi trường `WEBCAKE_DRAFT_TTL_MS`.

### Changed
- Mô tả tool `patch_page` (và các gợi ý lỗi liên quan trong `create_page`, `add_section`, và output của `validate_page`) nay nêu rõ rằng `op:'update'` merge và không thể xóa key đã tồn tại — lỗi schema `additionalProperties` cần dùng `op:'replace'` với node sạch.
- Gợi ý lỗi của `create_page` nay phát hiện lỗi backend transient 404/5xx và khuyến cáo không bỏ `organization_id` khi retry, nhằm tránh trang bị lưu vào sai workspace.
- Instruction server được cập nhật để ghi lại hành vi auto-publish, ràng buộc tự đăng nhập của `editor_url` (chỉ chia sẻ với chủ trang), thời gian hết hạn ~10 phút của preview link, và yêu cầu chạy `publish_page` sau khi chỉnh sửa để rebuild rendered app.

### Fixed
- `publish_page` nay gọi đúng route `publish_html` của editor (route này tạo/cập nhật bản ghi `PagePublishedV2` mà tất cả các đường phục vụ public đều đọc) thay vì route legacy `/edit/publish` chỉ lưu version mà không làm trang live; payload publish nay khớp với định dạng `PublishModal` của editor (`data_node`, `settings`, `render_type`, `auto:false`).
- Thông báo lỗi schema từ `validate_page` (và mọi tool gọi nó) nay nêu tên `id` và `type` của phần tử bao quanh, tên property vi phạm (với lỗi `additionalProperties`), và giá trị thực tế sai (với lỗi `enum`/`type`), giúp model nhắm đúng phần tử ngay lần sửa đầu tiên.
- Pipeline expand (được gọi bởi `create_page`, `update_page`, `add_section`, `validate_page`, và `patch_page`) nay tự động di chuyển `responsive.<bp>.animation` vào `responsive.<bp>.config.animation` khi hai trường bị nhầm lẫn, âm thầm sửa lỗi schema "must NOT have additional properties" phổ biến nhất trước khi validate.

## [1.0.62] - 2026-06-11

### Added
- `validate_page` nay cảnh báo khi chiều cao render ước tính của `text-block` tràn xuống phần tử anh em đặt ngay phía dưới khung khai báo; cảnh báo nêu tên cả block nguồn lẫn phần tử bị ảnh hưởng, đồng thời chỉ định chính xác chiều cao mới và giá trị `top` tối thiểu cần áp dụng.
- `validate_page` nay cảnh báo khi chiều cao khai báo của section vượt quá phần dưới cùng của child thấp nhất hơn 320px, đánh dấu dải trống cuối section.
- `validate_page`, `create_page`, `update_page`, `add_section`, và `patch_page` nay bổ sung trường `warnings_notice` bên cạnh mọi danh sách `warnings` khác rỗng; thông báo là một chỉ thị sửa lỗi tường minh giúp model xử lý mỗi cảnh báo như một yêu cầu bắt buộc thay vì gợi ý tùy chọn.

### Changed
- Kiểm tra text-overflow của `validate_page` trên khung riêng của phần tử nay dùng ngưỡng sai số chặt hơn: `min(fontSize × 1.4, 24px)` thay vì một dòng đầy đủ, bắt được trường hợp phổ biến là tiêu đề 2 dòng được đặt trong khung chỉ đủ chứa 1 dòng mà trước đây vẫn qua được kiểm tra.
- Mô tả tool `validate_page` được cập nhật để phân loại cảnh báo là "lỗi thiết kế nhìn thấy được" cần phải sửa và xác nhận lại đến khi danh sách trống trước khi lưu; chỉ cảnh báo chứng minh được là false positive mới được giữ lại.
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server nay bắt buộc phải sửa toàn bộ cảnh báo của `validate_page` trước lần gọi `create_page` hoặc `update_page` đầu tiên, và trước khi báo cáo trang đã hoàn thành cho người dùng.

## [1.0.61] - 2026-06-11

### Added
- `ingest_html` và `ingest_url` nay trả về trường `size_hint` (`{ height, basis, css? }`) trên mỗi section trong AST, cung cấp chiều cao desktop của section tính bằng px được suy ra từ khai báo CSS `height`/`min-height` rõ ràng trên phần tử nguồn (khi có) hoặc ước tính theo khối lượng nội dung; hướng dẫn sinh trang (`get_generation_guide`) nay chỉ model dùng hint này để set chiều cao desktop của từng section được rebuild thay vì mặc định 800 px, giúp nhịp dọc trang theo sát bản gốc.
- `ingest_html` và `ingest_url` ở chế độ `detail:'full'` nay trả về mảng `widgets` trên các section chứa visual tổng hợp (mockup điện thoại/thiết bị, luồng chat, mini dashboard, khung trình duyệt), mỗi phần tử cung cấp HTML nguồn đã làm sạch và các quy tắc stylesheet phù hợp dưới dạng `{ hint, html, css? }`; hướng dẫn sinh trang nay chỉ model xây dựng mỗi widget tổng hợp thành một `html-box` bằng cách inline trực tiếp các quy tắc `widgets[].css` vào markup `widgets[].html` thay vì phỏng đoán lại cấu trúc từ các trường tóm tắt.

## [1.0.60] - 2026-06-11

### Fixed
- Pipeline `expand` (được gọi bởi `create_page`, `update_page`, `add_section`, `validate_page`, và `patch_page`) nay tự chuẩn hóa mọi layer `url()` trong `styles.background` về đúng dạng shorthand của editor; trước đây, URL background không đúng chuẩn (chẳng hạn CSS sao chép từ trang tham chiếu) tồn tại được sau lần lưu đầu tiên nhưng bị biến dạng thành `undefined/ undefined/ …` khi trang được chỉnh sửa trong Webcake editor, khiến band nền hiển thị trắng.

### Changed
- Hướng dẫn sinh trang (`get_generation_guide`), instruction server, và mô tả tool `ingest_html`, `ingest_url`, `search_images`, `upload_images` nay áp dụng thứ tự ưu tiên ảnh nghiêm ngặt: ảnh do người dùng cung cấp hoặc tìm thấy trong HTML/URL tham chiếu (các trường `images`, `background_images`, `og_image` trong AST của ingest) phải được re-host qua `upload_images` và tái sử dụng đúng vị trí cho cả hai `intent:'adapt'` lẫn `intent:'clone'`; `search_images` chỉ dùng cho các vị trí ảnh không có ảnh nguồn.
- Mô tả tham số `intent` của `ingest_html` và `ingest_url` được làm rõ: `intent:'adapt'` viết lại nội dung văn bản theo thương hiệu người dùng trong khi ảnh từ tham chiếu vẫn được re-host qua `upload_images` và giữ nguyên đúng vị trí.

## [1.0.59] - 2026-06-11

### Changed
- `create_page` nay tự phân giải tổ chức trên lần chạy thực (`dry_run:false`): nếu tài khoản có đúng một org thì tự động chọn và kết quả có thêm `organization_auto_selected:true`; nếu có nhiều org mà không chỉ định, tool trả về `ok:false` kèm danh sách org và `draft_id` để caller gọi lại với `organization_id` đã chọn — không cần gọi `list_organizations` trước khi lưu trang nữa.
- `create_page` nay chấp nhận `organization_id:"personal"` làm sentinel để lưu trang không thuộc tổ chức nào, bỏ qua hoàn toàn quá trình tự phân giải.
- Dry-run response của `create_page` nay có thêm trường `organization_note` mô tả cách tổ chức sẽ được phân giải trên lần chạy thực dựa theo các input hiện tại.
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server được cập nhật theo quy tắc phân giải org mới: chỉ gọi `list_organizations` khi tài khoản có từ 2 org trở lên; nếu đúng một org, `create_page` tự chọn; chỉ truyền `organization_id:"personal"` khi người dùng yêu cầu không gắn org.

## [1.0.58] - 2026-06-11

### Changed
- Descriptor `html-box` (`get_element`) được viết lại để ghi lại COMPOSITE VISUALS là trường hợp sử dụng chính: các mockup phi tương tác phức tạp như luồng chat/điện thoại, mini dashboard, khung cửa sổ trình duyệt, danh sách hộp thư đến, và thẻ kiểu ticket nên dùng MỘT `html-box` thay vì hàng chục phần tử định vị tuyệt đối; descriptor nay bao gồm công thức tạo đầy đủ (chỉ dùng inline styles, root `div` chiếm toàn bộ box qua `width:100%;height:100%;box-sizing:border-box;overflow:hidden`, flex/grid được phép bên trong, nội dung phải vừa với `styles.height`, `specials.html` phải được HTML-escape, cần set cả hai breakpoint, font-family inline trên root nếu mockup cần font riêng), hướng dẫn khi nào không dùng (nội dung chính, CTA, form field, phần tử cần gắn event), và ví dụ mockup chat điện thoại.
- Hướng dẫn sinh trang (`get_generation_guide`) và instruction server nay chỉ model dùng một `html-box` đơn (HTML với style inline) khi trang ingested hoặc screenshot chứa widget tổng hợp, thay vì phân tách thành nhiều phần tử riêng lẻ.

## [1.0.57] - 2026-06-11

### Added
- Công cụ `upload_images` mới tải lại tối đa 20 URL ảnh ngoài hoặc `data:` URI thành URL do Webcake lưu trữ (statics.pancake.vn) bằng cách tải về và upload từng ảnh lên backend Webcake; không cần Webcake credentials; mặc định `dry_run=true`.
- `ingest_html` và `ingest_url` nay chấp nhận tham số `detail` (`'compact'` mặc định / `'full'`); `detail:'full'` trả về AST phong phú hơn (tối đa ~25 KB) bổ sung CSS custom-property palette, `background_images` trích từ khối `<style>`, các block lặp lại theo section (cards/tiles/steps với title/body/image/cta), danh sách `li`, gradient, và ảnh dưới dạng object `{ src, alt }`; dùng cho rebuild trung thực với bản gốc.

### Changed
- `publish_page` nay gọi build host của Webcake (`POST <buildBase>/render/build`) trước khi publish khi đã cấu hình (mặc định prod là `https://build.webcake.io`, ghi đè bằng env `WEBCAKE_BUILD_BASE` hoặc header `x-webcake-build-base`), giúp trang published và `/preview/<page_id>` render ngay mà không cần mở lại editor; kết quả nay có thêm trường `rendered` boolean; dry-run response nay có thêm trường `build_step` cho biết build host có được gọi không; khi không có build host, tool fallback sang publish source-only kèm `warning` trong kết quả.
- Descriptor `text-block` nay ghi lại rằng phần tử này không emit `border-radius`; để tạo hình pill hoặc badge bo tròn, đặt `rectangle` (với `borderRadius`) phía sau `text-block` — đặt `styles.background` trên `text-block` kích hoạt chế độ gradient text-fill, không phải màu nền hộp.
- Hướng dẫn sinh trang và instruction server nay có thêm công thức TAG/BADGE pill, ghi lại `borderRadius` là chuỗi có đơn vị CSS (ví dụ `"13px"`), bổ sung mục REFERENCE INPUT với hướng dẫn `detail:'full'/'compact'` và mapping vai trò sang phần tử Webcake cho `ingest_html`/`ingest_url`, đồng thời liệt kê `upload_images` trong tool registry với hướng dẫn re-host URL ảnh từ kết quả ingest khi intent là `'clone'`.

## [1.0.56] - 2026-06-11

### Added
- Pipeline `expand` nay tự động tính `styles.background` từ `specials.src` cho mọi node `image-block`; renderer trên trang published chỉ đọc `styles.background`, nên các trang chỉ set `specials.src` trước đây sẽ render trắng khi publish.
- `validate_page` nay báo lỗi khi `countdown.specials.type` bị thiếu hoặc không phải `minute`, `duration`, hay `daily`; giá trị không hợp lệ ném TypeError lúc runtime khiến timer chết.
- `validate_page` nay báo lỗi khi `video` với `typeVideo='vimeo'` hoặc `typeVideo='webcake'` thiếu `specials.video`, hoặc `typeVideo='youtube'` thiếu `specials.id`; thiếu các key bắt buộc này làm crash toàn bộ trang khi load.
- `validate_page` nay báo lỗi khi `specials.field_name` của phần tử `address` không chính xác là `province_id/district_id/commune_id`; giá trị khác khiến các dropdown tỉnh/huyện/xã không bao giờ có dữ liệu.
- `validate_page` nay báo lỗi khi `verify-code` ở chế độ split-input (mặc định) có `length_otp` khác 4 hoặc 6; bất kỳ giá trị nào khác render ra không có ô nhập OTP nào.
- `validate_page` nay báo lỗi khi `random-number` thiếu hoặc có `startNumber`, `endNumber`, hoặc `jumpNumber` không phải số; thiếu bất kỳ giá trị nào render chuỗi literal `NaN` trên trang.
- `validate_page` nay báo lỗi khi tổng phần trăm segment của `spin-wheel` không bằng 100; phần trăm không cân bằng ném TypeError khi người dùng quay.
- `validate_page` nay báo lỗi khi option của `survey` thiếu `title` và `specials.type` không phải `image`; thiếu title gây TypeError trong quá trình build trang.
- `validate_page` nay cảnh báo khi `image-block` không có `specials.src` lẫn `url()` trong `styles.background` ở một breakpoint (trang published render trắng tại breakpoint đó).
- `validate_page` nay cảnh báo khi `text-block` có `styles.background` nhưng thiếu `styles['-webkitBackgroundClip']:'text'`; chế độ gradient text-fill khiến toàn bộ ký tự vô hình trên trang published nếu thiếu clip key.
- `validate_page` nay cảnh báo khi nội dung hiển thị của `text-block` chỉ gồm emoji độc lập; khuyến nghị dùng `rectangle` với `config.svgMask` và `styles.background` màu thương hiệu thay thế cho icon trên card.
- `validate_page` nay cảnh báo khi chiều cao ước tính của văn bản đã wrap trong `text-block` vượt quá chiều cao khai báo; chiều cao text trên live là auto nên phần tràn sẽ đẩy các phần tử bên dưới xuống.
- `validate_page` nay cảnh báo khi `specials.html` của phần tử `editor-blog` có vẻ chứa HTML đã escape (`&lt;` xuất hiện); publisher inject html raw nên markup đã escape sẽ hiển thị dưới dạng chuỗi tag literal trên trang.
- `validate_page` nay cảnh báo khi `list-paragraph` có `specials.text` bị thiếu hoặc rỗng; renderer trên live render chuỗi literal `undefined` khi key này vắng mặt.
- `validate_page` nay cảnh báo khi dùng phần tử `checkbox`; renderer trên trang published không có case cho type này và render trắng — dùng `checkbox-group` với một option thay thế.
- `validate_page` nay cảnh báo khi `grid` thiếu `specials.datasetId`; không có dataset thì grid bị ẩn vĩnh viễn (opacity 0, ngoài canvas) trên trang published.
- `validate_page` nay cảnh báo khi đặt phần tử `cart-items` trên trang; renderer published không có case cho nó và render chuỗi rỗng — UI giỏ hàng thực là WCart floating drawer bên cạnh icon giỏ hàng.
- `validate_page` nay cảnh báo khi `specials.submit_success` của form là string; giá trị này phải là số `1` hoặc `2` — string âm thầm rơi vào nhánh redirect không có tác dụng.
- `validate_page` nay cảnh báo khi form có `submit_success=1` nhưng `popup_target` bị thiếu hoặc trỏ đến id phần tử không tồn tại; submit thành công mà không có phản hồi nào cho người dùng.
- `validate_page` nay cảnh báo khi form có `submit_success=2` nhưng `redirect_url` bị thiếu; đích redirect không xác định và submit là no-op.
- `validate_page` nay cảnh báo khi field của form (phần tử thuộc `FIELD_TYPES`) được lồng bên trong group hoặc container khác thay vì là con trực tiếp của form; vòng lặp submit của form không đệ quy nên các field lồng sẽ được validate nhưng không bao giờ được gửi.

### Changed
- Element descriptor của cả năm danh mục (layout, content, form, commerce, marketing) đã được cập nhật với hành vi renderer-contract đã được xác minh — điều kiện crash, specials không hoạt động, key bắt buộc, kiểu dữ liệu đúng, và giá trị mặc định — được rút ra từ mã nguồn renderer sản xuất cho 30+ loại phần tử; các cập nhật này phản ánh trong `get_element`, `list_elements`, và `get_generation_guide`.
- Descriptor `section` nay cảnh báo rằng `globalSection:true` render section rỗng khi publish trang thông thường, và `custom_class`/`custom_css` chỉ có hiệu lực khi `specials.customAdvance:true`; `video_background` và các giá trị enum `pageLoadEvent` nay được ghi lại đầy đủ.
- Descriptor `dynamic_page` nay nêu rõ rằng children bị renderer loại bỏ khi publish thông thường; dùng `section` cho mọi nội dung bình thường.
- Descriptor `group` nay ghi lại rằng background và border của group không render trên trang live (dùng `rectangle` kích thước đầy đủ làm child đầu tiên để tạo visual styling) và bổ sung `scrollAuto:'yes'` cho dải cuộn ngang trên mobile.
- Descriptor `grid` nay đánh dấu `specials.datasetId` là bắt buộc để render trên live (thiếu thì grid bị ẩn vĩnh viễn), sửa đơn vị `timeSlide` thành giây, và ghi lại rằng chỉ `children[0]` được dùng làm template clone trên trang published.
- Descriptor `carousel` nay ghi lại rằng renderer ghi đè `styles.width`, `autoplayMode` là string `'off'|'start'|'repeat'` (không phải boolean), và thêm key config `transition`/`transitionTime`; descriptor `slide` và `popup` nay đánh dấu `specials.src` là không hoạt động trên renderer published (đặt background qua `styles.background` thay thế).
- Descriptor `popup` nay liệt kê các giá trị `position` và ghi lại các key `openInPage`, `delayPopup`, `scrollTo`, và `maxHeight`.
- Descriptor `text-block` nay ghi lại rằng `styles.background` kích hoạt chế độ gradient text-fill (cần `styles['-webkitBackgroundClip']:'text'`) và `styles.backgroundTxt` là key đúng cho hộp màu phía sau text; `config.virtualHeight` cũng được ghi lại.
- Descriptor `image-block` nay giải thích rằng renderer live đọc `styles.background` (không phải `specials.src`) và server tự tính từ `specials.src` trong mỗi lần expand; các key crop CDN (`widthBgImage`, `heightBgImage`, `topBgImage`, `leftBgImage`) và `keep_solution` nay được ghi lại.
- Descriptor `rectangle` nay ghi lại đầy đủ `config.svgMask` cho icon SVG có thể mở rộng theo từng breakpoint và khuyến nghị pattern này thay cho emoji bàn phím trên card; seed `line` nay set mặc định `borderWidth`, `borderStyle`, và `borderColor` (trước đây không có visual default nên phần tử render vô hình nếu không style rõ ràng).
- Descriptor `button` nay cảnh báo rằng hover action `change_background` và `change_text_color` bị hỏng trên trang published (CSS variable chúng dùng không bao giờ được định nghĩa lúc publish); dùng `change_color` với `change_color_type` thay thế.
- Descriptor `video` nay ghi lại specials bắt buộc theo từng `typeVideo`, ghi lại rằng `url()` trong `styles.background` ưu tiên hơn poster `specials.img` (không set màu background phẳng trên phần tử video), và ghi lại `videoFit`.
- Seed `gallery` nay set `config.showThumbnail:true` trên cả hai breakpoint; trước đây không set thì renderer live hiển thị dải thumbnail 80px trong khi editor ẩn nó; descriptor ghi lại rằng video item phải dùng `type:'video'` và `typeVideo:'upload'` render rỗng trên live.
- Descriptor `html-box` và `editor-blog` nay làm rõ sự khác biệt ngược nhau trong việc escape HTML (`html-box` lưu HTML đã escape; `editor-blog` lưu HTML thô) và cả hai có wrapper height cố định bằng `styles.height`.
- Descriptor `form` nay ghi lại rằng mọi field của form phải là con trực tiếp (không lồng trong group hay rectangle), sửa `submit_success` thành kiểu số (không phải string), đánh dấu `popup_target` là bắt buộc khi `submit_success=1`, và thêm `sync_to_crm`; seed nay set `fb_event_type:'none'` và `sync_to_crm:'none'`.
- Descriptor `checkbox` nay đánh dấu phần tử này không hoạt động trên trang published; dùng `checkbox-group` với một option thay thế.
- Descriptor `address` nay đánh dấu `specials.field_name` là giá trị cố định chuẩn `province_id/district_id/commune_id` mà renderer yêu cầu, và seed nay set trực tiếp giá trị này (trước đây seed một giá trị động `address_<id>` khiến dropdown không bao giờ có dữ liệu).
- Seed `verify-code` nay set `type_otp_input:'split-input'` và `length_otp:6`; descriptor ghi lại rằng split-input chỉ render ô OTP cho `length_otp` 4 hoặc 6.
- Descriptor `cart-items` nay nêu rõ cảnh báo không đặt phần tử này; descriptor `table` nay đánh dấu `specials.sourceTable` là key nội dung chính (SSR publisher chỉ render key này và nhánh google_sheet bị comment trong publisher sản xuất).
- Seed `countdown` nay set `customize:'nothing'` (trước là `false`) và thêm `showHour:true`; descriptor sửa `customize` từ boolean thành string `'customize'|'nothing'` và đánh dấu `specials.type` là bắt buộc.
- Seed `spin-wheel` nay set `background`, `backgroundBtn`, `spin`, `rotate`, `popup`, `popupTurnOver`, và `showCoupon`; descriptor sửa `spin` thành string-số lượt quay, đánh dấu `message` là bắt buộc khi `popup='default'`, và sửa `showCoupon` thành string `'yes'|'no'`.
- Descriptor `notify` nay sửa giá trị `dataType` (1=Google Sheets, 2=dataset; không có `0` static), sửa `soundMode` thành string `'none'|'default'|'link'` (trước ghi là boolean), sửa ngữ nghĩa `source`/`sheetID` (source là ID spreadsheet; sheetID là tên tab), và ghi lại `config.notiPos` cho việc ghim toast vào góc viewport.
- Hover action `change_background` và `change_text_color` nay được ghi lại là legacy và bị hỏng trên trang published trong event vocab; `change_color` với `change_color_type` là giải pháp hiện đại đúng đắn.
- `get_generation_guide` nay có thêm mục TEXT HEIGHT MATH giải thích chiều cao `text-block` trên live là auto kèm công thức ước tính wrap; mục HERO cảnh báo không để cột text chạy dưới ảnh bên cạnh; mục FEATURES khuyến nghị `rectangle`+`config.svgMask` thay emoji bàn phím cho icon card; ghi chú CARD ANATOMY ghi lại pattern group-là-container.
- Hướng dẫn server nay ghi lại rằng `get_element` phải được gọi cho bất kỳ loại phần tử nào chưa được fetch trong cuộc hội thoại hiện tại (kể cả khi build trang thứ hai trong một phiên dài mà context lịch sử trước có thể đã bị nén).
- Thông báo lỗi "has children but not a container type" của `validate_page` nay bao gồm id phần tử và gợi ý fix bằng `patch_page` mô tả cấu trúc group-với-rectangle-backdrop đúng.

## [1.0.55] - 2026-06-10

### Fixed
- Lệnh `install` nay xác định đúng đường dẫn `claude_desktop_config.json` trên Windows khi Claude Desktop được cài từ Microsoft Store: bản Store bị sandbox bởi MSIX và đọc config từ `%LOCALAPPDATA%\Packages\Claude_<hash>\LocalCache\Roaming\Claude\` thay vì `%APPDATA%\Claude`; trình cài đặt ưu tiên kiểm tra thư mục package trước và fallback về đường dẫn cũ khi không tìm thấy package Store.

## [1.0.54] - 2026-06-10

### Added
- Trình cài đặt (lệnh `install`) nay hỗ trợ thêm năm IDE/agent: Antigravity, Gemini CLI, Cline, Kiro và OpenCode; truyền `--ide antigravity`, `--ide gemini`, `--ide cline`, `--ide kiro`, hoặc `--ide opencode`, chọn từ menu tương tác, hoặc dùng `--ide all` để cấu hình tất cả mục tiêu được hỗ trợ cùng một lúc; lệnh uninstall cũng bao phủ cả năm IDE mới.

### Fixed
- Lệnh `login` không còn bị treo sau khi xác thực thành công khi trình duyệt giữ kết nối keep-alive; loopback server nay đóng tất cả kết nối đang mở cùng với listener khi thành công hoặc hết thời gian chờ.
- Lệnh `login` nay hiển thị lỗi lưu thông tin đăng nhập (lỗi quyền, đầy đĩa, khóa file bởi antivirus, v.v.) dưới dạng thông báo lỗi mô tả rõ ràng thay vì crash âm thầm bên trong request handler.
- Flag `login --port` nay kiểm tra giá trị được cung cấp có phải là số nguyên hợp lệ và thoát với thông báo lỗi rõ ràng khi không phải.

## [1.0.53] - 2026-06-10

### Fixed
- Lệnh `login` trên Windows nay mở URL kết nối chính xác: trước đây `cmd /c start` tách URL tại ký tự `&` đầu tiên (do hiểu `&` là dấu phân cách lệnh), khiến OAuth callback nhận thiếu tham số `state` và bị từ chối; URL hiện được truyền với `windowsVerbatimArguments: true` và đặt trong dấu nháy kép để toàn bộ URL được gửi đến trình duyệt nguyên vẹn.

## [1.0.52] - 2026-06-10

### Added
- `validate_page` nay báo lỗi khi một element có loại không được renderer hỗ trợ animation (chỉ `group`, `image-block`, `text-block`, `rectangle`, `button`, `countdown`, `line`, `list-paragraph` và `notify` được hỗ trợ) mà lại đặt `config.animation.name` khác `none`; element sẽ render bị kẹt ở trạng thái trước animation, và thông báo lỗi kèm gợi ý sửa bằng `patch_page`.
- `validate_page` nay báo lỗi khi `config.animation.name` được đặt thành giá trị không có trong bộ animate.css của editor; keyframe không xác định sẽ không chạy và element có thể render bị kẹt hoặc mờ.
- `validate_page` nay phát cảnh báo khi `styles.opacity` nhỏ hơn 1 ở bất kỳ breakpoint nào, vì CSS opacity là vĩnh viễn và khiến element cùng toàn bộ nội dung bên trong bị mờ mãi mãi; cảnh báo khuyến nghị dùng rgba() alpha trên thuộc tính `color` hoặc `background` thay thế, hoặc sửa giá trị qua `patch_page`.

### Changed
- Quy tắc animation trong `get_generation_guide` nay liệt kê 9 loại element hỗ trợ animation, liệt kê các nhóm animation entrance phổ biến trong animate.css (`fadeIn*`, `slideIn*`, `zoomIn*`, `bounceIn*`, `backIn*`, `flipIn*`, `lightSpeedIn*`, `rotateIn*`, `rollIn`, `jackInTheBox`), và cấm rõ ràng việc đặt `styles.opacity` dưới 1 cho mục đích tạo hiệu ứng thị giác, hướng tác giả dùng rgba() alpha thay thế.

## [1.0.51] - 2026-06-10

### Added
- Các response dry-run của `create_page`, `update_page` và `add_section` nay đều trả về `draft_id`, đồng thời cả ba công cụ đều nhận `draft_id` làm tham số đầu vào: truyền `draft_id` được trả về cùng `dry_run:false` (hoặc vào lệnh gọi `patch_page` tiếp theo) để xác nhận, thử lại hoặc sửa payload đã cache mà không cần gửi lại toàn bộ source JSON.
- Tất cả các HTTP call tới backend và `search_images` (Pexels trực tiếp và proxy) nay áp dụng timeout (mặc định 60 s, có thể ghi đè qua `WEBCAKE_HTTP_TIMEOUT_MS`); các call bị timeout trả về thông báo lỗi mô tả rõ rằng backend có thể đã hoàn tất thao tác.

### Changed
- `create_page`, `update_page` và `add_section` nay ghi payload đã xác thực vào draft cache TRƯỚC khi thực hiện network call, nên mọi timeout hoặc lỗi mạng luôn trả về `draft_id` có thể dùng để thử lại hoặc sửa mà không cần xây dựng lại source.
- Lỗi xác thực của `update_page` nay trả về `draft_id` kèm theo danh sách lỗi, tương tự hành vi của `create_page`, cho phép dùng `patch_page({ draft_id, patches })` để sửa chỉ các element vi phạm.
- `patch_page` nay xử lý cả ba loại draft: `page` (create thất bại — tạo trang mới), `sections` (payload `add_section` đã cache — append vào trang đang lưu) và `update` (source `update_page` hoặc patch live-page đã cache — ghi đè trang live); `patches` rỗng hoặc bị bỏ qua kèm `draft_id` sẽ commit source đã cache nguyên trạng (bỏ qua bước apply, xác thực lại, tôn trọng `dry_run`) — đây là luồng retry chung cho mọi lần ghi bị timeout.
- `patch_page` ở chế độ `page_id` (live-page) nay cache merged source đã patch trước khi lưu; timeout hoặc lỗi mạng sẽ trả về `draft_id` để retry mà không cần gửi lại patch.
- Hướng dẫn server được cập nhật với quy tắc `RETRY-AFTER-TIMEOUT` bao phủ tất cả các công cụ mutating và quy tắc `DRY-RUN CACHE` mới: mọi công cụ mutating đều cache payload trước network call và trả về `draft_id` khi thất bại; các response dry-run của `create_page`, `update_page` và `add_section` đều trả về `draft_id` để commit mà không cần gửi lại source.

## [1.0.50] - 2026-06-10

### Added
- Công cụ `publish_page` mới giúp đưa trang lên live: đọc source đang lưu của trang, lưu thành phiên bản mới và tạo hoặc cập nhật bản ghi `page_published`; nhận tùy chọn `custom_domain` và `custom_path`; mặc định `dry_run=true` trả về bản xem trước request đã che JWT; khi thành công trả về `published_url` (URL tên miền tùy chỉnh nếu đính kèm, ngược lại là link preview-host) và `preview_url`.

### Changed
- `preview_url` được trả về bởi `create_page`, `update_page` và `add_section` nay được gắn lại vào đúng host preview công khai (preview.localhost:5800 / staging.webcake.me / www.webcake.me) thay vì subdomain builder; biến môi trường `WEBCAKE_PREVIEW_BASE` mới và request header `x-webcake-preview-base` cho phép ghi đè host, và cả ba preset môi trường nay đều có thêm trường `previewBase`.
- Hướng dẫn server nay ghi lại sự khác biệt giữa preview và publish: `preview_url` từ `create_page`/`update_page`/`add_section` render source đang lưu ngay lập tức mà không cần bước publish; chỉ gọi `publish_page` khi người dùng muốn trang được public trên tên miền tùy chỉnh hoặc URL đã publish.
- Mô tả tham số của `patch_page` và `add_section` nay nêu rõ rằng element node và section node có thể ở dạng sparse (server sẽ hydrate `properties`/`runtime`/`events`+`children` rỗng/`config` theo breakpoint từ factory defaults).

## [1.0.49] - 2026-06-10

### Changed
- `get_page` nay trả về source đã compacted theo mặc định: các boilerplate theo factory-default (`properties`, `runtime`, `events`/`children` rỗng, `config` theo breakpoint, và các style key trùng với seed) được loại bỏ khỏi mỗi element trước khi trả về, giữ lại đúng dạng sparse authoring; response bao gồm `compacted:true` và một ghi chú inline; truyền `compact:false` để nhận cây đã lưu nguyên vẹn.
- `get_element` nay trả về skeleton ở dạng sparse authoring: trường `skeleton` chỉ chứa các key mà model thực sự cần emit (`id`, `type`, `styles` của cả hai breakpoint, `specials`, `events` thực có); một ghi chú `authoring` được thêm vào top-level của response để nhắc lại quy tắc.
- `new_element` nay trả về element node ở dạng sparse authoring (chỉ các key cần thiết — không có `properties`, `runtime`, `events`/`config` rỗng) để model có thể sao chép kết quả trực tiếp mà không cần loại bỏ boilerplate.
- Mô tả tham số của `create_page`, `update_page`, `add_section` và `patch_page` nay nêu rõ rằng sparse element node được chấp nhận và `properties`/`runtime`/`events`+`children` rỗng/`config` theo breakpoint nên được bỏ qua; server sẽ hydrate từ factory defaults.
- `get_generation_guide` và hướng dẫn server nay nêu rõ toàn bộ vòng lặp authoring là sparse từ đầu đến cuối: skeleton từ `get_element`, output từ `new_element`, và source từ `get_page` đều ở dạng sparse, nên model chỉ cần chỉnh sửa và gửi lại mà không cần thêm lại boilerplate.
- Các ví dụ trong element descriptor của `text-block`, `image-block`, `button`, `input`, `select` và `popup` nay được viết ở dạng sparse authoring, loại bỏ `properties`, `runtime`, `events` rỗng và `config` theo breakpoint để củng cố format emit mong đợi.

## [1.0.48] - 2026-06-10

### Added
- `create_page` nay lưu source đã expand vào bộ nhớ draft khi xác thực thất bại và trả về `draft_id` kèm theo danh sách lỗi, cho phép agent chỉ sửa các element vi phạm mà không cần xây dựng lại và gửi lại toàn bộ source.
- `patch_page` nay nhận `draft_id` (được trả về bởi `create_page` thất bại) thay thế cho `page_id`: áp dụng các op theo element lên draft đã cache, xác thực lại toàn bộ cây đã merge, giữ lại các sửa đổi một phần qua nhiều vòng patch cho đến khi cây hợp lệ, rồi tạo trang; draft hết hạn sau khoảng 30 phút (tối đa 50 bản ghi trong bộ nhớ).

### Changed
- Workflow chỉnh sửa trong `get_generation_guide` và hướng dẫn server nay ghi lại luồng fix-after-error qua `draft_id`: khi `create_page` thất bại do lỗi xác thực, dùng `draft_id` được trả về cùng với `patch_page({ draft_id, patches, dry_run:false })` để sửa chỉ các element vi phạm và hoàn tất việc tạo trang mà không cần xây dựng lại source.

## [1.0.47] - 2026-06-10

### Added
- Công cụ `patch_page` mới cho phép chỉnh sửa trang hiện có theo element id mà không cần gửi lại toàn bộ source: agent gửi các op theo element (`update`, `replace`, `remove`, `add` được định danh bằng id), MCP tải source hiện tại, áp dụng các op, xác thực toàn bộ cây đã merge (chặn nếu có lỗi) rồi lưu; mặc định `dry_run=true`; cần thông tin xác thực ngay cả khi dry run vì phải tải source thực tế.

### Changed
- Workflow trong `get_generation_guide` được mở rộng từ bốn bước trở lại thành sáu bước: `get_element` được gọi riêng lẻ cho từng element type ở bước 2, hình ảnh được tải theo từng slot ở bước 3b, `validate_page` được khôi phục thành bước 5 bắt buộc trước khi lưu, và `create_page` ở bước 6 nay khuyến nghị xem trước với `dry_run=true` trước khi ghi thật.
- Workflow chỉnh sửa trong `get_generation_guide` và hướng dẫn server nay chỉ định agent ưu tiên dùng `patch_page` cho các chỉnh sửa nhỏ (chỉ gửi id element đã thay đổi kèm op thay vì toàn bộ source) và bổ sung luồng fix-after-error: khi `create_page`, `update_page` hoặc `add_section` báo lỗi xác thực, chỉ cần sửa các element id vi phạm bằng `patch_page` thay vì xây dựng lại toàn bộ source.
- Hướng dẫn server khôi phục yêu cầu bắt buộc phải gọi `validate_page` và sửa mọi lỗi trước khi gọi `create_page` hoặc `update_page`, đảo ngược quy tắc "VALIDATION IS BUILT IN" từ v1.0.45 đã bỏ bước riêng này.
- Hướng dẫn server cập nhật quy tắc `dry_run`: chỉ được bỏ qua bước dry-run trước khi ghi khi `validate_page` đã pass và không còn lỗi nào.

## [1.0.46] - 2026-06-09

### Changed
- `validate_page` nay phát cảnh báo tư vấn khi không có section, button hay text nào trên trang mang màu thực sự (không phải trắng, đen hoặc xám), giúp phát hiện các trang sẽ render ra một mảng phẳng, không màu vì background section chưa được đặt.
- Gợi ý xây dựng section trong `get_generation_guide` nay yêu cầu rõ ràng phải đặt `responsive.<bp>.styles.background` cho mỗi section ở cả hai breakpoint — factory default của section không có background, nên section không được đặt sẽ render trong suốt/trắng — đồng thời chỉ định agent luân phiên các band sáng, tông màu nhạt và tối từ palette đã khóa để các section liên tiếp trông rõ ràng khác biệt nhau.

## [1.0.45] - 2026-06-09

### Changed
- Workflow trong `get_generation_guide` được rút gọn xuống còn bốn bước: việc đọc loại phần tử và tìm ảnh nay được gộp thành các lần gọi batch duy nhất (`get_element({types:[…]})` và `search_images({queries:[…]})`), đồng thời bỏ bước `validate_page` riêng trước `create_page` vì công cụ lưu trang đã tự xác thực và chặn lỗi bên trong.
- Hướng dẫn server thay thế quy tắc "luôn gọi `validate_page` trước khi lưu" bằng ghi chú VALIDATION IS BUILT IN: `create_page`, `update_page` và `add_section` đều tự xác thực source và chặn lỗi, nên chỉ cần gọi `validate_page` riêng khi lắp ráp source mà chưa lưu trong cùng lượt đó.
- Hướng dẫn server cập nhật workflow chỉnh sửa trang để đặt `find_pages` làm bước tra cứu đầu tiên khi chưa có `page_id`, và chỉ định agent gọi `update_page` trực tiếp với `dry_run=false` thay vì chạy bước `validate_page` riêng trước.

## [1.0.44] - 2026-06-09

### Added
- Công cụ `find_pages` mới tìm kiếm các trang trong tài khoản theo tên, domain (khớp với `custom_domain` hoặc `default_domain`), và/hoặc page id (các bộ lọc kết hợp theo AND) qua endpoint chuyên dụng `/api/v1/ai/search_pages` trên backend; mỗi kết quả bao gồm `id`, `name`, `organization_id`, `custom_domain`, `default_domain` và `updated_at` để agent xác định đúng trang trước khi chỉnh sửa — tự fallback về lọc `list_pages` phía client theo tên/id khi backend trả về 404 (lọc theo domain không khả dụng trong luồng fallback này).

### Changed
- Hướng dẫn server nay chỉ định agent gọi `find_pages` làm bước tra cứu khi chưa có `page_id` trước chu trình get→chỉnh sửa→update, đồng thời bổ sung `find_pages` vào danh sách công cụ.

## [1.0.43] - 2026-06-09

### Changed
- Trang hướng dẫn `GET /` được làm mới toàn bộ nội dung: cập nhật tiêu đề trang và meta description, đơn giản hóa câu trả lời FAQ bằng cả tiếng Anh và tiếng Việt, và làm rõ các đoạn văn bản trong phần how-it-works, nhãn sơ đồ luồng và thẻ use-case.

## [1.0.42] - 2026-06-09

### Fixed
- `validate_page` nay phát lỗi khi element `countdown` có `specials.language` là giá trị nằm ngoài tám word-value được hỗ trợ (`vietnam`, `english`, `filipino`, `khmer`, `lao`, `indonesian`, `thai`, `malay`, `custom`); locale code như `"vi"` hay `"en"` sẽ âm thầm làm crash renderer do truyền key không nhận dạng được vào bảng ngôn ngữ nội bộ của renderer.
- `get_element` cho `countdown` nay ghi rõ `specials.language` phải là một trong tám word-value hoặc `"custom"` (không phải locale code như `"vi"`/`"en"`), và `"custom"` yêu cầu `specials.customTranslation` với các chuỗi nhãn `day`, `hour`, `minute` và `second`.
- Seed element `countdown` nay đặt `specials.language` thành `"english"` theo mặc định, giúp các element countdown mới tạo hợp lệ mà không cần cấu hình thủ công.

## [1.0.41] - 2026-06-09

### Changed
- `get_generation_guide` và hướng dẫn server nay yêu cầu agent viết toàn bộ nội dung trang bằng cùng ngôn ngữ người dùng đang nhắn tin, với đầy đủ dấu và ký tự chính xác — đối với tiếng Việt, mọi từ phải mang dấu đúng chuẩn (ví dụ: "Trân Trọng Kính Mời", "Ngày 15 Tháng 08 Năm 2025") và văn bản bỏ dấu kiểu "không dấu" bị cấm rõ ràng.

## [1.0.40] - 2026-06-09

### Added
- Công cụ `ingest_html` mới phân tích cú pháp một chuỗi HTML thành AST tham chiếu thu gọn (~2–5KB) phân loại các section theo vai trò (header, hero, features, form, cta, footer, v.v.) và trích xuất tiêu đề, CTA, hình ảnh, trường form cùng gợi ý thương hiệu (màu sắc chủ đạo, phông chữ), giúp agent sử dụng layout trang hiện có làm điểm neo mà không cần đọc HTML thô từng token.
- Công cụ `ingest_url` mới tải về một trang HTTP(S) công khai (timeout 10s, giới hạn 2MB) và xử lý qua cùng pipeline AST của `ingest_html`, kèm cảnh báo khi trang có vẻ được render phía client (`<body>` gần như trống).

### Changed
- `get_element` nay hỗ trợ chế độ batch qua tham số mảng `types` — lấy tất cả element type mà một section cần trong một lần gọi duy nhất (vd. `types:['section','text-block','image-block','button']`) và nhận về `{ elements: { [type]: details } }`; cú pháp gọi đơn với `type` giữ nguyên để tương thích ngược.
- `search_images` nay hỗ trợ chế độ batch qua tham số mảng `queries` — chạy song song một truy vấn cho mỗi slot hình ảnh trong một lần gọi duy nhất, với `pick='best'` (mặc định) trả về ảnh tốt nhất mỗi truy vấn dưới dạng gọn để điền thẳng vào `specials.src`, và `pick='all'` trả về toàn bộ kết quả mỗi truy vấn; bổ sung thêm các tham số lọc `orientation`, `size` và `color`.
- `create_page`, `update_page`, `add_section` và `validate_page` nay mở rộng (expand) các element node rút gọn trước khi xác thực/lưu: agent có thể bỏ qua các trường boilerplate (`properties`, `runtime`, `events`/`children` rỗng, `config` theo breakpoint) và server sẽ tự hydrate mỗi node từ seed mặc định của loại đó, giảm khoảng một nửa lượng JSON agent phải emit cho mỗi phần tử.
- `add_section` nay gửi section mới trực tiếp tới backend qua endpoint chuyên dụng `/api/v1/ai/append_section` (append phía server — không cần get+put toàn bộ source), chỉ fallback về luồng get→merge→validate→put khi endpoint đó trả về 404 (backend cũ).
- `validate_page` nay phát cảnh báo tư vấn khi các section có lề trái không nhất quán (chênh lệch hơn 48px trên desktop), chỉ rõ các section vi phạm và giá trị lề của chúng nhằm phát hiện lỗi căn chỉnh trang phổ biến nhất.
- Hướng dẫn server nay chỉ định agent gọi `get_element({types:[...]})` và `search_images({queries:[...]})` theo batch khi một section cần nhiều element type hoặc nhiều hình ảnh, đồng thời bổ sung phần REFERENCE INPUT mô tả ba chế độ nhập liệu tham chiếu: ảnh chụp màn hình trong chat (phân tích natively), chuỗi HTML qua `ingest_html`, và URL qua `ingest_url`.
- Hướng dẫn server nay làm rõ khi nào bỏ qua dry-run: gọi `create_page`/`update_page` với `dry_run=false` trực tiếp khi ý định người dùng đã rõ ràng và `validate_page` đã pass, thay vì luôn phải xem trước trước.

## [1.0.39] - 2026-06-08

### Internal
- Thêm manifest MCP Registry `server.json` (namespace `io.github.vuluu2k/webcake-landing-mcp`) và trường `mcpName` tương ứng trong `package.json` để MCP Registry chính thức có thể xác minh quyền sở hữu gói npm.

## [1.0.38] - 2026-06-08

### Added
- Công cụ `add_section` mới cho phép gắn thêm một hoặc nhiều section vào trang hiện có mà không cần gửi lại toàn bộ source: server lấy trang hiện tại, gắn thêm section mới, xác thực toàn bộ cây đã ghép (lỗi sẽ chặn lưu; cảnh báo chỉ mang tính tham khảo) rồi lưu lại — cho phép xây dựng trang lớn theo từng bước (`create_page` với skeleton nhỏ, sau đó gọi `add_section` một lần cho mỗi section) để tránh mất kết nối khi payload `create_page` quá lớn.

### Changed
- `get_generation_guide` và hướng dẫn server nay định vị agent là nhà thiết kế landing page chuyên nghiệp: trước khi dựng bất kỳ phần tử nào, agent phải khóa một design system (palette màu chính xác, thang chữ, lưới khoảng cách 8px và thông số button/card dẫn xuất từ màu chủ đạo của khách hàng) để toàn bộ trang nhất quán và trông như sản phẩm của một studio.
- `get_generation_guide` nay bổ sung phần PREMIUM CRAFT với hướng dẫn cụ thể về khoảng trắng, phân cấp chữ, kỷ luật màu sắc, nhịp khoảng cách 8px, tính nhất quán của component và trọng lượng nút CTA nhằm nâng cao chất lượng trang được tạo ra.
- `get_generation_guide` mở rộng quy tắc page margin thành một trục ngang dùng chung cho toàn trang (lề trái 80 desktop / 20 mobile, chiều rộng nội dung 800 / 380) áp dụng nhất quán cho header và mọi section, đồng thời cập nhật gợi ý dựng HEADER để neo logo và CTA vào đúng trục này.
- `get_generation_guide` và hướng dẫn server nay yêu cầu agent giao tiếp với khách hàng bằng ngôn ngữ đời thường, không dùng thuật ngữ kỹ thuật, và mô tả lại thiết kế đề xuất bằng ngôn ngữ thông thường trước khi bắt đầu tạo trang.
- `get_generation_guide` thêm bước 0b trong workflow, yêu cầu agent khóa design system (palette, thang chữ, thang khoảng cách và thông số component) ngay sau khi khách hàng xác nhận outline, trước khi lắp ráp JSON.
- Hướng dẫn server bổ sung quy tắc xây dựng tăng dần cho trang lớn (4+ section): dùng `create_page` với skeleton nhỏ rồi gọi `add_section` mỗi lần một section; `add_section` nay được liệt kê trong danh sách công cụ.
- `get_element` cho `text-block` nay cảnh báo rõ ràng rằng màu chữ phải luôn tương phản với band section bên dưới, và màu tiêu đề mặc định trong seed của phần tử thay đổi từ trắng (`rgba(255,255,255,1)`) sang gần đen (`rgba(26,32,44,1)`) để tránh chữ bị ẩn trên band sáng.

## [1.0.37] - 2026-06-08

### Changed
- `get_generation_guide` nay bổ sung gợi ý dựng section HEADER yêu cầu agent đặt mọi phần tử con trong header (logo, tên thương hiệu, nút CTA) trên cùng một đường trung tâm dọc bằng cách khớp `top + height/2` giữa tất cả các phần tử con, đồng thời giữ margin trái/phải của header nhất quán với các section bên dưới.
- `get_generation_guide` nay mở rộng quy tắc CONTRAST để bao phủ rõ ràng các band section có màu bão hòa và màu trung gian (vàng, cam, xanh ngọc, hồng): agent phải chọn màu chữ theo độ sáng của band — gần đen trên band sáng hoặc band trung gian rực rỡ, gần trắng trên band tối — và quy tắc nay cấm rõ ràng chữ có alpha thấp (dưới ~0,85), xám nhạt hoặc gần trắng trên band có màu; icon và chú thích đi kèm cũng phải tuân theo quy tắc tương tự như chữ bên cạnh chúng.

## [1.0.36] - 2026-06-08

### Changed
- Trang hướng dẫn `GET /` nay hiển thị "Claude · Codex · Cursor, v.v." thay vì chỉ "Claude · Cursor" trong sơ đồ luồng AI assistant, phản ánh danh sách rộng hơn các AI client được hỗ trợ.

## [1.0.35] - 2026-06-08

### Changed
- `get_generation_guide` nay bổ sung bước workflow rõ ràng (3b) yêu cầu agent gọi `search_images` cho mọi hình ảnh trang cần (hero, sản phẩm, giới thiệu, tính năng, gallery), đặt URL trả về vào `specials.src` hoặc `link` của gallery item với `src.large` cho hero/banner và `src.medium` cho card/thumbnail, trong đó `avg_color` được ghi chú là gợi ý chọn màu nền section phù hợp; `https://placehold.co/<width>x<height>` nay được ghi lại là fallback chỉ khi `search_images` trả về `ok:false`.

## [1.0.34] - 2026-06-08

### Added
- Công cụ `search_images` mới truy vấn ảnh stock Pexels theo chủ đề tiếng Anh ngắn gọn và trả về các URL sẵn sàng hotlink ở nhiều kích thước; dùng `src.large` cho ảnh hero/banner và `src.medium` cho card/thumbnail — hoạt động ngay lập tức qua shared hosted proxy, hoặc đặt `PEXELS_API_KEY` (env) hay header `x-pexels-key` để dùng quota Pexels riêng (miễn phí tại pexels.com/api).
- HTTP server nay cung cấp endpoint `GET /api/images/search` như một shared image proxy, cho phép người dùng `npx` không có Pexels API key cục bộ vẫn lấy được ảnh stock thực thông qua server được host.
- Khi khởi động, server nay đọc file `.env` cục bộ (trong thư mục hiện tại hoặc cạnh file binary) cho các biến môi trường như `PEXELS_API_KEY`; biến môi trường thực tế và header per-request vẫn được ưu tiên hơn.

### Changed
- Hướng dẫn server nay chỉ dẫn agent gọi `search_images` trước và đặt URL ảnh Pexels thực vào `specials.src`, chỉ fallback về `https://placehold.co/<width>x<height>` khi `search_images` trả về `ok: false`.

## [1.0.33] - 2026-06-08

### Fixed
- `get_element` cho `country-select` nay đánh dấu `specials.field_placeholder` là bắt buộc (renderer sẽ crash nếu thiếu trường này), và seed phần tử nay xuất giá trị mặc định.
- `get_element` cho `group-select-item` nay đánh dấu `specials.field_placeholder` là bắt buộc (renderer sẽ crash nếu thiếu trường này), và seed phần tử nay xuất giá trị mặc định.
- `validate_page` nay báo lỗi khi `specials.field_placeholder` vắng mặt trên phần tử `country-select` hoặc `group-select-item`, mở rộng phạm vi kiểm tra từ `select` đã được thêm ở phiên bản 1.0.32.

## [1.0.32] - 2026-06-08

### Fixed
- `get_element` cho `select` nay đánh dấu `specials.field_placeholder` là bắt buộc (renderer đã xuất bản sẽ crash nếu thiếu trường này), seed phần tử nay xuất giá trị mặc định, và `validate_page` nay báo lỗi khi trường này vắng mặt, đồng thời cảnh báo khi dùng nhầm key `specials.placeholder` thay vì `specials.field_placeholder`.
- `get_element` cho `select`, `radio` và `checkbox-group` nay ghi lại rõ rằng các item trong `specials.options` phải dùng cấu trúc `{id, name}` — không phải kiểu HTML `{label, value}` — và `validate_page` nay báo lỗi với bất kỳ option nào thiếu trường `name` kiểu chuỗi, kèm gợi ý chẩn đoán khi phát hiện các key `label`/`value`.

## [1.0.31] - 2026-06-08

### Fixed
- `get_element` cho `spin_wheel` nay ghi lại đúng `specials.code` là chuỗi phân cách bằng dấu xuống dòng (mỗi dòng một segment theo định dạng `couponCode|Tên giải|percent`), không phải mảng, và `specials.message` là chuỗi template cho popup kết quả (không phải mảng nhãn segment); seed phần tử nay xuất cả hai trường đúng định dạng để trang được render chính xác.
- `get_element` cho `gallery` nay ghi lại đúng `specials.media` là mảng các media object (`{type, link, linkVideo, typeVideo, imageCompression}`), không phải mảng URL thuần; seed phần tử, `get_generation_guide` và hướng dẫn server đều đã cập nhật cấu trúc object đúng để gallery hiển thị ảnh thay vì render trắng.

## [1.0.30] - 2026-06-08

### Changed
- Hướng dẫn cho agent nay yêu cầu thu thập toàn bộ kết quả `get_element` và `get_generation_guide` trước khi lắp ráp nguồn trang, xây dựng cây phần tử đầy đủ trong một lần duy nhất, và không xen kẽ các lời gọi tham chiếu giữa các lần preview `create_page` hoặc `update_page`.
- Hướng dẫn cho agent nay quy định chỉ chạy dry-run một lần duy nhất: gọi `create_page` hoặc `update_page` với `dry_run=true` đúng một lần, hiển thị kết quả cho người dùng, và chỉ gửi `dry_run=false` sau khi được xác nhận; nếu dry-run phát sinh lỗi validation thì sửa qua `validate_page` và chạy lại một lần — không được lặp nhiều dry-run để "kiểm tra" nguồn.

## [1.0.29] - 2026-06-08

### Fixed
- Trang hướng dẫn `GET /` nay kiểm soát hoàn toàn việc khôi phục vị trí cuộn sau reload: tính năng scroll restoration tự nhiên của trình duyệt bị tắt trong script ở `<head>`, vị trí `window.scrollY` chính xác được lưu vào `sessionStorage` khi `beforeunload`/`pagehide` và được khôi phục ở cuối thẻ `<body>`, nhờ đó vị trí không bị lệch do các animation reveal và hero chưa kịp settle.
- Ảnh OG social card nay hiển thị đúng lệnh cài đặt (`npx -y webcake-landing-mcp install`) thay vì dạng rút gọn thiếu cờ `-y` và subcommand `install`.

## [1.0.28] - 2026-06-08

### Fixed
- Trang hướng dẫn `GET /` không còn tạo hiệu ứng cuộn cho quá trình trình duyệt khôi phục vị trí cuộn khi tải lại trang; smooth scrolling nay chỉ được bật sau một animation frame kể từ khi trang load xong, giữ nguyên cuộn mượt cho điều hướng anchor link mà không gây hiện tượng giật khi reload trang.

## [1.0.27] - 2026-06-08

### Fixed
- Route `GET /` của HTTP server nay phục vụ trang hướng dẫn HTML đầy đủ cho các crawler mạng xã hội và công cụ tìm kiếm (Facebook, Zalo, Twitter/X, LinkedIn, Slack, Telegram, WhatsApp, Discord, Google, Bing và các nền tảng khác) gửi `Accept: */*` thay vì `text/html`, nhờ đó link xem trước và các thẻ Open Graph được các bot này nhận diện đúng.

## [1.0.26] - 2026-06-07

### Added
- HTTP server nay phục vụ ảnh social card PNG được render sẵn 1200×630 tại `GET /og.png`; các meta tag `og:image` và `twitter:image` của trang hướng dẫn nay trỏ đến PNG để link xem trước hiển thị đúng trên Facebook, X, LinkedIn và Zalo — các nền tảng này không render asset `og:image` dạng SVG.
- Phần `<head>` của trang hướng dẫn nay bổ sung các meta tag `og:image:type`, `og:image:alt` và `twitter:image:alt` để hoàn thiện thông tin Open Graph và Twitter Card.

## [1.0.25] - 2026-06-07

### Changed
- `currency` đã được chuyển từ `options.currency` sang `settings.currency` trong mô hình nguồn trang; `new_page_skeleton` giờ xuất đúng vị trí, `get_generation_guide` ghi lại thay đổi, và `validate_page` kiểm tra theo schema đã sửa.
- `new_page_skeleton` giờ xuất `dynamic_pages: []` và `svariations: []` ở cấp cao nhất để việc chỉnh sửa round-trip không làm mất dữ liệu thương mại; `cartConfigs` được khởi tạo thành `{isActive: false}` thay vì `{}`.
- Skeleton `settings` của `new_page_skeleton` nay bao gồm các trường `robots`, `canonical`, `bhet` (code tùy chỉnh chèn cuối thẻ `<head>`) và `bbet` (code tùy chỉnh chèn trước `</body>`).
- `get_generation_guide` nay ghi lại các trường `settings.robots`, `settings.canonical`, `settings.bhet` và `settings.bbet`, đồng thời mô tả cấu trúc cấp cao nhất đầy đủ đã được sửa, bao gồm `dynamic_pages` và `svariations`.
- `get_element` cho `group-select-item` nay ghi lại các specials key `field_placeholder` và `options`, đồng thời làm rõ rằng item số lượng dùng mảng `options` tĩnh trong khi item thuộc tính lấy dữ liệu từ catalog sản phẩm lúc runtime.
- `get_element` cho `otp-phone` nay ghi lại specials key `message_otp_wrong` để tùy chỉnh thông báo lỗi hiển thị khi người dùng nhập OTP sai.

## [1.0.24] - 2026-06-07

### Changed
- Các bước cài đặt được đánh số trên trang hướng dẫn `GET /` nay hiển thị đường kết nối dọc mờ giữa các số thứ tự, tạo giao diện stepper rõ ràng.
- Các nút bên trong bước cài đặt trên trang hướng dẫn `GET /` nay hiển thị trên dòng riêng căn trái thay vì nằm inline bên cạnh nội dung bước.
- Ghi chú cài đặt và lệnh "cấu hình mọi IDE một phát" trên trang hướng dẫn `GET /` nay được nhóm chung trong một hộp tip có định dạng riêng, làm rõ mối liên hệ giữa ghi chú và lệnh.

## [1.0.23] - 2026-06-07

### Added
- Trang hướng dẫn `GET /` nay có nút chuyển chế độ sáng/tối trong header; lựa chọn được lưu vào `localStorage` và áp dụng trước khi trang hiển thị để tránh hiện tượng nhấp nháy giao diện.
- Mỗi khối code `<pre>` trên trang hướng dẫn `GET /` nay có nút sao chép nội dung một chạm.

### Changed
- Trang hướng dẫn `GET /` nay hiển thị đúng trên màn hình nhỏ (≤640 px): sơ đồ luồng pipeline xếp theo chiều dọc, header xuống dòng gọn gàng, và các phần tử `<code>` inline không còn tràn khung nữa.
- Lệnh cài đặt "cấu hình mọi IDE một phát" trên trang hướng dẫn `GET /` nay được hiển thị thành khối `<pre>` riêng thay vì code inline, giúp dễ sao chép bằng nút copy mới.

## [1.0.22] - 2026-06-07

### Added
- Biến môi trường `WEBCAKE_BUILDER_BASE` mới, HTTP header `x-webcake-builder-base`, và tham số truy vấn `?builder_base=` cho phép đặt host của page-builder dùng cho link editor và preview được trả về bởi `create_page` và `update_page`; mỗi preset môi trường (`local`, `staging`, `prod`) nay mang sẵn builder base mặc định, và khi không có giá trị nào được cung cấp, host sẽ được tự động suy ra từ API base (`api.<domain>` → `builder.<domain>`).
- Trang hướng dẫn `GET /` của HTTP server nay có sơ đồ luồng động song ngữ (vi/en) minh hoạ pipeline từ ý tưởng đến trang thật: Bạn → Trợ lý AI → MCP → WebCake.

### Fixed
- `create_page` và `update_page` nay trả về link editor và preview được đặt đúng gốc trên host page-builder thay vì SPA base (`WEBCAKE_APP_BASE`), nhờ đó link mở đúng trong trình soạn thảo trang thay vì SPA.

## [1.0.21] - 2026-06-07

### Added
- Trang hướng dẫn `GET /` của HTTP server nay hỗ trợ song ngữ (vi/en): thêm `?lang=en` vào URL để chuyển sang tiếng Anh (mặc định là tiếng Việt), kèm nút chuyển ngôn ngữ trong header của trang và các thẻ `<link rel="alternate" hreflang>` để công cụ tìm kiếm lập chỉ mục cả hai phiên bản ngôn ngữ.
- HTTP server nay phục vụ ảnh social card tại `GET /og.svg`, được tham chiếu bởi các meta tag `og:image` và `twitter:image` trên trang hướng dẫn, để link chia sẻ trên mạng xã hội và chat hiển thị ảnh xem trước có thương hiệu.
- Trang `GET /` nay có `<head>` SEO đầy đủ (Open Graph, Twitter Card, và dữ liệu có cấu trúc JSON-LD theo schema SoftwareApplication, WebSite và FAQPage) để URL server được lập chỉ mục và xem trước link hiển thị đúng khi chia sẻ.

## [1.0.19] - 2026-06-07

### Changed
- `get_generation_guide` nay có thêm khối "Section Playbook" liệt kê bộ section thường dùng cho trang thu lead và bán hàng COD (header, hero, tính năng/lợi ích, sản phẩm/ưu đãi, social proof, form thu lead, footer), giải thích khi nào nên thêm hoặc bỏ từng dải, và hướng dẫn dựng từng section (cách thể hiện hero, căn giữa hàng tính năng, đặt tên trường form, quy tắc nội dung footer) — đồng thời nhấn mạnh toạ độ vẫn phải suy ra từ phép tính căn giữa và điều chỉnh theo từng sản phẩm, thương hiệu.

## [1.0.18] - 2026-06-07

### Changed
- `new_element` cho `list-product` nay gán sẵn `styles.colorBtn` mặc định (`rgba(246,4,87,1)`) để nhãn nút của danh sách sản phẩm có màu nhấn nhìn thấy được mà không phải chỉnh style thủ công.
- `new_element` cho `survey` nay gán sẵn các style viền (`borderColor`, `borderStyle`, `borderWidth`, `margin`, `padding`) và điền sẵn `specials.selectedBackground` cùng `specials.selectedBorder` để thẻ lựa chọn hiển thị có khoảng cách và trạng thái chọn ngay từ đầu.

## [1.0.17] - 2026-06-07

### Fixed
- `get_element` và `get_generation_guide` không còn gợi ý `https://picsum.photos` làm ảnh placeholder thay thế; agent nay được hướng dẫn chỉ dùng `https://placehold.co/<width>x<height>` cho `specials.src` của `image-block`, nhất quán với mô tả `keySpecials` sẵn có trong catalog.

## [1.0.16] - 2026-06-06

### Changed
- Icon server (phục vụ tại `/favicon.svg` và nhúng trong `serverInfo.icons`) đã được tinh chỉnh về đúng logo thương hiệu Webcake: ô bo góc gradient xanh (#3FBB57 → #108B67) với chữ "W" trắng đúng nét và chấm nhấn màu đào (#FFD591).
- Trang `GET /` phục vụ cho trình duyệt nay là một hướng dẫn phong phú, tự chứa, giải thích MCP làm gì, liệt kê hai cách kết nối (cài npx local và URL remote) và hiển thị endpoint trực tiếp; URL hiển thị tự thích ứng theo hostname công khai thật qua header `x-forwarded-host` và `x-forwarded-proto` nên vẫn đúng khi chạy sau reverse proxy (Coolify, Traefik, Cloudflare).

## [1.0.15] - 2026-06-06

### Changed
- Icon server (phục vụ tại `/favicon.svg` và nhúng trong `serverInfo.icons`) đã được đổi từ placeholder hình tia chớp sang chữ "W" thương hiệu Webcake (ô bo góc xanh với chữ "W" trắng), khớp với logo dùng trong SPA Webcake.

## [1.0.14] - 2026-06-06

### Added
- HTTP server nay phục vụ SVG tia chớp xanh Webcake tại `/favicon.svg`, `/favicon.ico` và `/icon.svg` để các MCP client lấy favicon từ origin server hiển thị icon thương hiệu thay vì quả địa cầu chung chung.
- Bước bắt tay `initialize` của MCP nay kèm mục `serverInfo.icons` mang data URI tự chứa của icon Webcake, để các client có render icon server (ví dụ giao diện custom-connector của claude.ai) hiển thị icon thương hiệu mà không cần URL công khai.
- `GET /` trên HTTP server nay trả về một trang HTML tối giản có link favicon khi request kèm `Accept: text/html`; client kiểm tra sức khoẻ theo chương trình vẫn nhận JSON `{ ok: true }`.

## [1.0.13] - 2026-06-06

### Changed
- Lệnh con `login` nay tự đưa terminal trở lại tiêu điểm trên macOS sau khi trình duyệt trả token, nên người dùng không phải tự chuyển cửa sổ lại sau khi kết nối.
- Trang thành công hiển thị sau khi `login` hoàn tất đã được thiết kế lại với bố cục thẻ động hiện đại, huy hiệu dấu tích SVG và hỗ trợ dark mode đầy đủ.

## [1.0.12] - 2026-06-06

### Added
- Lệnh con `help` mới (`webcake-landing-mcp help`) in tóm tắt cách dùng cấp cao bao quát mọi lệnh con (`install`, `uninstall`, `login`, `serve`), tuỳ chọn toàn cục `--env`, và link tới repo GitHub.

### Changed
- Cờ `--help` và `-h` nay in phần trợ giúp cấp cao mới thay vì uỷ quyền cho `--help` của trình cài; các cờ riêng của install vẫn truy cập được qua `webcake-landing-mcp install --help`.

## [1.0.11] - 2026-06-06

### Removed
- Biến môi trường `WEBCAKE_HOST`, cờ cài `--host`, header request `x-webcake-host` và query `?host=` đã bị gỡ; không còn hỗ trợ định tuyến host Phoenix qua header `Host` tuỳ chỉnh.
- Biến môi trường `WEBCAKE_CONNECT_URL` không còn được lệnh con `login` chấp nhận; URL connect nay luôn suy ra từ preset môi trường đang dùng theo dạng `<appBase>/mcp-connect`, chỉ còn tuỳ chọn `--connect-url` tường minh là được phép ghi đè.

## [1.0.10] - 2026-06-06

### Added
- Biến môi trường mới `WEBCAKE_ENV=local|staging|prod` chọn một preset triển khai có tên, tự điền cả `WEBCAKE_API_BASE` lẫn `WEBCAKE_APP_BASE`, nên các tool lưu trữ (`create_page`, `update_page`, `list_pages`,…) kết nối đúng backend mà không phải đặt riêng hai biến URL.
- Cờ CLI toàn cục mới `--env <name>` (cũng chấp nhận `--env=<name>`) áp dụng một môi trường có tên trước khi đọc config; giá trị không hợp lệ truyền qua cờ sẽ thoát ngay kèm danh sách tên hợp lệ, trong khi `WEBCAKE_ENV` không hợp lệ bị bỏ qua âm thầm để các ghi đè base-URL tường minh vẫn hiệu lực.
- HTTP server nay chấp nhận `x-webcake-env` làm header theo từng request và `?env=<name>` làm query URL, cho từng caller chọn môi trường có tên mà không đổi môi trường của chính server.

### Changed
- Wizard `install` tương tác nay hiển thị bộ chọn môi trường (local / staging / prod) thay cho ô nhập URL `WEBCAKE_API_BASE` thô, và đề xuất đăng nhập qua trình duyệt (qua `login`) làm bước xác thực đầu tiên mặc định; `WEBCAKE_ENV` được ghi vào khối env của IDE thay cho `WEBCAKE_API_BASE`.
- Lệnh con `login` nay suy ra cả URL connect lẫn API base từ preset môi trường đang dùng và lưu `appBase` (URL SPA) vào `auth.json` cạnh `base` (URL API), nên không cần `WEBCAKE_APP_BASE` riêng sau khi đăng nhập qua trình duyệt.

## [1.0.9] - 2026-06-06

### Changed
- HTTP server nay chấp nhận thông tin xác thực Webcake (`jwt`, `api_base`, `org_id`, `host`, `app_base`) dưới dạng query URL (ví dụ `.../mcp?jwt=<token>`) bên cạnh các header `x-webcake-*` / `Authorization: Bearer` sẵn có, giúp các client như dialog custom connector của claude.ai (không đặt được header tuỳ chỉnh) xác thực mà không cần biến môi trường.

## [1.0.8] - 2026-06-06

### Added
- Lệnh con mới `webcake-landing-mcp login` xác thực qua trình duyệt tự động: mở server callback loopback, khởi chạy trang connect Webcake, và lưu JWT nhận được vào `~/.webcake-landing-mcp/auth.json`, loại bỏ việc copy-paste token thủ công.
- Lệnh con mới `webcake-landing-mcp serve [--port N]` (cũng nhận biến env `PORT`) khởi động server Streamable-HTTP tại `/mcp`, cho phép chạy server như một custom connector của Claude truy cập qua URL công khai, hỗ trợ đa người dùng.
- Endpoint `/health` (`GET /` hoặc `GET /health`) có sẵn trên HTTP server cho việc kiểm tra sức khoẻ của nền tảng hosting.

### Changed
- Việc phân giải thông tin xác thực trong `readConfig` nay theo ba mức ưu tiên: ghi đè bằng header HTTP theo request trước, rồi biến môi trường, rồi file `~/.webcake-landing-mcp/auth.json` do `login` ghi — nên một lần connect qua trình duyệt thay cho việc dán `WEBCAKE_JWT` vào môi trường.
- Cả năm tool lưu trữ (`list_organizations`, `create_page`, `list_pages`, `get_page`, `update_page`) nay đọc JWT Webcake của caller từ header `x-webcake-jwt` hoặc `Authorization: Bearer` ở chế độ remote/HTTP, nên server đã host là đa người dùng mà không cần nhúng token chung vào môi trường.
- Thông báo lỗi thiếu thông tin xác thực và gợi ý dry-run từ các tool lưu trữ nay nhắc tới header `x-webcake-jwt` như một lựa chọn thay cho biến env `WEBCAKE_JWT`.

## [1.0.7] - 2026-06-06

### Changed
- `get_generation_guide` và phần instructions của server nay ghi rõ hành vi overlay của header sticky/fixed: một section có `config.sticky` sẽ phủ lên trang và không đẩy nội dung bên dưới xuống, nên agent được hướng dẫn dời các phần tử trên cùng của section đầu tiên xuống một khoảng bằng chiều cao header (~60–72 px) ở cả hai breakpoint, và tránh lặp tên shop ở cả header lẫn hero.
- Phần instructions về intake trong `get_generation_guide` và instructions server được siết chặt để bắt buộc thu thập câu trả lời trước khi sinh trang kể cả với trang "nhanh" hay "thử"; agent phải nêu lại một dàn ý ngắn (các section + CTA + màu) và chờ người dùng xác nhận rõ ràng trước khi gọi `new_page_skeleton` hay `create_page`.
- Quy tắc cấm bịa dữ liệu được mở rộng thành một instruction riêng bao gồm điện thoại/hotline/Zalo, giá (và giá gốc), địa chỉ, tên shop/thương hiệu, link/URL, email, giờ mở cửa, và các con số social-proof; agent được hướng dẫn hỏi mọi giá trị còn thiếu và chỉ được dùng placeholder ghi nhãn rõ ràng khi người dùng từ chối cung cấp.
- Danh sách câu hỏi intake trong `get_generation_guide` thêm câu hỏi bắt buộc "Sản phẩm + giá" cho trang bán hàng và quảng cáo, và diễn đạt lại câu hỏi về các section để mời đề xuất một bố cục mặc định hợp lý cho người dùng xác nhận.

## [1.0.6] - 2026-06-06

### Internal

- `src/index.ts`, `src/library.ts` và `src/factory.ts` nguyên khối được thay bằng cấu trúc module phân lớp: `src/core/` (primitive độc lập miền — `element.ts`, `descriptor.ts`, `domain.ts`), `src/domains/landing/` (toàn bộ logic riêng của landing), `src/tools/` (12 tool MCP tách thành `reference.ts`, `generation.ts`, `persistence.ts`), `src/mcp/response.ts` (helper `text()`), và `src/persistence/` (`config.ts`, `types.ts`, `webcake-client.ts`).
- Catalog element được tách từ một `library.ts` duy nhất thành năm file descriptor theo nhóm (`layout.ts`, `content.ts`, `form.ts`, `commerce.ts`, `marketing.ts`) dưới `src/domains/landing/elements/`, với `index.ts` suy ra `LIBRARY`, `CONTAINER_TYPES`, `FIELD_TYPES`, `ELEMENT_TYPES`, và `createElement` từ chúng.
- `src/server.ts` tách phần dựng `McpServer` khỏi entry point, để lại `src/index.ts` như một bộ điều phối lệnh con mỏng.
- `page-schema.json` chuyển từ `src/` sang `src/domains/landing/` cạnh `validate.ts`.
- `src/webcake.ts` đổi tên thành `src/persistence/webcake-client.ts`, với config HTTP và type API của Webcake tách ra `config.ts` và `types.ts`.
- Không có tên tool, tham số, hình dạng output, hay hành vi runtime nào thay đổi.

## [1.0.5] - 2026-06-06

### Internal

- `CONTAINER_TYPES` nay được suy ra từ cờ `container` trên mỗi mục `LIBRARY` trong `library.ts` thay vì một danh sách hardcode riêng trong `factory.ts`, loại bỏ rủi ro lệch âm thầm khi thêm loại element mới; `factory.ts` re-export cả `CONTAINER_TYPES` và `FIELD_TYPES` để tương thích ngược.
- `FIELD_TYPES` chuyển sang `library.ts`, đặt cạnh `LIBRARY` như nguồn sự thật duy nhất cho các cờ cấu trúc element.
- Cổng smoke nay khẳng định enum `elementType` trong `page-schema.json` khớp chính xác với các key của `LIBRARY`, nên thêm một loại vào file này mà quên file kia sẽ làm `npm run smoke` fail ngay thay vì lệch âm thầm.

## [1.0.4] - 2026-06-06

### Added
- `get_generation_guide` nay trả về ba từ điển action theo trigger riêng bên cạnh `click_actions` và `hover_actions` sẵn có: `success_actions` (12 action khả dụng trên sự kiện `success` của form sau khi gửi thành công, gồm `phone_call`, `download_file`, `change_tab`), `error_actions` (3 action khả dụng trên sự kiện `error` của form khi validate thất bại), và `delay_actions` (`show_element` và `hide_element`, kích hoạt khi một element cuộn vào tầm nhìn).

### Changed
- Các mục action click và hover trong `get_generation_guide` nay kèm trường `Extra:` liệt kê các key event-object riêng của renderer cho từng action (ví dụ `open_link→targetURL/delayTime`, `scroll_to→scrollMore`, `change_tab→moveTo/tabIndex`, `show_hide_element→onlyMode/animation/animationOut`, `open_app→appTarget`+các trường provider, `set_field_value→set_value`, `custom_js→custom_js`).
- Quy tắc mục events của `GENERATION_GUIDE` được mở rộng: nay nêu cả năm loại trigger (`click`, `hover`, `success`, `error`, `delay`) cùng phạm vi áp dụng và tham chiếu chéo tới các map action theo trigger mà `get_generation_guide` trả về.

### Fixed
- `validate_page` nay cảnh báo khi cùng một `field_name` xuất hiện ở nhiều input trong cùng một form, ngăn va chạm dữ liệu âm thầm khi submit.
- `validate_page` nay cảnh báo khi một mục `specials.options[].events_option` loại `showhide` hoặc `collapse` mang `promoId` không khớp với id element nào.
- `validate_page` nay cảnh báo khi `specials.connectedSurvey` hoặc `specials.connectedForm` tham chiếu một id element không tồn tại trong trang.
- `validate_page` nay cảnh báo khi một sự kiện `set_field_value` dùng target tiền tố `w-` không khớp với id element nào.
- `validate_page` nay cảnh báo target action `collapse` lửng lơ; `collapse` trước đó bị thiếu trong phần kiểm tra id element.

## [1.0.3] - 2026-06-06

### Added
- Hai trigger sự kiện mới: `error` (kích hoạt khi validate form thất bại) và `delay` (trigger hẹn giờ), mở rộng bộ từ vựng mà `get_generation_guide` trả về và hợp lệ trong mảng events của element.
- Bốn click action mới: `open_sms`, `send_email`, `download_file`, và `close_webview`, nay có trong bộ từ vựng action mà `get_generation_guide` trả về.
- Thuộc tính `svariations` được chấp nhận ở cấp cao nhất của schema trang như một passthrough mở; agent nên giữ nguyên văn nó qua `get_page` → sửa → `update_page` trên trang giỏ hàng hoặc thương mại.

### Changed
- Thư viện element (`get_element`, `list_elements`) được mở rộng toàn diện cho 29 element trước đây có gợi ý specials thưa hoặc rỗng: `form`, `input`, `select`, `checkbox-group`, `radio`, `group-select`, `group-select-item`, `survey`, `video`, `gallery`, `countdown`, `timegroup`, `auto-number`, `random-number`, `notify`, `spin-wheel`, `list-product`, `cart-quantity`, `table`, `verify-code`, `address`, `country-select`, `input-datetime`, `input-file`, `text-block`, `button`, `image-block`, `html-box`, và `editor-blog`.
- `alertMessage` được sửa từ một element trang thành một hàm tiện ích nội bộ; `get_element` nay cảnh báo rằng node loại này không được đặt lên trang hay popup.
- `product-select` được sửa thành một stub cũ không có renderer hoạt động; `get_element` nay cảnh báo không đặt nó và khuyến nghị dùng `list-product` hoặc `form` thay thế.
- Click action `back_home` bị gỡ; mô tả các action `back_to`, `play_audio`, `stop_audio`, `share`, `copy`, và `open_app` được sửa cho khớp hành vi renderer thực tế.
- Hover action `change_image` bị gỡ vì không được hiện thực trong renderer hiện tại.
- Gợi ý `text-block` và `button` được mở rộng với đầy đủ bộ biến template (`{{today}}`, `{{cart_total_price}}`, `{{formId__fieldName}}`,…), chế độ công thức, chèn URL-param và các specials định dạng ngày.
- Gợi ý `form` được mở rộng với định tuyến submit (popup thành công, redirect URL, các chế độ app-redirect), tracking pixel (Facebook, TikTok, Google Ads), liên kết đa form, và bộ từ vựng action success/error của `events[]`.
- Gợi ý element `group` được mở rộng với các specials bộ chọn biến thể sản phẩm giỏ hàng (`sprod`, `ctype`, `sprod_attr`, `sprod_val`, `squantity`, `svariant`).
- Gợi ý `grid` và `carousel` được mở rộng với binding dataset (`datasetId`), phân trang và cấu hình autoplay.
- Gợi ý Section được mở rộng với các specials hiển thị theo điều kiện khi tải trang (`pageLoadEvent`, `pageLoadEventDelay`, `afterPageLoadEvent`, và các trường liên quan).
- `GENERATION_GUIDE` nay ghi lại các key config xuyên suốt theo breakpoint (định vị sticky, animation, hide, lock) và tham chiếu tham khảo specials đầy đủ tại `docs/element-specials-reference.md`.

### Fixed
- `validate_page` không còn báo cảnh giả dangling-reference cho sự kiện `play_audio` và `stop_audio`; `target` của chúng là URL file âm thanh, không phải id element, và nay được loại khỏi kiểm tra tồn-tại-id.
- `gallery` nay được phân loại đúng là element lá; `new_element` không còn sinh mảng `children` rỗng trên node gallery (nội dung gallery hoàn toàn đến từ `specials.media`).
- `new_element` cho `cart-quantity` nay gán sẵn `specials.field_name` dù loại này không nằm trong `FIELD_TYPES`; renderer yêu cầu trường này.
- `new_element` cho `countdown` nay gán sẵn đầy đủ object specials gồm `repeat`, `customize`, `customMessage`, `dailyStart`, và `dailyEnd`.
- `new_element` cho `html-code` và `html-box` nay gán sẵn `specials.html` thành chuỗi rỗng.
- Phản hồi lỗi của `create_page` và `update_page` nay kèm trường `message` hoặc `reason` của backend khi server trả về, thay vì chỉ một mã trạng thái HTTP trơ.

## [1.0.2] - 2026-06-05

### Added
- Lệnh con `install` / `uninstall` đi kèm: chạy `npx -y webcake-landing-mcp install` tương tác (hoặc không tương tác qua các cờ `--ide`, `--jwt`, `--api-base` và liên quan) ghi mục server MCP `webcake-landing` vào file cấu hình của Claude Desktop, Claude Code, Cursor, Windsurf, Augment (VS Code), và Codex mà không cần clone local.
- Lệnh con `uninstall` gỡ mục `webcake-landing` khỏi mọi file cấu hình IDE được hỗ trợ trong một bước.
- Lệnh install tự nhận biết được chạy qua `npx` hay từ clone local và ghi dạng khởi chạy phù hợp (`npx -y webcake-landing-mcp` so với `node <path>/dist/index.js`); ghi đè bằng `--npx` hoặc `--local`.

## [1.0.1] - 2026-06-05

### Added
- Server nay gửi instructions workflow khi `initialize` MCP, cho các AI client luôn-bật các quy tắc về intake, validate-trước-khi-lưu, xác nhận dry-run, sửa đúng chỗ, và phạm vi tổ chức.
- `new_element` nay điền sẵn `specials.src` (image-block), `specials.img` (video), và `specials.media` (gallery) bằng URL placeholder `placehold.co` có kích thước, để trang sinh ra hiển thị nội dung ngay thay vì ô ảnh trống.
- `validate_page` nay phát cảnh báo vượt khung khi `left + width` hoặc `top + height` của một element tràn ra ngoài canvas, và gợi ý giá trị căn giữa đã sửa ngay tại chỗ.

### Changed
- Gợi ý của generation guide và thư viện element nay kèm phép tính căn giữa tường minh (`left = round((canvas - width) / 2)`) và một quy tắc CONTRAST để giảm lỗi bố cục lệch tâm và chữ vô hình trong trang sinh ra.
- Gợi ý element `image-block`, `video`, và `gallery` được cập nhật để yêu cầu URL placeholder khi chưa có ảnh thật và cảnh báo không để trống `specials.src` hay `specials.media`.
- Gợi ý dùng `countdown` được sửa để mô tả đúng bố cục flex bốn ô cố định: ẩn một ô qua `specials.showDay` hay `specials.showSecond` để lại khoảng trống thay vì dồn lại hàng, nên cả hai nên giữ `true` để lấp đều hàng.

## [1.0.0] - 2026-06-05

### Added

- Phát hành lần đầu server MCP `webcake-landing-mcp`.
- Tool tham chiếu: `get_generation_guide`, `list_elements`, `get_element`, và `get_page_schema` cung cấp catalog element, gợi ý `specials` theo từng element, và JSON Schema trang đầy đủ (Draft 2020-12).
- Tool generation: `new_element` và `new_page_skeleton` trả về node mặc định hợp lệ về cấu trúc, và `validate_page` thực hiện kiểm tra cấu trúc + ngữ nghĩa.
- Tool lưu trữ: `list_organizations`, `create_page`, `list_pages`, `get_page`, và `update_page` tạo hoặc sửa trang trên backend Webcake, mặc định `dry_run=true`.
