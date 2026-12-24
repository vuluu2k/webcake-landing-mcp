# Tool — tham chiếu đầy đủ & workflow

[English](./tools.md) · **Tiếng Việt** · quay lại [README](../README.vi.md)

Các tool chia thành năm nhóm: **tham chiếu** (học mô hình — không cần config),
**generation** (dựng node hợp lệ), **media** (ảnh stock), **ingest** (tái tạo trang có sẵn),
và **lưu trữ** (ghi về backend — cần biến môi trường, xem
[docs/configuration.vi.md](./configuration.vi.md)).

Các luồng đầy đủ đầu-cuối (dựng từ brief, sửa đúng chỗ, xem một loại element) nằm ở
[docs/usage-examples.vi.md](./usage-examples.vi.md).

---

## Workflow từng bước

### Bước 1: Đọc guide trước — `get_generation_guide`

Luôn gọi cái này **đầu tiên**. Nó trả về hình dạng output, hệ toạ độ (canvas desktop 960 hoặc 1200px — lựa chọn ở `settings.width_section`; chọn 1200 cho layout rộng/nhiều cột hoặc khi clone thiết kế rộng hơn 960; mobile 420 hoặc 360px), bộ từ vựng sự kiện, và workflow đầu-cuối.

```
get_generation_guide({})
→ "## Output shape… ## Canvas… ## Events… ## Workflow…"
```

### Bước 2: Duyệt danh mục element — `list_elements` / `get_element`

```
# Mọi loại element theo nhóm (tóm tắt + khi nào dùng + có phải container?)
list_elements({})
→ { categories: { layout: [...], content: [...], form: [...], ... } }

# Xem sâu một loại — hints, specials chính, skeleton mặc định, ví dụ đã điền
get_element({ type: "button" })
```

### Bước 3: Lấy khối dựng hợp lệ — `new_element` / `new_page_skeleton`

```
# Một node mặc định hợp lệ về cấu trúc cho một loại (id mới)
new_element({ type: "section" })

# Một source top-level rỗng nhưng đầy đủ
new_page_skeleton({})
→ { page: [], popup: [], settings: {…}, options: { currency, mobileOnly, versionID }, cartConfigs: {} }
```

### Bước 4: Xem / kiểm tra — `get_page_schema` / `validate_page`

```
# JSON Schema đầy đủ (Draft 2020-12) của một page source
get_page_schema({})

# Kiểm tra cấu trúc + ngữ nghĩa — sửa hết lỗi trước khi lưu
validate_page({ source })
→ { ok: false, errors: [...], warnings: [...] }
```

`validate_page` **errors là chặn**; warnings (chữ tràn đè phần tử bên dưới, vượt canvas, dải trống cuối section, event target lửng lơ, thiếu `field_name`) không chặn lưu nhưng là **lỗi hiển thị phải sửa** — mọi response có warnings đều kèm `warnings_notice` yêu cầu model sửa và validate lại đến khi danh sách rỗng (chỉ được giữ lại warning chứng minh được là false positive).


**Ảnh base64 nhúng không bao giờ nằm lại trong source đã lưu.** Mọi URI `data:image/…;base64,…` trong source (`specials.src`, nền `url(...)`, gallery `item.link`, poster video, `settings.favicon`/`extra_css`/`bhet`/`bbet`) được chính bước tự-host khi lưu xử lý như một URL ngoài: payload được decode (không cần fetch) rồi upload lên Webcake CDN và ghi đè lại trong cây, nên nó được tính vào `rehost` của response. Vì vậy `validate_page` chỉ **cảnh báo** chứ không chặn — chặn thì chính lần lưu đang sửa nó cũng không chạy được. Ý nghĩa thật của cảnh báo là *đừng tự sinh* base64: cả tấm ảnh đi qua kết nối MCP trong payload của model, vài MB ở đó có thể làm rớt kết nối. URI `data:` không phải base64 (`data:image/svg+xml;utf8,<svg…>`) rất nhỏ nên được giữ nguyên. Nếu upload thất bại (không có credentials/mạng) thì URI gốc ở lại, giống hệt một lần re-host URL ngoài bị lỗi.
### Bước 4b: Toạ độ layout chính xác — `layout`

```
# Toán căn giữa / hàng / lưới / xếp chồng cho CẢ HAI breakpoint — không tính tay left/top.
layout({ mode: "row", count: 3, itemWidth: 250, itemHeight: 200, gap: 24, top: 80 })
→ { desktop: [ {top,left,width,height}, … ], mobile: [ … ], summary, notes }
```

`layout` trả về `top/left/width/height` chính xác cho từng item trên desktop VÀ mobile, theo đúng thứ tự bạn truyền vào — thả thẳng mỗi box vào `responsive.<bp>.styles` của element. Mode: **center** (một box), **row** (hàng ngang → tự xếp chồng thành một cột trên mobile), **grid** (`cols`×hàng → xếp chồng trên mobile), **stack** (danh sách dọc). Tôn trọng trục page-margin (cột nội dung 80..880 desktop / 20..400 mobile) và cảnh báo input vượt canvas / quá rộng trong `notes`. Toán thuần, không cần env. `create_page` vẫn auto-fix off-canvas/overlap còn sót, nhưng `layout` cho hình học đúng ý ngay từ đầu.

### Bước 5: Lưu — `list_organizations` / `create_page` / `update_page`

```
# Liệt kê organization của tài khoản.
# 1 org → create_page tự chọn. 2+ org → hiện danh sách, hỏi người dùng, truyền organization_id.
# Truyền organization_id:"personal" chỉ khi người dùng muốn lưu không thuộc org nào.
list_organizations({})
→ [{ id: "org_1", name: "Acme", is_default: true }, ...]

# Tạo trang MỚI (chỉ-source). Mặc định dry_run=true.
create_page({ source, organization_id: "org_1" })       # org tường minh — xem trước
create_page({ source, dry_run: false })                  # bỏ trống org → tự giải quyết qua list_organizations

# Sửa một trang CÓ SẴN
list_pages({})                                           # tìm trang
get_page({ page_id })                                    # lấy source đã decode
update_page({ page_id, source, dry_run: false })         # ghi đè (mặc định dry_run=true)

# Dựng trang LỚN theo kiểu tăng dần (tránh payload create_page khổng lồ
# có thể làm rớt kết nối): skeleton nhỏ trước, rồi từng section một.
create_page({ source: smallSkeleton, dry_run: false })   # → page_id
add_section({ page_id, sections: heroSection })          # dry_run=true → kiểm tra + trả draft_id
add_section({ page_id, draft_id, dry_run: false })       # chạy lại với draft_id — khỏi gửi lại sections
add_section({ page_id, sections: [formSection, footerSection], dry_run: false })  # hoặc bỏ qua dry-run

# Lên SÓNG — publish_page gọi build host (prod mặc định https://build.webcake.io) để sinh
# app/app_css, rồi publish qua route publish_html của editor (route DUY NHẤT tạo bản ghi
# PagePublishedV2 mà mọi đường serve công khai đọc). custom_domain cho trang URL vĩnh viễn;
# BỎ TRỐNG custom_domain để tái dùng domain đang gắn của trang (giống publish modal của editor);
# KHÔNG có domain thì chỉ còn /preview/<page_id> — link này hết hạn ~10 phút sau khi publish.
# Truyền custom_domain:"" để ép publish không domain. Không có build host: rơi về lưu chỉ-source.
# custom_domain phải là tên miền tài khoản ĐÃ THÊM, viết đúng như đã lưu: www.shop.vn và shop.vn
# là hai bản ghi khác nhau — lệch www thì tự đổi về dạng đã lưu (domain_note), tên miền tài khoản
# không có thì từ chối (reason: domain_not_in_account).
publish_page({ page_id, dry_run: false })  # tái dùng domain đang gắn của trang
publish_page({ page_id, custom_domain: "shop.example.com", custom_path: "sale", dry_run: false })
```

`create_page` gọi **`POST {WEBCAKE_API_BASE}/api/v1/ai/create_page_from_source`** trên backend.
Cả `create_page` và `update_page` đều **mặc định `dry_run=true`** (kiểm tra và trả về request nó *sẽ*
gửi, JWT được che); đặt `dry_run=false` để ghi thật. Kết quả trả về `page_id` + URL editor/preview.

### Sửa một trang mà người dùng cũng có thể đang sửa

`update_page` GHI ĐÈ toàn bộ source đã lưu, nên một cây đọc từ vài phút trước (hoặc qua `draft_id`
đã cache, có thể vài giờ) sẽ hoàn tác mọi thay đổi người dùng vừa làm trong editor Webcake. Backend
không có cột version, nên MCP tự kiểm tra tương tranh:

- `get_page` trả thêm **`source_version`** — vân tay của cây đang lưu — và ghi nhận nó làm mốc của trang.
- `update_page` đọc lại trang trước khi ghi. Nếu cây trên server không còn khớp mốc (hoặc bạn truyền
  `base_version` đã cũ), lệnh lưu bị **từ chối** với `reason:"page_changed_externally"` kèm danh sách
  id element mà thao tác ghi đè sẽ xoá mất. Khi hoàn toàn không có mốc, nó vẫn từ chối mọi lệnh lưu làm
  MẤT id element đang có trên trang (`reason:"unverified_overwrite"`).
- Cách xử lý: gọi lại `get_page` rồi áp lại chỉnh sửa, hoặc — tốt hơn — sửa bằng
  **`patch_page({ page_id, patches })`**, vì nó merge vào cây vừa đọc nên không bao giờ hoàn tác của ai.
  `add_section` cũng an toàn: backend append vào source hiện tại.
- `force: true` trên `update_page` / `patch_page` vẫn ghi đè, bỏ qua các thay đổi mới hơn. Chỉ dùng khi
  người dùng đã đồng ý bỏ các thay đổi đó.

Lần đọc lại này rẻ: **`GET /api/v1/ai/page_version`** chỉ trả `page_source.updated_at`, và server chỉ tải
lại cây khi token đó đổi. Nó KHÔNG bao giờ dùng để bỏ qua bước kiểm tra — cache một phép kiểm tra độ tươi
thì không còn là kiểm tra — chỉ để bỏ qua phần TẢI khi chính backend nói không có gì đổi. Backend chưa có
route đó vẫn chạy bình thường (mỗi lần đọc live là một lần tải đầy đủ, như cũ).

---

## Danh sách tool

### Tham chiếu (không cần config)
| Tool | Mô tả |
|------|-------------|
| `get_generation_guide` | **Đọc ĐẦU TIÊN.** Hình dạng output, hệ toạ độ, bộ sự kiện, workflow. |
| `list_elements` | Mọi loại element theo nhóm (tóm tắt + khi nào dùng + container?). |
| `get_element` | Một loại (hoặc nhiều loại cùng lúc): hints, `specials` chính, skeleton DẠNG THƯA (đúng hình dạng cần emit — server tự bù boilerplate đã lược), ví dụ đã điền. |
| `get_page_schema` | JSON Schema đầy đủ (Draft 2020-12) của một page source. |

### Generation
| Tool | Mô tả |
|------|-------------|
| `new_element` | Element đúng như editor Webcake thả vào cho một loại (id mới), ở DẠNG THƯA: màu, font, viền, kích thước và phần tử con mặc định (form có ô tên + số điện thoại + nút, carousel có sẵn slide). Copy rồi đổi giá trị — boilerplate lược đi được server tự bù, nhưng phần bù đó không có màu/viền. |
| `new_page_skeleton` | Một source top-level rỗng nhưng đầy đủ `{ page, popup, settings, options, cartConfigs }`. |
| `validate_page` | Kiểm tra cấu trúc + ngữ nghĩa (ids, event targets, containers, `field_name`). |

### Media (chạy sẵn không cần setup; key Pexels tuỳ chọn)
| Tool | Mô tả |
|------|-------------|
| `search_images` | Tìm ảnh stock THẬT (Pexels) cho trang — trả URL hotlink nhiều cỡ để gắn vào `specials.src` của element ảnh. **Chọn theo KÍCH THƯỚC, không chỉ chủ đề:** mỗi ảnh có map `sizes` (W×H px thực tế của từng biến thể) và response kèm `size_guide` — khớp bề rộng biến thể với bề rộng render của slot (hero → `src.large` ~940px / `src.large2x` ~1880px; card → `src.medium` ~350px; avatar → `src.tiny`), vì biến thể quá nhỏ kéo giãn ra slot lớn sẽ **vỡ ảnh**, còn `src.original` nhét vào card nhỏ sẽ làm **trang nặng**. Chạy **không cần setup** (proxy hosted chung cấp ảnh); đặt env `PEXELS_API_KEY` hoặc header `x-pexels-key` để dùng [key Pexels miễn phí](https://www.pexels.com/api/) / quota riêng. |
| `get_icon_svg` | Chuyển TÊN icon-font — Material Symbols `ms:<tên>`, Font Awesome `fa:<tên>` (chính là `block.icon` từ ingest), id Iconify, hoặc tên trần — thành `<svg>` inline thật qua [Iconify API](https://iconify.design), để clone tái tạo icon của reference (nhất là Google Stitch dùng **class** icon-font) đúng và tự chứa. Material Symbols lấy biến thể OUTLINED (fallback filled). Render mỗi svg bằng element icon gốc của Webcake — **rectangle**: đặt svg vào CẢ `responsive.desktop.config.svgMask` lẫn `responsive.mobile.config.svgMask`, set `styles.background` = màu icon, box VUÔNG (svg chỉ là mask nên trắng nếu thiếu background, méo nếu không vuông; `validate_page` cảnh báo từng lỗi). Không cần credentials. |
| `upload_images` | Chuyển URL ảnh ngoài (từ kết quả `ingest_html`/`ingest_url`), `data:` URI, hoặc **đường dẫn file cục bộ trên máy người dùng** (`/abs/path.jpg`, `~/Pictures/logo.png`, `file:///…`, `C:\…`) thành URL do Webcake host (`statics.pancake.vn`) để dùng trong `specials.src`. Truyền thẳng đường dẫn cục bộ vào `urls` — KHÔNG dùng dịch vụ bên thứ ba (catbox, imgur…) để chuyển file của người dùng. Sử dụng multipart upload (giới hạn backend 200 MB). Xử lý đến 20 entry/lần song song. **Lưu vào bộ sưu tập của người dùng:** khi có Webcake credentials VÀ đã resolve được org, ảnh được upload qua `POST <builderBase>/api/persona/upload` (đúng route mà media picker của editor dùng) — vừa lưu file vừa tạo bản ghi Asset, nên ảnh chọn lại được trong editor. Organization là **BẮT BUỘC** để upload vào bộ sưu tập, và phải ĐÚNG org sẽ tạo trang — hãy chốt org NGAY TỪ ĐẦU (lúc intake, trước mọi việc liên quan tới ảnh hoặc dựng trang). Thứ tự resolve: `organization_id` tường minh / `WEBCAKE_ORG_ID` / `x-webcake-org-id` được ưu tiên; tài khoản có ĐÚNG MỘT org → tự chọn; **có 2+ org mà không chọn → trả về `ok:false` với `reason:"organization_required"` kèm danh sách org, và phải gọi lại với `organization_id`** (giống hệt ràng buộc `create_page` đang áp dụng — không còn âm thầm lưu vào bộ sưu tập cá nhân nữa). Lưu được vào bộ sưu tập của org cần HAI thứ: header `x-org-id` VÀ `in_folder` = thư mục GỐC của bộ sưu tập org, do server resolve qua `GET <builderBase>/api/organization/folders/all?type=organization-image` (thư mục có `type === -1`) — chỉ gửi header thì asset bị kẹt ở thư mục cá nhân, không hiện ở thư viện nào cả. Chỉ khi THIẾU JWT mới fallback về endpoint công khai `POST <apiBase>/external/upload_file` — chỉ lưu bytes + trả URL CDN, không tạo Asset, `collection:false`, không cần credentials (đường zero-config cho `npx`, giữ nguyên như cũ). Tham số tùy chọn: `in_folder` (thư mục con cụ thể; ghi đè thư mục gốc org đã resolve; bị bỏ qua ở fallback công khai) và `organization_id` (org chứa bộ sưu tập cần lưu vào). Kết quả: mỗi entry `images[<url gốc>]` có thêm `collection: true|false` (+ `asset_id` khi đã lưu vào bộ sưu tập); cấp cao nhất có thêm `collection_uploads` (số lượng), `collection_org_id` và `collection_note`. **Upload thật theo mặc định (`dry_run` mặc định `false`)** — khác các tool persistence trang, tool này không đụng dữ liệu trang (nhiều nhất là thêm ảnh vào bộ sưu tập) nên mặc định là upload thật: chờ map `images`, rồi đặt từng `images[<url gốc>].url` vào mọi element đang dùng `<url gốc>` (slot upload thành công không bao giờ được dùng placeholder). Chỉ truyền `dry_run:true` khi muốn xem trước không-thao-tác (với file cục bộ, nó báo file có tồn tại không và kích thước). Đường dẫn cục bộ chỉ được phép khi server chạy ở chế độ stdio (máy cục bộ); trên HTTP transport từ xa sẽ bị từ chối theo từng entry. Ảnh trong reference là tài sản của người dùng — dùng tool này cho CẢ HAI intent (adapt VÀ clone) khi trang được dựng từ HTML/URL tham chiếu, khi người dùng cung cấp URL ảnh, hoặc khi người dùng cung cấp file ảnh trên máy; `search_images` chỉ lấp các slot không có ảnh nguồn. |
| `render_preview` | Chụp một URL CÔNG KHAI thành PNG và trả về dưới dạng **ảnh** để model THẤY được kết quả render và so sánh trực quan với reference — bước kiểm tra độ giống của vòng clone (dựng → xem → `patch_page` → kiểm lại). Truyền `page_id` để chụp `/preview/<id>` của trang đã tạo, hoặc `url` cho bất kỳ trang công khai nào (vd reference đang clone); `full_page` mặc định true. **Ưu tiên agent:** nếu bạn đã có khả năng tự chụp (shell + headless browser, hoặc tool screenshot), hãy tự chụp URL đó (tươi + không giới hạn) và chỉ dùng tool này khi không thể. Engine zero-config qua free tier của Microlink (giới hạn **~50/ngày mỗi IP** — lặp nhiều có thể dính HTTP 429, khi đó trả `ok:false` và nên BỎ QUA lần kiểm đó, đừng fail); host có thể đặt `RENDER_SCREENSHOT_BASE` trỏ tới proxy có key, hoặc `MICROLINK_API_KEY` / `x-microlink-key` để tăng quota. Link `/preview/<id>` không có domain chỉ render ~10 phút sau lần publish cuối — gọi sớm và re-publish nếu đã nguội. Không cần Webcake credentials. |

### Ingest (không cần config)
| Tool | Mô tả |
|------|-------------|
| `ingest_html` | Parse HTML thô thành AST layout tham chiếu (sections phân loại theo vai trò, heading, CTA, trường form, màu sắc/font hàng đầu, `palette` đặt tên theo token + `design_tokens`, background_images từ stylesheet, và `size_hint` cho từng section — chiều cao desktop (px) lấy từ CSS nguồn khi có khai báo tường minh (`basis:'css'`, giá trị gốc trong `css`, ví dụ `100vh`) hoặc ước lượng theo khối lượng nội dung (`basis:'estimate'`); dùng nó làm chiều cao desktop của section dựng lại). Với **trang dùng Tailwind-CDN (output Google Stitch)** toàn bộ design system nằm trong khối `tailwind.config` chứ không trong CSS: nó được trích thành `palette` (mọi color token theo tên, ví dụ `primary`→`#a43b38`), `colors` xếp hạng theo mức dùng, và `design_tokens` = `{ spacing, radius, font_size, font_family }` (lưới spacing + bo góc + thang chữ đã resolve, ví dụ `display-lg`→`48px`, `xl`→`80px`) — dựng lại kích thước/spacing/màu TỪ các token này. Tiện ích **gradient** Tailwind (`bg-gradient-to-* from-* to-*`) được tái dựng vào mảng `gradients` dạng `linear-gradient(...)` với màu đã resolve (nút CTA/hero của Stitch), và mỗi section mang `hover_effects` (`scale`/`image-zoom`/`lift`/`underline`/`*-color-change`) lấy từ class `hover:`/`group-hover:` — tái tạo bằng hover event của Webcake để bản clone không bị tĩnh. (Thẻ `<main>` được làm phẳng để section bên trong không bị gộp; font icon như Material Symbols bị loại khỏi `fonts`; nút `<a>` kiểu pill của Tailwind vẫn được nhận là CTA dù không có class btn/cta; icon-font (Material Symbols / Font Awesome) được trích thành `block.icon` `"ms:<tên>"`/`"fa:<tên>"` — tái tạo bằng cách nạp font qua `settings.bhet` rồi render mỗi icon thành text-block/html-box chứa span; thanh `<nav>` trên cùng (không có thẻ `<header>`) được nhận là `header`, lưới 2 cột là `features`, dải kêu gọi hành động không ảnh là `cta` — nên trang Stitch map sạch, gần như không còn section `unknown`.) `detail:'compact'` (mặc định) trả ~2-5 KB; `detail:'full'` trả AST giàu hơn gồm blocks lặp lại theo section (card/tile/bước với title/body/image/cta), danh sách li, gradient, images dạng `{ src, alt }`, và `widgets` = `{ hint, html, css? }` — HTML nguồn (đã làm sạch) + các rule CSS khớp của khối hiển thị phức hợp (mockup điện thoại/thiết bị, luồng chat, dashboard, khung trình duyệt), để dựng lại NGUYÊN VĂN bằng MỘT `html-box` (inline css vào html) — dùng khi clone trung thực. URL ảnh trong kết quả (`images`, `background_images`, `og_image`) là tài sản của người dùng — re-host qua `upload_images` và dùng lại cho CẢ HAI intent (adapt chỉ viết lại chữ, không thay ảnh). **Trang xuất từ builder dạng canvas tuyệt đối** (họ LadiPage / HTML do Webcake publish — các div định vị tuyệt đối, layout nằm trong CSS theo từng `#id`) được TỰ PHÁT HIỆN và chuyển đổi **TẤT ĐỊNH** thành một `source` Webcake sẵn-sàng-lưu (gắn vào kết quả dạng `source` + `clone_notes` + `clone_notice`): bản **clone 1:1** trung thực trên canvas 420/960 trùng khớp (đúng box/style/ảnh/hành vi). **Lưu thẳng bằng `create_page`** (dry_run:true trước để validate + xem trước, rồi dry_run:false) thay vì dựng lại bằng tay; ảnh ngoài trong `source` **tự host khi lưu** (không cần gọi `upload_images` trước), và `clone_notes` liệt kê vài chỗ xấp xỉ có mất mát (element fixed/nổi được đưa về in-flow, shape không có svg → hình chữ nhật, toast `notify` bằng-chứng-xã-hội bị bỏ, carousel → gallery) để `patch_page` sau. Hình học chi tiết từng element được tóm tắt thành `canvas_summary` = `{ builder, width, mobile_only, element_count, sections: [{ id, height, elements }], popups }`. Trang lớn có thể trả `canvas_summary.truncated:true` (style bị rút cho vừa cap) — gọi lại với `sections:[id]` (id lấy từ `canvas_summary.sections[].id`; `'SECTION_POPUP'` chọn popup) để nhận `source` của section đó ĐẦY ĐỦ không cắt (truyền `source.page[0]` của nó cho `add_section`). Tiếng Việt bị mojibake (UTF-8 đọc nhầm Latin-1) được tự sửa kèm cảnh báo. Truyền `base_url` (URL gốc của trang) khi HTML được copy từ một trang đang chạy — URL tương đối được resolve và stylesheet ngoài được tải để lấy font/typography. **Font + thang chữ:** `font_groups` = các font TỰ HOST của trang (lấy từ rule `@font-face` trong `<style>` inline VÀ — với `ingest_url` — các stylesheet ngoài đã fetch, gồm cả `@import`), đã đúng dạng `settings.fontGroups`: chép nguyên vào `settings.fontGroups` và đặt `styles.fontFamily` của element bằng tên group; khi lưu, file font được tải về + upload lên media collection của org và group được đăng ký vào Font Group của org (Font Manage trong editor) — kết quả lưu có `fonts` báo `registered`/`merged`/`existing`/`failed` (+ `hotlinked` when a file could not be re-hosted). Font tự host chia subset theo `unicode-range` (next/font, Fontsource, cặp subset latin+vietnamese) trả về ở `font_css` (`[{ family, css }]`, URL tuyệt đối): gộp css của các family đang dùng vào MỘT `<style data-wc-fonts>` trong `settings.bhet` — file của chúng cũng được re-host khi lưu. Face `fonts.gstatic.com` và icon font bị bỏ qua (font Google nạp theo tên). `typography` (h1…h6, p, body, a, button) và `text_styles` của từng section (`heading`/`body`/`cta`) là kiểu chữ ĐÃ TÍNH — cascade CSS gồm `@layer`/`@supports`, `@media` desktop/mobile, `var()`, `clamp()`/`calc()` (tính ở viewport 1280/420), style inline, class Tailwind `text-*`/`font-*` và kế thừa: `font_size` (px desktop), `mobile_font_size` (khi khác), `font_weight`, `font_family`, `line_height`, `letter_spacing` — chép chính xác. Mỗi lần lưu còn tự thêm link Google Fonts cho weight 500/600/800/200 mà build không tải (build chỉ tải 100/300/400/700/900). Với `intent:'clone'` trên trang không phải export canvas tuyệt đối, trang được đo trong trình duyệt thật như `clone_page` (khi host có Playwright) và trả về `draft_id` dựng sẵn (`mode:'browser_clone'`); không có trình duyệt thì trả AST kèm cảnh báo. Mỗi `form_fields[]` có `webcake: {type, specials}` — field gốc (select/radio/checkbox-group/textarea/input-datetime/input-file/input) với `field_name` chuẩn và options `{id,name}`. |
| `ingest_url` | Fetch URL công khai rồi chạy cùng bộ trích xuất như `ingest_html` (gồm cả tự phát hiện canvas tuyệt đối → `source` tất định sẵn-sàng-lưu + `clone_notes`, kèm `canvas_summary`). Hỗ trợ cùng tham số `detail`. Trả cảnh báo khi trang là client-rendered để caller có thể dùng screenshot thay thế (Claude phân tích screenshot natively). Với `intent:'clone'` trên trang không phải export canvas tuyệt đối, trang được đo trong trình duyệt thật như `clone_page` (khi host có Playwright) và trả về `draft_id` dựng sẵn (`mode:'browser_clone'`); không có trình duyệt thì trả AST kèm cảnh báo. Mỗi `form_fields[]` có `webcake: {type, specials}` — field gốc (select/radio/checkbox-group/textarea/input-datetime/input-file/input) với `field_name` chuẩn và options `{id,name}`. |
| `review_clone` | Chấm độ giống của bản clone so với trang gốc: mở cả hai bằng Chrome headless ở 1200 px (cột canvas 960 của clone so với trang gốc ×0.8) và 420 px, định vị mọi chữ hiển thị (box glyph, số dòng thực tế, cỡ chữ + font đã tính) và ghép theo nội dung. Mỗi breakpoint: `score` 0–100 (độ phủ chữ 30 %, vị trí 30 %, xuống dòng 15 %, cỡ chữ 10 %, font 5 %, chiều cao trang 10 %), `texts` tìm thấy/tổng, `position_ok` / `wrap_ok` / `size_ok` / `family_ok` %, `median_offset_px`, `height_ratio`, và `issues` — các chỗ lệch nặng nhất bằng lời (thiếu chữ, sai font, xuống dòng khác, chữ bị dời kèm độ lệch, sai cỡ chữ, chiều cao trang) để sửa bằng `patch_page`. `page_id` review `/preview/<id>` của nó (sống ~10 phút sau khi publish), `clone_url` mọi URL công khai. Cần Playwright trên host. Không cần credentials, không ghi. |

### Lưu trữ (cần `WEBCAKE_API_BASE` + `WEBCAKE_JWT`)
> **Chốt tổ chức trước.** Mọi tool trang (`list_pages`, `find_pages`, `get_page`, `update_page`, `add_section`, `patch_page` ở chế độ `page_id`, `publish_page`) nhận `organization_id` (id tổ chức, hoặc `'personal'` = không gửi `x-org-id`). Thứ tự resolve: tham số tường minh → tổ chức đã nhớ cho `page_id` đó (từ `get_page`) → `WEBCAKE_ORG_ID` / `x-webcake-org-id` → tài khoản chỉ có 1 tổ chức thì tự chọn → có 2+ tổ chức mà chưa chọn thì trả `ok:false, reason:"organization_required"` kèm danh sách (id, name, is_default); gọi `list_organizations`, hỏi người dùng rồi gọi lại với `organization_id`. "Page not found" trên tài khoản nhiều tổ chức sẽ kèm `organization_hint` — kiểm tra lại `organization_id`. Tool ghi vẫn mặc định `dry_run=true`.

| Tool | Mô tả |
|------|-------------|
| `list_organizations` | Liệt kê organization của tài khoản (id, name, is_default). Mặc định = org `is_default`. |
| `create_page` | Lưu một source đã sinh thành trang mới, rồi **tự động publish** (build host + `publish_html`) để preview render ngay — `publish:false` để bỏ qua; publish lỗi không làm hỏng create (`result.publish` chỉ cách thử lại); link preview không domain vẫn hết hạn ~10 phút sau mỗi lần publish. Kiểm tra, cache source thành `draft_id`, rồi tạo. `organization_id` nhận id org hoặc chuỗi `"personal"` (tường minh không org). Khi bỏ trống và không có env mặc định, tự gọi `list_organizations`: 1 org → tự chọn (`organization_auto_selected:true`); 2+ org → trả danh sách org, yêu cầu re-call với `organization_id` (không đoán); 0 org hoặc lookup lỗi → personal. Lỗi kiểm tra / timeout / lỗi mạng vẫn giữ draft — thử lại bằng `create_page({ draft_id, dry_run:false })` hoặc sửa bằng `patch_page({ draft_id, patches })`. **Tự host ảnh ngoài:** trước khi lưu, mọi URL ảnh ngoài trong source (`specials.src`, nền `url(...)`, gallery `item.link`, poster video) được tải về và re-host lên Webcake CDN rồi viết lại trong cây (kết quả `rehost` = `{candidates,rehosted,failed,skipped,collection,collection_org_id}`; có cache, khử trùng lặp, URL lỗi giữ nguyên URL gốc và không chặn lưu). Giống `upload_images`, các upload này đi đường bộ sưu tập — nhưng cần CẢ JWT VÀ một org đã resolve: chỉ khi có đủ hai thứ mới được `rehost.collection:true` (ảnh chọn lại được trong editor, `collection_org_id` cho biết org nào), với org truyền tường minh hoặc tự chọn khi tài khoản chỉ có một org. Không resolve được org thì ảnh đi endpoint CDN công khai (`collection:false`) — rehost KHÔNG BAO GIỜ chặn việc lưu trang vì ảnh. Dù đường nào, clone cũng không cần gọi `upload_images` trước cho ảnh tham chiếu/web. **Mặc định `dry_run=true`.** |
| `list_pages` | Liệt kê các trang của tài khoản (id, name, organization_id, updated_at) để chọn cái cần sửa. |
| `find_pages` | Tìm trang theo tên, domain, và/hoặc page id (kết hợp AND) để định vị trang cần sửa; trả id, name, org, domain custom/mặc định, updated_at. |
| `get_page` | Lấy cây source đã decode của một trang, ĐÃ NÉN về dạng thưa (lược boilerplate mặc định — ít token hơn hẳn; `compact:false` để lấy cây thô). Sửa xong gửi lại nguyên dạng. Trả thêm `source_version` — mốc để `update_page` đối chiếu. |
| `update_page` | Ghi đè source của một trang bằng cây đã sửa. Kiểm tra, cache thành `draft_id`, rồi lưu. **Từ chối lưu khi trang đã đổi ngoài phiên làm việc** (editor / agent khác) thay vì hoàn tác — truyền `base_version` lấy từ `get_page`, hoặc `force:true` để cố ghi đè. Timeout / lỗi vẫn giữ draft — thử lại bằng `update_page({ draft_id, dry_run:false })` hoặc `patch_page({ draft_id, dry_run:false })` (không patches). **Mặc định `dry_run=true`.** |
| `add_section` | Nối thêm section vào trang có sẵn mà không gửi lại cả source (đường dựng tăng dần). Luôn cache batch thành `draft_id`; chạy lại với `{ page_id, draft_id, dry_run:false }` — khỏi gửi lại sections. Lỗi kiểm tra / timeout cũng giữ draft — sửa bằng `patch_page({ draft_id, patches })`. **Mặc định `dry_run=true`.** |
| `patch_page` | Sửa trang theo id element mà không gửi lại cả source. Nhắm trang live (`page_id`) HOẶC draft đã cache (`draft_id`). Loại draft: `create_page` (tạo trang khi hợp lệ), `add_section` (nối khi hợp lệ), `update_page`/live-patch (thử lại updatePageSource). **Patches rỗng/bỏ trống + `draft_id` = commit nguyên trạng (đường thử-lại-timeout vạn năng).** **Mặc định `dry_run=true`.** |
| `publish_page` | Publish một trang LÊN SÓNG: gọi build host của Webcake (`POST <buildBase>/render/build`; prod mặc định `https://build.webcake.io`, tuỳ chỉnh qua `WEBCAKE_BUILD_BASE` env) để sinh `app`/`app_css`, rồi publish qua route `publish_html` của editor — route duy nhất ghi bản ghi PagePublishedV2 mà mọi đường serve công khai đọc. Có `custom_domain` thì trang live vĩnh viễn tại domain đó; **bỏ trống `custom_domain` để tái dùng domain đang gắn của trang** (giống publish modal của editor — republish giữ nguyên URL; fallback tra `find_pages` theo id), **không có domain nào thì chỉ còn `/preview/<page_id>` — hết hạn ~10 phút sau khi publish** (truyền `custom_domain:""` để ép trường hợp này). Không có build host thì rơi về lưu chỉ-source kiểu cũ (không có gì lên sóng). Kết quả trả `live` + `rendered`. **Mặc định `dry_run=true`** (không gọi build host khi dry_run). |

---

## Ghi chú về mô hình

- **Canvas toạ độ tuyệt đối:** mỗi phần tử con mang `top/left/width/height` dạng số theo từng breakpoint;
  section xếp dọc và tự giữ `height`. Nội dung nằm trong `specials` (`text`, `src`, …), không bao giờ trong `styles`.
- **Source top-level:** `{ page: [sections], popup: [popups], settings: {…}, options: { currency, mobileOnly, versionID }, cartConfigs: {} }`.
  Popup là một mảng top-level **riêng**, không lồng trong `page`.
- Animation theo breakpoint nằm trong `config.animation = { name, delay, duration, repeat }`.
- Màu dạng `rgba()` trên **cả hai** breakpoint; `top/left/width/height/fontSize` là số (px); input form cần một `specials.field_name` duy nhất.
  Trang publish render được mọi dạng màu CSS, nhưng trait màu của editor chỉ parse `rgba()` và hiển thị **đen** với mọi dạng khác — màu chỉ đặt ở một
  breakpoint cũng ra đen ở breakpoint kia. Server tự chuyển hex/`rgb()`/`hsl()`/tên màu về `rgba()` và nhân bản `color`/`backgroundTxt`/`borderColor`
  sang breakpoint còn thiếu; giá trị không chuyển được (`var(--x)`, `color-mix(…)`) sẽ trả về dưới dạng warning.

## Prompt

Client nào liệt kê MCP prompt (dạng slash command) sẽ có hai lối vào; mỗi prompt gửi yêu cầu kèm đúng
lộ trình trong instructions của server (`ROUTES` trong `src/domains/landing/instructions.ts`):

| Prompt | Tham số | Lộ trình |
|--------|---------|----------|
| `create_landing_page` | `brief` (tuỳ chọn) | hỏi thông tin → `get_generation_guide` → `get_element` → `validate_page` → `create_page` |
| `clone_landing_page` | `url` | `clone_page` → `create_page({ draft_id })` → `review_clone` → `patch_page` |

`get_generation_guide` còn trả về `worked_example`: một trang nhỏ hoàn chỉnh (hero → form đặt hàng →
popup cảm ơn) ở dạng sparse, ghép từ chính các example từng element mà `get_element` trả ra.

Tham khảo: [docs/page-element-schema.md](./page-element-schema.md),
[docs/element-specials-reference.md](./element-specials-reference.md) (tham chiếu đầy đủ mọi specials/event),
và [src/domains/landing/page-schema.json](../src/domains/landing/page-schema.json) (JSON Schema, Draft 2020-12). Schema phản ánh đúng
hình dạng `page_source` thật của editor.
