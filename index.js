import { yaml } from '/lib.js';
import { mountUpdates, version } from './updates.js?v=2.9.4';
import { isOpenRouter, defaults, normalize, requestSettings, modelFamily, prepare, inspectHints, readUsage, phase, compare, fragmentEstimate, liveStats, routeOf, withPresetMinimum, compositionEnabled, tagCandidates, countPreset, countOutput } from './core.js?v=2.9.4';
import { effortFor, effectiveSettings, forwardingResult } from './core.js?v=2.9.4';
import { startRoute, routeSummary } from './model-route.js?v=2.9.0';
import { backendMode } from './native.js?v=2.9.2-tt.1';
import { channelName, mountTimings, observeDisplay, presetCheck, fullReport, routes, routeText, protectionNames } from './insights.js?v=2.9.2';
import { displayName, mountFloating } from './floating.js?v=2.8.6';

import { snapshot, historyPanel } from './history.js?v=2.9.4';
import { trackReplies } from './reply-scope.js?v=2.9.3';
import { tauriObserveOnly } from './tauri.js?v=2.9.3';
import { renderBattle } from './battle.js?v=2.9.2';
import { stallGuard, trackOutput } from './resume.js?v=2.8.2';

import { createMemory, profileFor, connectionFor, savedTags } from './profiles.js?v=2.8.2';
import { copyDiagnosis } from './reports.js?v=2.9.4';

import { trackActivity } from './activity.js?v=2.8.2';
import { mountJournal } from './journal-view.js?v=2.9.4';
import { mountVertexInstaller } from './vertex-installer.js?v=2.8.6';
import { mountTermux } from './termux.js?v=2.8.6';

const context = () => SillyTavern.getContext();
const tauri = !!window.__TAURITAVERN__;
const backend = () => backendMode(context().chatCompletionSettings, document, tauri);
const ctx = context();
const key = 'puppyThinkLess';
const stable = ctx.extensionSettings[key];
// Carry the beta journal ID across once. Subsequent edits belong to the release.
const upgrade = !stable?.reportId && ctx.extensionSettings.puppyThinkLessBeta24;
const saved = upgrade || stable || {
    ...(ctx.extensionSettings.puppyThinkLessBeta22 ?? ctx.extensionSettings.puppyThinkLessBeta21 ?? ctx.extensionSettings.puppyThinkLessBeta2), resume:false,
};
const base = ctx.extensionSettings[key] = normalize(saved);
// Before 2.1, LOW alone never appended a prompt, even with counting enabled.
if (saved.mode === 'low' && saved.protection == null) base.protection = 'check';
const tagLibrary = savedTags(base);
const memory = createMemory(base);
const s = memory.view;
memory.select(profileFor(ctx));
const puppy = new URL('./puppy.png', import.meta.url).href;
const icon = (paths, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths}</svg>`;
const modes = [
    ['params','Ép bằng tham số','Chỉ chỉnh mức suy luận. Vẫn giữ thống kê độ dài và thẻ, không chèn thêm prompt.'],
    ['low','Ép nhẹ','Yêu cầu mức suy luận thấp của model, không đặt mục tiêu mềm.'],
    ['soft','Ép mạnh','Hạ tham số suy luận rồi dùng thêm prompt đặt mục tiêu mềm.'],
    ['direct','Sáng tác trực tiếp','Hạ tham số suy luận và nhắc bắt đầu ngay từ mục hiển thị đầu tiên của preset.'],
    ['prompt','Ép bằng prompt','Chỉ chèn thêm prompt, phù hợp với proxy không hỗ trợ hạ tham số.'],
    ['preset','Chỉ bảo vệ preset','Giữ nguyên cài đặt suy luận của SillyTavern, chỉ bật bảo vệ độ dài bên dưới.'],
    ['off','Tắt','Giữ nguyên cài đặt của SillyTavern, dừng thống kê của tiện ích.'],
];
const protections = [
    ['check','Chỉ thống kê','Chỉ đối chiếu độ dài và thẻ, không chèn thêm yêu cầu độ dài.'],
    ['normal','Tiêu chuẩn','Nhắc giữ mục hiển thị và độ dài, tự nhận diện yêu cầu độ dài của preset.'],
    ['strong','Tăng cường','Nhấn mạnh viết đủ từng đoạn, bổ sung chi tiết và đóng thẻ đầy đủ.'],
    ['full','Toàn diện','Ưu tiên đạt mục tiêu độ dài, viết đủ từng đoạn, chính văn tính độ dài riêng.'],
];
const transports = [
    ['standard','Chế độ chuẩn','Đặt mức qua reasoning_effort, phù hợp với đa số proxy OpenAI-compatible.'],
    ['google','Chế độ Google','Truyền tham số Google qua extra_body, cần proxy hỗ trợ.'],
];
const chevron = icon('<path d="m9 6 6 6-6 6"/>',16);
const host = document.createElement('div');
host.id = 'puppy-thinkless';
const heliumLevels = [
    ['minimal','MINIMAL','Mức thấp nhất của Helium, ưu tiên giảm tối đa Native Thinking (vẫn có thể phát sinh ít token).'],
    ['low','LOW','Chừa thêm không gian suy luận. Cũng có thể dùng khi proxy không hỗ trợ MINIMAL.'],
];
const panel = host.attachShadow({ mode: 'open' });
const $p = selector => panel.querySelector(selector);
panel.innerHTML = `
<link rel="stylesheet" href="${new URL('./style.css?v=2.9.0', import.meta.url).href}">
<div class="live-pill" hidden aria-hidden="true">
 <div data-metrics>
  <b data-live-label></b><span data-live-time></span>
  <span data-live-key></span><span data-live-detail></span>
 </div>
 <div data-quote><b></b><span></span></div>
</div>
<button class="ball puppy-art" type="button" aria-label="${displayName}, bấm mở bảng, kéo để di chuyển" title="${displayName} · Mở / Kéo" aria-controls="puppy-panel" aria-expanded="false">
 <img alt="" src="${puppy}" draggable="false"><i></i>
</button>
<section id="puppy-panel" role="dialog" aria-label="${displayName}" hidden>
 <header>
  <div class="brand">Puppy <em>ThinkLess</em></div>
  <div class="subtitle" title="Neon / Carbon / Hydrogen / Helium">
   <span class="bbq">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#713834" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
     <g transform="rotate(42 12 12)">
      <path d="M12 -1v26" stroke-width="2"/>
      <rect x="7" y="1" width="10" height="6.5" rx="2.5" fill="#fa967e"/>
      <rect x="7.5" y="7.5" width="9" height="4" rx="1.8" fill="#94c8a2"/>
      <rect x="6.5" y="11.5" width="11" height="7" rx="2.5" fill="#ffbf61"/>
      <path d="M10 1v2m3-2v2m-3 8.5V14m3-2.5V14"/>
     </g>
     <path d="M3 5h5M5.5 2.5v5M18 19h3m-1.5-1.5v3" stroke="#cc6383"/>
    </svg>Cún Nướng Token
   </span>
   <span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>${version}
  </div>
  <button class="mascot" type="button" aria-label="Xoa đầu cún con"><img alt="" src="${puppy}" draggable="false"></button><span class="pt-pat" role="status" hidden></span>
  <div class="actions">
   <button class="icon" data-pin aria-label="Ghim bảng" title="Ghim bảng" aria-pressed="false">${icon('<path d="m15 3 6 6-2.5 1.5-4 4-.5 4-8.5-8.5 4-.5 4-4Z M9.5 14.5 3 21"/>',17)}</button>
   <button class="icon" data-close aria-label="Đóng bảng" title="Đóng bảng">${icon('<path d="m6 6 12 12M6 18 18 6"/>')}</button>
  </div>
 </header>
 <main>
  <div class="setting-rows">
   <button type="button" data-page="mode">Kiểm soát suy luận<span></span>${chevron}</button>
   <button type="button" data-page="helium" hidden>Mức Helium<span></span>${chevron}</button>
   <button type="button" data-page="transport">Cách chèn tham số<span></span>${chevron}</button>
  </div>
  <small data-route-note></small>
  <section class="log" aria-label="Thống kê Native Thinking">
   <div class="line"><h3>Thinking tokens</h3><button data-history></button><span class="phase" role="status" data-phase></span></div>
   <div class="line count"><div><b data-stats>—</b><span data-target></span> <span>tokens</span></div><span data-result></span></div>
   <div class="track"><div data-bar></div></div>
   <small data-estimate></small>
   <div class="times">
    <div><b data-reason>—</b>Suy luận đầu</div>
    <div><b data-first>—</b>Chữ đầu</div>
    <div><b data-time>—</b>Tổng thời gian</div>
   </div>
   <small data-preset></small>
   <div data-length-report hidden>
    <div class="line"><b>Độ dài CoT</b><span data-amount></span></div>
    <div class="line" data-progress><div class="track"><div data-fill></div></div><b data-percent></b></div>
    <div data-detail></div>
   </div>
   <small data-extra></small>
   <small data-model-route hidden role="status"></small>
   <small data-status></small>
  </section>
  <div class="diagnose">
   <button type="button" class="line" aria-controls="pt-times" aria-expanded="false" data-times-toggle>Thời gian lượt này<span>Mở rộng</span></button>
   <button type="button" data-copy aria-live="polite">Sao chép chẩn đoán</button>
  </div>
  <section id="pt-times" hidden>
   <small data-sent></small><div data-timing></div>
   <section class="pt-battle" data-battle hidden aria-live="polite"></section>
   <small>Tính giờ từ lúc gửi yêu cầu. Gói dữ liệu đầu có thể là heartbeat; mốc hiển thị trên ST ước tính theo lần cập nhật đầu tiên của vùng chính văn. Nếu không đo được sẽ hiện —.</small>
  </section>
  <div data-soft>
   <div data-budget>
   <div class="line"><label for="pt-count">Mục tiêu mềm <span>Tokens</span></label>
    <div class="edit"><input id="pt-count" aria-label="Tùy chỉnh mục tiêu mềm" type="number" min="0" max="8192" step="1" inputmode="numeric" data-k="budget">${icon('<path d="m5 15 12-12 4 4-12 12-6 2Z M14 6l4 4"/>',13)}</div>
   </div>
   <div class="nums">${[0,128,256].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>
   <small data-zero>0 chỉ có nghĩa là cố gắng bỏ qua Native Thinking, không giới hạn độ dài preset.</small>
   </div>
   <label class="switch" data-preserve>Bảo vệ mục hiển thị preset<input type="checkbox" role="switch" data-k="preserve"></label>
   <div class="line length" data-length>
    <label for="pt-words">Mục tiêu độ dài CoT <span>ký tự</span></label>
    <input id="pt-words" type="number" inputmode="numeric" min="0" max="20000" step="1" data-k="words">
   </div>
   <div data-tag>
    <button type="button" data-page="protection">Mức bảo vệ<span></span>${chevron}</button>
    <button type="button" data-page="tagMode">Nhận diện thẻ<span></span>${chevron}</button>
    <small data-protect-note></small>
    <label class="switch pt-composition">Dùng khóa CoT tích hợp<input type="checkbox" role="switch" data-k="composition" aria-describedby="pt-footer-note"></label>
    <small id="pt-footer-note"></small>
   </div>
  </div>
  <label class="switch resume">Tự viết tiếp nếu dừng 10 giây<input type="checkbox" role="switch" data-k="resume"></label>
  <small data-resume-note>Chat đơn streaming thử tối đa 1 lần, sẽ gửi thêm một yêu cầu mới.</small>
  <button type="button" data-journal-open class="jr-entry">Báo cáo thống kê<span>Sổ kỷ niệm & Thành tựu</span>${chevron}</button>
  <label class="switch memory-switch">Ghi nhớ cấu hình riêng<input type="checkbox" role="switch" data-independent></label>
  <div data-profile hidden>
   <b data-profile-name></b>
   <small data-profile-note></small>
   <button type="button" data-forget hidden>Về cấu hình chung</button>
  </div>
  <button type="button" data-page="appearance">
   ${icon('<path d="M12 3a9 9 0 1 0 0 18c2 0 2.5-1.7 1.5-3-1.4-2 0-4 2-4H18c2 0 3-1.6 3-3.5C21 6.5 17 3 12 3Z"/><path d="M7 13h.1M9 8.5h.1M14 7h.1M17.5 10h.1" stroke-width="2.8"/>',16)}
   Giao diện<span data-look-label></span>${chevron}
  </button>
  <details data-more-settings>
   <summary>${icon('<path d="M3 6h4m4 0h10M3 18h10m4 0h4"/><circle cx="9" cy="6" r="2.2"/><circle cx="15" cy="18" r="2.2"/>',16)}Cài đặt khác${icon('<path d="m6 9 6 6 6-6"/>',16)}</summary>
   <div data-native-forward hidden>Hỗ trợ gốc · Không cần patch</div>
   <details data-vertex-patch hidden>
    <summary>Patch chuyển tiếp<span data-patch-state role="status">Chờ xác minh</span>${icon('<path d="m6 9 6 6 6-6"/>',16)}</summary>
    <small data-patch-note></small>
    <small>Dành cho SillyTavern 1.13.0–1.19.1.</small>
    <div data-termux hidden>
     <div class="line"><b>Android · Termux</b><button type="button" data-termux-show aria-expanded="false">Xem lệnh cài đặt</button></div>
     <textarea hidden readonly aria-label="Lệnh cài đặt Termux" spellcheck="false" rows="4"></textarea>
     <div class="patch-actions">
      <button type="button" class="primary" data-termux-copy>Sao chép lệnh cài</button>
      <button type="button" data-termux-remove>Sao chép lệnh gỡ</button>
     </div>
     <small data-termux-status role="status">Dán vào phiên Termux mới rồi nhấn Enter, cài xong hãy khởi động lại SillyTavern.</small>
     <button type="button" data-termux-other aria-expanded="false">Dùng chọn tệp</button>
    </div>
    <div data-file-install>
    <small data-v-hint hidden>Chọn thư mục SillyTavern rồi bấm "Chọn thư mục".</small>
    <div data-v-path class="patch-path" hidden><span data-v-root>SillyTavern › src › endpoints › backends</span><br><b>chat-completions.js</b></div>
    <small data-v-status role="status"></small>
    <small data-v-download role="status" aria-atomic="true"></small>
    <div class="patch-actions">
     <button type="button" data-v-folder hidden>Chọn thư mục SillyTavern</button>
     <button type="button" data-v-pick>Chọn tệp để cài</button>
     <label class="patch-import" data-v-import hidden><span>Chọn tệp hệ thống · Tạo bản sao</span><input type="file" data-v-input aria-label="Chọn tệp hệ thống tạo bản sao"></label>
     <button type="button" data-v-cancel hidden>Hủy</button>
     <button type="button" data-v-apply hidden></button>
     <button type="button" data-v-backup hidden>Tải bản sao lưu gần nhất</button>
    </div>
    <small data-v-help hidden>Không thấy hộp thoại? Hãy mở cùng địa chỉ SillyTavern bằng trình duyệt độc lập. Trên Android có thể thử Chrome bản mới.</small>
    </div>
   </details>
   <div class="size-control">
    <div>
     <div class="line"><label for="pt-size">Kích thước bong bóng</label><output for="pt-size"></output></div>
     <input id="pt-size" type="range" min="28" max="80" value="44">
     <button type="button" data-size-reset>Mặc định</button>
    </div>
    <div class="puppy-art" aria-hidden="true"><img alt="" src="${puppy}" draggable="false"><i></i></div>
   </div>
   <label class="switch">Thanh trạng thái bong bóng<input type="checkbox" role="switch" data-live-toggle></label>
   <small>Khi bật thống kê usage, thanh sẽ mở lúc AI tạo phản hồi và thu gọn sau 5 giây. ≈ là giá trị ước tính.</small>
   <div data-sayings-group>
    <label class="switch">Cún lẩm bẩm<input type="checkbox" role="switch" data-sayings></label>
    <div data-frequency>
     <div class="nums" role="group" aria-label="Tần suất cún lẩm bẩm">
      <button type="button" data-rate="rare">Thỉnh thoảng</button>
      <button type="button" data-rate="normal">Vừa phải</button>
      <button type="button" data-rate="often">Lắm lời</button>
     </div>
     <div class="line"><small data-interval></small><button type="button" data-custom-open aria-expanded="false" aria-controls="pt-editor">Tự viết</button></div>
     <div id="pt-editor" data-custom-editor hidden>
      <label for="pt-sayings">Mỗi dòng 1 câu, dùng / tách làm 2 vế, mỗi vế tối đa 28 ký tự.</label>
      <textarea id="pt-sayings" rows="3" placeholder="Cái ôm hôm nay/vẫn còn dư nhiều lắm" maxlength="5000" spellcheck="false"></textarea>
      <small role="status" data-custom-feedback>Tự động lưu trên máy này, phát ngẫu nhiên cùng kho câu có sẵn.</small>
     </div>
    </div>
   </div>
   <label class="switch">Đọc thống kê usage<input type="checkbox" role="switch" data-k="monitor"></label>
   <label class="switch">Chiến báo của cún<input type="checkbox" role="switch" data-battle-toggle></label>
   <label class="switch">Thông báo cập nhật phiên bản<input type="checkbox" role="switch" data-update-notices></label>
   <label class="switch" data-option>Kèm thống kê usage khi streaming<input type="checkbox" role="switch" data-k="usage"></label>
   <small data-usage-note>Bật mục này nếu thiếu thống kê khi streaming. Nếu proxy báo lỗi, hãy tắt đi. Mục tiêu mềm có thể bị vượt quá nhưng sẽ không cắt cụt chính văn.</small>
   <label class="alias">Model ID bổ sung
    <input type="text" placeholder="Tùy chọn, nhập đầy đủ tên model" data-k="alias" autocomplete="off">
   </label>
   <small>OpenAI / Tùy chỉnh / OpenRouter / Vertex AI · v${version}</small>
  </details>
 </main>
 <section data-picker hidden aria-labelledby="pt-page-name">
  <div class="picker-head"><button type="button" data-return>‹ Quay lại</button><h3 id="pt-page-name"></h3></div>
  <div data-choices></div>
  <div data-appearance hidden>
   <div role="group" aria-label="Chế độ hiển thị" class="scheme">
    <button type="button" data-mode="light">${icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',16)}Sáng</button>
    <button type="button" data-mode="dark">${icon('<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/><path d="M17 3v5m-2.5-2.5h5"/>',16)}Tối</button>
    <button type="button" data-mode="auto">${icon('<rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8m-4-3v3"/>',16)}Hệ thống</button>
   </div>
   <h3>Bảng màu chủ đề</h3>
   <div role="group" aria-label="Bảng màu chủ đề" class="swatches"></div>
   <h3>Bong bóng nổi</h3>
   <div class="photo">
    <div class="puppy-art" aria-hidden="true"><img alt="" src="${puppy}" draggable="false"></div>
    <input hidden type="file" accept="image/png,image/jpeg,image/webp" data-photo-file>
    <button type="button" data-photo-pick>Đổi ảnh</button>
    <button type="button" data-photo-reset>Khôi phục</button>
   </div>
   <small data-photo-note role="status"></small>
   <label class="switch">Tự bám mép màn hình<input type="checkbox" role="switch" data-dock></label>
   <small>Thả tay sẽ tự hút vào cạnh gần hơn và làm mờ khi không dùng.</small>
  </div>
  <div data-tag-settings hidden>
   <div class="manual-tag">
    <label for="pt-tag">Chỉ định thủ công</label>
    <div class="line">
     <input id="pt-tag" placeholder="VD: story-record" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="pt-tag-help">
     <button type="button" data-use-tag>Lưu & dùng</button>
    </div>
    <small id="pt-tag-help" role="status">Nhập tên thẻ hoặc dán trực tiếp thẻ mở.</small>
   </div>
   <div data-saved-tags hidden>
    <h3>Thẻ đã lưu</h3>
    <div data-tag-list></div>
   </div>
   <h3>Ứng viên lượt này</h3>
   <div data-candidates></div>
   <small>Bấm chọn thẻ ứng viên để lưu và dùng ngay. Thay đổi có hiệu lực từ lượt tạo tiếp theo.</small>
  </div>
 </section>
 <section data-journal hidden aria-label="Báo cáo thống kê">
  <div class="line"><button data-journal-back>‹ Quay lại</button><h3>Báo cáo thống kê</h3><button data-journal-gear>Cài đặt</button></div>
  <div data-journal-body></div>
 </section>
 <section data-archive hidden>
  <div class="line"><button data-back>‹ Quay lại</button><h3>Lịch sử tạo</h3><button data-clear>Xóa hết</button></div>
  <div class="nums archive-tabs"><button data-recent aria-pressed="true">Gần đây</button><button data-journal-open aria-pressed="false">Báo cáo</button><button data-compare aria-pressed="false">So sánh</button><button data-advice aria-pressed="false">Gợi ý</button></div>
  <small data-memory></small><div data-list></div>
 </section>
</section>`;
const activity = trackActivity(context,base,host);
if (upgrade) ctx.saveSettingsDebounced();
const journal = mountJournal(panel,activity,context,base.reportId);
const ui = mountFloating(host, panel,journal);
const timings = mountTimings(panel);
// Only runtime receipts from this page count. A copied command or a saved file
// does not tell us which backend is running.
const patchReceipts = new Map();
const patchState = $p('[data-patch-state]');
const patchNote = $p('[data-patch-note]');
let patchSource, patchPassive;
function showPatchState() {
    const receipt = patchReceipts.get(patchSource);
    patchState.textContent = receipt ? 'Đã phát hiện patch' : 'Chờ xác minh';
    patchState.dataset.receipt = receipt || '';
    patchNote.textContent = receipt === 'sent' ? 'Đã nhận xác nhận chuyển tiếp từ kênh hiện tại, không cần cài lại.'
        : receipt === 'skip' ? 'Patch đã phản hồi nhưng tham số lượt này chưa khớp, vui lòng kiểm tra cách chèn.'
        : !s.monitor ? 'Bật "Đọc thống kê usage" để xác minh patch khi trò chuyện.'
        : patchPassive || ['off','prompt','preset'].includes(s.mode) ? 'Cấu hình hiện tại không gửi mức suy luận nên không thể xác minh patch.'
        : 'Khởi động lại SillyTavern rồi nhắn thử, nhận được phản hồi từ patch là xác nhận thành công.';
}
mountVertexInstaller($p('[data-vertex-patch]'), () => {
    patchReceipts.clear();
    showPatchState();
});
mountTermux($p('[data-termux]'));
const timingToggle = $p('[data-times-toggle]');
timingToggle.onclick = () => {
    const box = $p('#pt-times');
    box.hidden = !box.hidden;
    timingToggle.setAttribute('aria-expanded',String(!box.hidden));
    timingToggle.querySelector('span').textContent = box.hidden ? 'Mở rộng' : 'Thu gọn';
    if (!box.hidden) box.scrollIntoView({block:'nearest'});
};
const guard = stallGuard(() => SillyTavern.getContext(), () => s.resume && s.monitor && s.mode !== 'off');
let displayed, diagnostic;
const battle = $p('[data-battle]');
const battleToggle = $p('[data-battle-toggle]');
battleToggle.checked = base.battle !== false;
battleToggle.onchange = () => {
    base.battle = battleToggle.checked;
    renderBattle(battle, base.battle && displayed && !active ? diagnostic : null);
    ctx.saveSettingsDebounced();
};
const copy = $p('[data-copy]');
copy.onclick = () => {
    if (diagnostic) return copyDiagnosis(copy, diagnostic);
    const cfg = context().chatCompletionSettings ?? {};
    const profile = profileFor(context());
    const passive = observeOnly(cfg);
    const activeConfig=effectiveSettings(s);
    copyDiagnosis(copy, {
        idle:true, openai:cfg.chat_completion_source === 'openai', openrouter:isOpenRouter(cfg), family:modelFamily(profile?.model), vertex:cfg.chat_completion_source === 'vertexai',
        mode:passive ? 'observe' : s.mode, monitor:s.monitor, transport:s.transport, openaiTransport:s.openaiTransport, protect:activeConfig.preserve, protection:passive ? 'check' : activeConfig.protection,
    });
};
const saveRow = historyPanel(panel, deleted => {
    if (displayed && (deleted == null || deleted === displayed)) reset();
},()=>connectionFor(context()),()=>battleToggle.checked);
let options = [];
let recognized = '';
let tagStatus = 'Chờ nhận diện';
function showTag() {
    const el = $p('[data-page=tagMode] span');
    const text = s.tagMode === 'manual' ? 'Thủ công · ' + s.tagName : 'Tự động · ' + (recognized || tagStatus);
    if (el.textContent !== text) el.textContent = el.title = text;
    const pure=s.mode==='params';
    const check = pure || s.protection === 'check';
    $p('.pt-composition').hidden=pure;
    $p('[data-k=composition]').disabled = check;
    $p('#pt-footer-note').textContent = pure ? '' : check ? 'Tạm dừng khóa CoT khi đang ở chế độ chỉ thống kê.'
        : !s.composition ? ''
        : s.tagMode === 'manual' ? 'Bắt đầu từ <'+s.tagName+'>, viết xong từng mục rồi mới vào chính văn.'
        : 'Theo preset lượt này. Nếu không tìm thấy thẻ duy nhất sẽ bỏ qua; có thể chỉ định thủ công trong "Nhận diện thẻ".';
}
const independent = $p('[data-independent]');
const forget = $p('[data-forget]');
function showProfile() {
    const p = memory.current;
    independent.checked = !!base.independent;
    $p('[data-profile]').hidden = !independent.checked;
    $p('[data-profile-name]').textContent = p ? p.preset + ' · ' + channelName(p) + '\n' + p.model : 'Đang dùng cấu hình chung';
    $p('[data-profile-note]').textContent = p
        ? (memory.saved ? 'Đã lưu cấu hình riêng. ' : 'Sau khi chỉnh sẽ lưu theo preset, model và kênh. ') + 'Tự viết tiếp, công tắc thống kê và Model ID bổ sung dùng chung.'
        : 'Sau khi chọn preset Chat Completion và model, có thể ghi nhớ cài đặt riêng cho từng bộ.';
    forget.hidden = !memory.saved;
}
function observeOnly(cfg) {
    if (tauri && tauriObserveOnly(cfg)) return true;
    const source = cfg?.chat_completion_source;
    if (!['openai','custom'].includes(source) && !(tauri && source === 'vertexai')) return false;
    const model = cfg[source + '_model'];
    const params = tauri && cfg.additional_parameters_by_source ? cfg.additional_parameters_by_source[source] ?? {} : null;
    const data = {chat_completion_source:source, model, custom_url:cfg.custom_url,
        custom_include_body:params ? params.include_body : cfg.custom_include_body,
        custom_exclude_body:params ? params.exclude_body : cfg.custom_exclude_body,
        additional_parameters:cfg.additional_parameters?.[source]};
    return requestSettings(data,{...s,monitor:true},yaml,backend())?.mode === 'observe';
}
function sync() {
    showProfile();
    showTag();
    const cfg = context().chatCompletionSettings;
    const vertex = cfg?.chat_completion_source === 'vertexai';
    const router = isOpenRouter(cfg);
    const native = cfg?.chat_completion_source === 'openai';
    const support = backend();
    const managed = !router && (vertex || native || cfg?.chat_completion_source==='custom');
    const builtin = managed && (support === 'native' || support === 'tauri');
    const passive = observeOnly(cfg);
    $p('[data-vertex-patch]').hidden = tauri || !managed || support !== 'legacy';
    const banner = $p('[data-native-forward]');
    banner.hidden = !managed || support === 'legacy' || (tauri && passive);
    banner.textContent = tauri ? 'TauriTavern · Không cần patch' : builtin ? 'Hỗ trợ gốc · Không cần patch' : 'Chưa nhận diện được tính năng chuyển tiếp bản mới, vui lòng tải lại SillyTavern.';
    patchSource = cfg?.chat_completion_source;
    patchPassive = passive;
    showPatchState();
    const pure=s.mode==='params';
    const model=vertex ? cfg.vertexai_model : native ? cfg.openai_model
        : cfg?.chat_completion_source==='openrouter' ? cfg.openrouter_model : cfg?.custom_model;
    const effort=tauri && vertex ? 'LOW' : effortFor(model,s).toUpperCase();
    const helium=$p('[data-page=helium]');
    helium.hidden=passive || (tauri && vertex) || modelFamily(model)!=='Helium' || ['off','prompt','preset'].includes(s.mode);
    helium.querySelector('span').textContent=effort;
    const budget = ['soft','prompt'].includes(s.mode);
    $p('[data-page=mode]').disabled = passive;
    $p('[data-page=mode] span').textContent = passive ? (s.monitor ? 'Chỉ thống kê' : 'Đã tắt thống kê') : modes.find(([k])=>k===s.mode)[1];
    const route = $p('[data-page=transport]');
    route.hidden = passive || ['off','prompt','preset'].includes(s.mode);
    route.disabled = vertex || router;
    route.querySelector('span').textContent = native ? routes[s.openaiTransport] : vertex ? routes.vertex : router ? routes.openrouter : routes[s.transport];
    $p('[data-route-note]').textContent = managed && support === 'unknown' ? 'Tạm thời chỉ thống kê usage, vui lòng tải lại SillyTavern để xác nhận phiên bản.'
        : tauri && tauriObserveOnly(cfg) ? 'Định dạng API hiện tại chỉ hỗ trợ thống kê.'
        : passive ? 'Model hoặc tham số bổ sung hiện tại chỉ hỗ trợ thống kê. Có thể bật/tắt thống kê hoặc thêm Model ID bổ sung trong "Cài đặt khác".' : [
        s.mode === 'direct' ? 'Mở bài thẳng theo preset, giữ lại các mục hiển thị.' : '',
        s.mode === 'preset' ? (s.preserve ? 'Giữ nguyên cài đặt suy luận của SillyTavern.' : 'Chưa bật bảo vệ độ dài, hiện chỉ quan sát yêu cầu.')
        : s.mode === 'prompt' ? 'Chỉ dùng prompt kiểm soát mục tiêu mềm, không chèn tham số hạ mức.'
        : s.mode === 'off' ? '' : builtin ? 'Yêu cầu '+effort+', dùng chuyển tiếp gốc của SillyTavern.'+(vertex ? '' : ' Hiệu quả thực tế tùy thuộc proxy có hỗ trợ không.')
        : vertex ? 'Yêu cầu '+effort+'. Nếu SillyTavern đã hỗ trợ mức suy luận của model này thì không cần patch.'
        : native ? (s.openaiTransport==='google' ? 'Chế độ Google cần patch chuyển tiếp và proxy hỗ trợ.' : 'Yêu cầu '+effort+'. SillyTavern có thể lọc mất tham số này, có thể cài thêm patch chuyển tiếp.')
        : router ? 'Yêu cầu '+effort+', phần tóm tắt suy luận giữ theo cài đặt SillyTavern.'
        : s.transport === 'google' ? 'Yêu cầu '+effort+', cần proxy hỗ trợ extra_body.'+(pure?'':' Không yêu cầu tóm tắt suy luận.') : 'Yêu cầu '+effort+', cần proxy hỗ trợ.',
    ].filter(Boolean).join(' ');
    $p('[data-soft]').hidden = passive || s.mode === 'off';
    $p('[data-budget]').hidden = !budget;
    $p('[data-preserve]').hidden=pure;
    $p('[data-page=protection]').hidden=pure;
    $p('[data-length]').hidden = !pure && !s.preserve;
    $p('[data-tag]').hidden = !pure && !s.preserve;
    $p('[data-page=protection] span').textContent = protections.find(([value]) => value === s.protection)[1];
    $p('[data-protect-note]').textContent = pure ? 'Điều chỉnh mục tiêu thống kê theo preset, chỉ đối chiếu độ dài và thẻ. Chuyển về chế độ cũ để khôi phục bảo vệ độ dài và khóa CoT.'
        : s.protection === 'check' ? 'Chỉ thống kê, không chèn thêm yêu cầu độ dài.'
        : s.words === 0 ? 'Chỉ giữ nguyên độ dài vốn có của preset, không ép thêm ký tự.'
        : s.protection === 'full' ? 'Nếu preset yêu cầu dài hơn, sẽ áp dụng mục tiêu cao hơn.' : 'Điều chỉnh mục tiêu lượt này theo preset, các đoạn cùng tên sẽ cộng dồn ký tự.';
    $p('[data-zero]').hidden = s.budget !== 0;
    $p('[data-usage-note]').hidden = $p('[data-option]').hidden = pure || passive || native || !s.monitor || s.mode === 'off' || vertex || router;
    $p('.resume').hidden = passive || !s.monitor || s.mode === 'off';
    $p('[data-resume-note]').hidden = passive || !s.resume || !s.monitor || s.mode === 'off';
    for (const field of panel.querySelectorAll('[data-k]')) {
        if (field.type === 'checkbox') field.checked = s[field.dataset.k];
        else field.value = s[field.dataset.k];
    }
    for (const btn of panel.querySelectorAll('[data-n]')) btn.setAttribute('aria-pressed', String(+btn.dataset.n === s.budget));
}
let generation = 0;
let timer;
let active = false;
function reset() {
    active = false;
    displayed = diagnostic = null;
    generation++;
    clearInterval(timer);
    const off = s.mode === 'off' || !s.monitor;
    ui.state(off ? 'off' : 'idle');
    ui.live(null);
    timings(null);
    renderBattle(battle, null);
    $p('[data-sent]').textContent = '';
    $p('[data-phase]').textContent = s.mode === 'off' ? 'Đã tắt' : s.monitor ? 'Chờ yêu cầu' : 'Đã tắt thống kê';
    for (const k of ['stats','reason','first','time']) $p('[data-'+k+']').textContent = '—';
    $p('[data-model-route]').hidden = true;
    for (const k of ['result','extra','status','preset','estimate']) $p('[data-'+k+']').textContent = '';
    const budget = ['soft','prompt'].includes(s.mode) && !observeOnly(context().chatCompletionSettings);
    $p('[data-target]').textContent = budget ? ' / ' + s.budget : '';
    $p('[data-bar]').style.width = '0%';
    $p('[data-length-report]').hidden = true;
    $p('.track').hidden = !budget || s.budget === 0;
}
function changed() {
    guard.cancel();
    if (!s.monitor) { s.usage = false; s.resume = false; }
    memory.save();
    sync();
    if (active && s.monitor && s.mode !== 'off') {
        $p('[data-route-note]').textContent = 'Thay đổi có hiệu lực từ yêu cầu tiếp theo, thống kê vẫn hiển thị lượt hiện tại.';
    } else reset();
    ctx.saveSettingsDebounced();
}
panel.addEventListener('change', e => {
    const field = e.target;
    const k = field.dataset.k;
    if (!Object.hasOwn(defaults, k)) return;
    s[k] = field.type === 'checkbox' ? field.checked : field.value.trim();
    if (['budget','words'].includes(k)) Object.assign(s, normalize(s));
    changed();
});
const picker = $p('[data-picker]');
const card = $p('#puppy-panel');
mountUpdates(ctx,base,$p('[data-update-notices]'),!!stable,()=>active || !card.hidden);
let opener, previousScroll;
function returnToMain() {
    picker.hidden = true;
    $p('main').hidden = false;
    card.scrollTop = previousScroll;
    opener?.focus({preventScroll:true});
}
$p('[data-return]').onclick = returnToMain;
function chooseTag(tag, close = true) {
    if (tag !== null) {
        tag = tagLibrary.add(tag);
        if (!tag) {
            $p('#pt-tag-help').textContent = 'Vui lòng nhập tên thẻ hợp lệ, tối đa 48 ký tự, không chứa dấu cách hay thuộc tính.';
            tagInput.setAttribute('aria-invalid','true');
            tagInput.focus();
            return;
        }
    }
    s.tagMode = tag ? 'manual' : 'auto';
    if (tag) s.tagName = tag;
    recognized = '';
    tagStatus = 'Chờ nhận diện';
    if (active) $p('[data-route-note]').textContent = 'Thay đổi có hiệu lực từ yêu cầu tiếp theo, thống kê vẫn hiển thị lượt hiện tại.';
    memory.save();
    showProfile();
    showTag();
    ctx.saveSettingsDebounced();
    if (close) returnToMain();
}
const isActiveTag = name => s.tagMode === 'manual' && s.tagName.toLowerCase() === name.toLowerCase();
function renderSavedTags() {
    const list = $p('[data-tag-list]');
    list.replaceChildren();
    $p('[data-saved-tags]').hidden = !tagLibrary.items.length;
    for (const name of tagLibrary.items) {
        const row = document.createElement('div');
        const use = document.createElement('button');
        const remove = document.createElement('button');
        use.type = remove.type = 'button';
        use.textContent = name;
        use.setAttribute('aria-pressed',String(isActiveTag(name)));
        use.onclick = () => chooseTag(name);
        remove.setAttribute('aria-label','Xóa thẻ '+name);
        remove.title = 'Xóa thẻ';
        remove.innerHTML = icon('<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',16);
        remove.onclick = () => {
            const confirm = document.createElement('button');
            const cancel = document.createElement('button');
            confirm.type = cancel.type = 'button';
            confirm.textContent = isActiveTag(name) ? 'Xóa & về tự động' : 'Xác nhận xóa';
            confirm.className = 'tag-delete';
            cancel.textContent = 'Hủy';
            cancel.onclick = () => { row.replaceChildren(use,remove); remove.focus(); };
            confirm.onclick = () => {
                tagLibrary.remove(name);
                if (isActiveTag(name)) chooseTag(null,false);
                else ctx.saveSettingsDebounced();
                refreshTags();
            };
            const label = document.createElement('span');
            label.textContent = name;
            row.replaceChildren(label,confirm,cancel);
            cancel.focus({preventScroll:true});
        };
        row.append(use,remove);
        list.append(row);
    }
}
function renderCandidates() {
    const list = $p('[data-candidates]');
    list.replaceChildren();
    const candidates = options.filter(name=>!tagLibrary.has(name));
    if (!candidates.length) list.textContent = options.length ? 'Tất cả ứng viên lượt này đã được lưu.' : 'Chưa có ứng viên, hãy tạo một phản hồi rồi kiểm tra lại.';
    for (const option of candidates) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = option;
        btn.setAttribute('aria-pressed', String(isActiveTag(option)));
        btn.onclick = () => chooseTag(option);
        list.append(btn);
    }
}
const tagInput = $p('#pt-tag');
const tagHelp = $p('#pt-tag-help').textContent;
tagInput.oninput = () => {
    tagInput.removeAttribute('aria-invalid');
    $p('#pt-tag-help').textContent = tagHelp;
};
$p('[data-use-tag]').onclick = () => chooseTag(tagInput.value);
function refreshTags() {
    const manual = s.tagMode === 'manual';
    tagInput.value = manual && !tagLibrary.has(s.tagName) ? s.tagName : '';
    tagInput.oninput();
    $p('[data-choice=auto]')?.setAttribute('aria-pressed', String(!manual));
    renderSavedTags();
    renderCandidates();
}
tagInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $p('[data-use-tag]').click(); }
});
for (const row of panel.querySelectorAll('[data-page]')) row.onclick = () => {
    opener = row;
    previousScroll = card.scrollTop;
    const field = row.dataset.page;
    const setting = field==='transport' && context().chatCompletionSettings?.chat_completion_source==='openai' ? 'openaiTransport' : field;
    const tags = field === 'tagMode';
    const appearance = field === 'appearance';
    $p('[data-appearance]').hidden = !appearance;
    const entries = appearance ? [] : tags ? [['auto','Tự động nhận diện','Theo preset hiện tại, đối chiếu bằng thẻ hiển thị trong phản hồi.']]
        : {mode:modes,transport:transports,protection:protections,helium:heliumLevels}[field];
    $p('#pt-page-name').textContent = {appearance:'Giao diện',tagMode:'Nhận diện thẻ',mode:'Kiểm soát suy luận',transport:'Cách chèn tham số',protection:'Mức bảo vệ',helium:'Mức Helium'}[field];
    $p('[data-tag-settings]').hidden = !tags;
    if (tags) refreshTags();
    const list = $p('[data-choices]');
    list.replaceChildren();
    for (const [value,name,description] of entries) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.choice = value;
        button.setAttribute('aria-pressed', String(s[setting] === value));
        const badge = value === 'soft' || value === 'standard' ? '<span class="recommended">Khuyên dùng</span>' : '';
        button.innerHTML = `<div><b>${name}</b>${badge}<small>${description}</small></div>${icon('<path d="m5 12 4 4L19 6"/>',20)}`;
        button.onclick = () => {
            if (tags) return chooseTag(null);
            if (s[setting] !== value) { s[setting] = value; changed(); }
            returnToMain();
        };
        list.append(button);
    }
    $p('main').hidden = true;
    picker.hidden = false;
    card.scrollTop = 0;
    $p('[data-return]').focus({preventScroll:true});
};
for (const btn of panel.querySelectorAll('[data-n]')) btn.addEventListener('click', () => {
    if (+btn.dataset.n !== s.budget) { s.budget = +btn.dataset.n; changed(); }
});
function refreshProfile(force = false) {
    const p = profileFor(context());
    if (!force && p?.id === memory.current?.id) {
        // TT can change the API format or body overrides without changing the profile.
        if (tauri) sync();
        return;
    }
    if (base.independent || force) guard.cancel();
    memory.select(p);
    options = [];
    recognized = '';
    tagStatus = 'Chờ nhận diện';
    sync();
    if (!active && (base.independent || force)) reset();
    if (!picker.hidden && !$p('[data-tag-settings]').hidden) refreshTags();
}
independent.onchange = () => {
    memory.toggle(independent.checked);
    refreshProfile(true);
    ctx.saveSettingsDebounced();
};
forget.onclick = () => {
    memory.forget();
    refreshProfile(true);
    ctx.saveSettingsDebounced();
};
sync();
reset();
host.addEventListener('puppy-open', () => refreshProfile());
for (const event of ['CHATCOMPLETION_SOURCE_CHANGED','CHATCOMPLETION_MODEL_CHANGED','SETTINGS_LOADED','APP_READY']) {
    if (ctx.eventTypes[event]) ctx.eventSource.on(ctx.eventTypes[event], () => { refreshProfile(); sync(); });
}
document.addEventListener('change', event => {
    if (['model_openai_select','custom_model_id','custom_api_url_text','vertexai_region','model_vertexai_select','model_openrouter_select'].includes(event.target.id)) refreshProfile();
});
for (const event of ['OAI_PRESET_CHANGED_AFTER','PRESET_CHANGED','CHAT_CHANGED']) {
    if (ctx.eventTypes[event]) ctx.eventSource.on(ctx.eventTypes[event], () => {
        refreshProfile();
        options = [];
        recognized = '';
        tagStatus = 'Chờ nhận diện';
        showTag();
        if (!picker.hidden) renderCandidates();
    });
}

function replyConfig(data, passive) {
    const settings = base.independent ? memory.resolve(profileFor(context(),data)) : s;
    if (passive || (tauri && tauriObserveOnly(data))) {
        if (!settings.monitor || settings.mode === 'off') return;
        return {...effectiveSettings(settings),mode:'observe',protection:'check',usage:false,resume:false,composition:false};
    }
    return requestSettings(data,settings,yaml,backend());
}
const replies = trackReplies(ctx, window, observeReply, missedReply, () => s.monitor && s.mode !== 'off');
ctx.eventSource.on(ctx.eventTypes.CHAT_COMPLETION_SETTINGS_READY, data => {
    const copied = !replies.claim(data);
    if (copied && !replies.copied(data)) return;
    const config = replyConfig(data, copied);
    if (!config) return;
    refreshProfile();
    sync();
    if (config.mode !== 'observe') reset();
    if (config.monitor) {
        const signal = data.stream ? context().streamingProcessor?.abortController?.signal : undefined;
        if (!replies.expect(data, signal, copied)) missedReply();
    }
    if (config.mode === 'observe') return;
    const vertexMenu=data.chat_completion_source==='vertexai' ? document.getElementById('model_vertexai_select') : null;
    options = tagCandidates(data.messages,compositionEnabled(config));
    recognized = '';
    tagStatus = options.length > 1 ? options.length + ' ứng viên' : options.length ? 'Chờ xác nhận ' + options[0] : 'Chờ nhận diện';
    showTag();
    if (!picker.hidden && !$p('[data-tag-settings]').hidden) renderCandidates();
    const note = prepare(data, config, yaml, undefined, vertexMenu);
    $p('[data-status]').textContent = data.model + ' · ' + note;
});

const seconds = value => value == null ? '—' : value.toFixed(1) + ' giây';
function draw(r, now, done) {
    if (r.protect && r.tagMode === 'auto') {
        const next = r.ambiguous ? '' : r.matchedTag || '';
        if ((r.ambiguous && tagStatus !== 'Khớp nhiều thẻ') || next !== recognized || done) {
            recognized = next;
            tagStatus = r.ambiguous ? 'Khớp nhiều thẻ' : done ? 'Chưa nhận diện' : 'Chờ nhận diện';
            if (!r.tagOptions.length && (r.ambiguous || next)) {
                options = r.matches || [next];
                if (!picker.hidden && !$p('[data-tag-settings]').hidden) renderCandidates();
            }
            showTag();
        }
    }
    diagnostic = snapshot(r, now);
    diagnostic.status = phase(r,done);
    const route = routeSummary(diagnostic);
    const routeLine = $p('[data-model-route]');
    routeLine.hidden = !route || (!done && !route.warning);
    if (!routeLine.hidden) {
        const label = route.title + ' · ' + route.detail;
        if (routeLine.textContent !== label) routeLine.textContent = label;
        routeLine.classList.toggle('pt-route-warning', !!route.warning);
    }
    timings(r);
    const warn = route?.warning || r.failure || r.error || r.statsLost || r.unconfirmed || ['length','content_filter'].includes(r.finish);
    ui.state(warn ? 'warn' : !done ? 'busy' : r.target != null && r.thoughts > r.target ? 'over' : 'done');
    const live = liveStats(r, now, done);
    ui.live(live, done);
    $p('[data-phase]').textContent = phase(r, done);
    const estimate = fragmentEstimate(r);
    $p('[data-stats]').textContent = estimate != null ? '≈ ' + estimate : r.thoughts ?? (done ? '—' : '…');
    $p('[data-target]').textContent = estimate == null && r.target != null ? ' / ' + r.target : '';
    $p('[data-estimate]').textContent = estimate == null ? '' : done
        ? 'API không cung cấp mục thinking riêng. Đoạn trả về có thể chỉ là tóm tắt, không thể đánh giá chính xác có đạt mục tiêu hay không.'
        : 'Đang chờ API trả về mục thinking riêng, hiện chỉ ước tính theo độ dài đoạn trả về.';
    $p('[data-result]').textContent = route?.warning ? 'ID model bất thường, tạm chưa chấm' : compare(r, done).replace('Thống kê usage streaming bên dưới','Thống kê usage streaming');
    $p('.track').hidden = estimate != null || !(r.target > 0);
    if (r.target > 0) {
        $p('[data-bar]').style.width = Math.min(100, 100 * (r.thoughts ?? 0) / r.target) + '%';
    }
    $p('[data-reason]').textContent = seconds(r.reasoningAt);
    $p('[data-first]').textContent = seconds(r.first);
    $p('[data-time]').textContent = seconds(now);
    const info = [];
    if (r.localAt != null && r.first == null) info.push('ST ra chữ khoảng ' + seconds(r.localAt) + ' (quan sát cục bộ)');
    if (r.localDone) info.push('Thống kê cục bộ xuất ' + r.outputChars + ' ký tự');
    if (r.localDone && r.protect) info.push('Đối chiếu preset theo chính văn SillyTavern nhận được');
    if (r.candidates != null) info.push('Output ứng viên ' + r.candidates + ' tokens');
    const report = done && fullReport(r, phase(r, true));
    $p('[data-preset]').textContent = report ? '' : presetCheck(r,done);
    const box = $p('[data-length-report]');
    box.hidden = !report;
    if (report) {
        box.classList.toggle('passed', !!report.passed);
        $p('[data-amount]').textContent = report.amount;
        $p('[data-detail]').textContent = report.detail;
        $p('[data-progress]').hidden = report.percent == null;
        if (report.percent != null) {
            $p('[data-percent]').textContent = report.percent + '%';
            $p('[data-fill]').style.width = report.percent + '%';
        }
    }
    if (r.total != null) info.push('Tổng xuất ' + r.total + ' tokens');
    if (live.label === 'Tạm dừng') {
        info.push('Đã ' + Math.floor(now - r.last) + ' giây chưa có tiến triển mới');
    }
    if (done && r.stream && r.first != null) info.push('Sau chữ đầu ' + seconds(now - r.first));
    $p('[data-extra]').textContent = info.join(' · ');
}

// Stop only the statistics reader if ST has already finished consuming its
// independent branch. Give trailing usage frames a chance to arrive first.
async function observeUsage(response, r, elapsed, proc, signal, id) {
    const stop = new AbortController();
    let finishedAt;
    const watchdog = proc && setInterval(() => {
        if (signal.aborted || proc.isStopped) stop.abort();
        else if (proc.isFinished || SillyTavern.getContext().streamingProcessor !== proc || id !== generation) {
            finishedAt ??= elapsed();
            if (elapsed() - finishedAt >= 1) stop.abort();
        }
    }, 250);
    try {
        await readUsage(response.clone(), r, elapsed, stop.signal);
        if (stop.signal.aborted || (r.first == null && (r.localAt != null || proc?.result?.trim()))) r.statsLost = true;
    } catch {
        // A failed clone/decoder does not imply that the original request failed.
        r.statsLost = true;
    } finally {
        clearInterval(watchdog);
    }
    if (!r.statsLost) return;
    // Keep sampling this specific processor while its original stream runs.
    while (proc && !signal.aborted && !proc.isFinished && !proc.isStopped && id === generation &&
        SillyTavern.getContext().streamingProcessor === proc) {
        await new Promise(resolve => setTimeout(resolve, 250));
    }
    if (signal?.aborted || proc?.isStopped) {
        r.failure = proc?.isStopped ? 'Luồng SillyTavern bị ngắt' : 'Đã dừng';
        return;
    }
    if (!proc?.isFinished || !proc.result?.trim()) return;
    r.localDone = true;
    r.outputChars = 0;
    r.partialTag = '';
    countOutput(r,proc.result,true);
    if (!r.protect) return;
    // Recount once, from the start, without duplicating partially parsed text.
    const local = {tagMode:r.tagMode, tagName:r.tagName, tagOptions:r.tagOptions};
    countPreset(local, proc.result);
    for (const key of ['chars','sections','closed','malformed','ambiguous','matchedTag','matches']) r[key] = local[key];
}

function missedReply() {
    if (!s.monitor || s.mode === 'off') return;
    $p('[data-phase]').textContent = 'Không bắt được yêu cầu chính văn';
    $p('[data-result]').textContent = 'Thống kê lượt này không khả dụng, vui lòng tải lại SillyTavern rồi thử lại.';
}

function observeReply(d, signal, request, {passive:onlyObserve, local} = {}) {
    const profile = connectionFor(context(),d);
    const s = replyConfig(d, onlyObserve);
    if (!s?.monitor) return;
    const passive = s.mode === 'observe';
    const effective = withPresetMinimum(s,d.messages,d.type);
    const {hint, sent, controlSent,footerSent} = passive ? {} : inspectHints(d.messages,effective);
    const at = Date.now() - Math.round((local?.duration ?? 0) * 1000);
    const r = { id: at + '-' + Math.random().toString(36).slice(2), at, stream: !!d.stream,
        profileId:profile?.id, channelId:profile?.channelId, tauri:tauri && (local != null || tauriObserveOnly(d)),
        mode: s.mode, family: passive ? undefined : modelFamily(d.model),
        // Observe-only requests may replace the model in the user's additional body.
        modelRoute: startRoute(passive ? undefined : d.model),
        nativeForward:s.nativeForward === true,
        openai:d.chat_completion_source === 'openai', openrouter:isOpenRouter(d), vertex: d.chat_completion_source === 'vertexai',
        requested: d.chat_completion_source === 'custom' && !isOpenRouter(d) && d.stream && s.usage,
        outputChars: 0, hintSent:!!(hint && sent), outputUnits: 0, route: routeOf(d,s,yaml), tagName:s.tagName, protect: s.preserve,
        tagMode:s.tagMode, tagOptions:tagCandidates(d.messages,compositionEnabled(s)),
        composition:footerSent,
        protection:s.protection, words: s.preserve ? effective.words : 0,
        target: controlSent && ['soft','prompt'].includes(s.mode) ? s.budget : null };
    if (!['observe','prompt','skip'].includes(r.route)) r.effort=effortFor(d.model,s);
    const tag=d.puppy_openai;
    r.openaiMarked=!!tag && tag.source===d.chat_completion_source && tag.model===d.model && tag.effort===r.effort && tag.route===r.route;
    let routeLabel = routeText(r);
    if (passive) $p('[data-status]').textContent = local ? channelName(r) + ' · Thống kê theo chính văn nhận được' : channelName(r) + ' · Chỉ thống kê · Không sửa yêu cầu';
    if (r.route === 'skip' || (hint && !sent)) {
        const hintStatus = !hint ? 'Không chèn prompt' : sent ? 'Đã ghi prompt' : 'Chưa xác nhận prompt';
        const notes = $p('[data-status]').textContent.split(' · ').slice(1)
            .filter(note => /bỏ qua|chặn|xung đột|lỗi phân tích/i.test(note));
        $p('[data-status]').textContent = [d.model,routeLabel,hintStatus,...notes].join(' · ');
        if (hint && !sent) routeLabel += ' · Chưa xác nhận prompt';
    }
    if (hint && !sent) r.hintMissing = true;
    const reportTicket = local ? undefined : activity.begin(d);
    const check = passive ? undefined : guard.arm(r, d, signal);
    const progress = r.stream ? trackOutput(context, signal) : undefined;
    const proc = progress ? context().streamingProcessor : undefined;
    const id = ++generation;
    active = true;
    const modeName = r.mode === 'observe' ? 'Chỉ thống kê' : modes.find(([k])=>k===r.mode)?.[1];
    const showRequest = () => {
        $p('[data-sent]').textContent = 'Yêu cầu lượt này · ' + modeName + (r.target == null ? '' : ' ' + r.target)
            + ' · ' + routeLabel + (r.stream ? ' · Streaming' : ' · Non-streaming')
            + (r.protect && r.mode !== 'observe' ? ' · ' + protectionNames[r.protection] + (r.words ? ' ' + r.words + ' ký tự' : '') : '')
            + (r.composition ? ' · Khóa CoT tích hợp' : '');
    };
    showRequest();
    const start = performance.now();
    const elapsed = () => local?.duration ?? (performance.now() - start) / 1000;
    let finishDisplay;
    try { finishDisplay = observeDisplay(SillyTavern.getContext(), signal, r, elapsed); } catch { /* timing is optional */ }
    clearInterval(timer);
    renderBattle(battle, null);
    draw(r, 0, false);
    timer = setInterval(() => {
        if (id === generation) {
            const now = elapsed();
            progress?.(r, now);
            check?.(now);
            draw(r, now, false);
        }
    }, 250);
    async function readResponse(response) {
        r.headersAt = elapsed();
        const result=forwardingResult(r,response);
        if (id === generation && response.ok && !r.nativeForward && !r.openrouter && (r.route === 'vertex' || r.openaiMarked)) {
            const source = r.vertex ? 'vertexai' : r.openai ? 'openai' : 'custom';
            patchReceipts.set(source, result);
            if (source === patchSource) showPatchState();
        }
        if (result) {
            r.forwarded=result==='sent';
            r.forwardSkipped=result==='skip';
            if (id===generation) {
                routeLabel=routeText(r)+(r.hintMissing?' · Chưa xác nhận prompt':'');
                showRequest();
                const note=$p('[data-status]');
                note.textContent=note.textContent.replace('Chưa xác nhận chuyển tiếp',r.forwarded?'Backend đã chuyển tiếp':'Tham số backend không khớp');
            }
        }
        if (!response.ok) r.failure = 'HTTP ' + response.status;
        else await observeUsage(response, r, elapsed, proc, signal, id);
    }
    function readLocal() {
        r.localAt = local.localAt;
        r.localDone = true;
        r.statsLost = true;
        countOutput(r,local.text,true);
        if (r.protect) countPreset(r,local.text);
    }
    const observation = local ? Promise.resolve().then(readLocal) : request.then(readResponse, error => {
        r.failure = signal?.aborted || error?.name === 'AbortError' ? 'Đã dừng' : 'Yêu cầu bị ngắt';
    });
    observation.catch(() => {
        r.statsLost = true;
    }).finally(async () => {
        countOutput(r,'',true);
        const duration = elapsed();
        if (id === generation) clearInterval(timer);
        const displayDone = finishDisplay?.();
        if (r.handover) await r.handover;
        if (id === generation) {
            active = false;
            displayed = r.id;
            draw(r, duration, true);
        }
        await displayDone;
        const row = snapshot(r,duration);
        if (id === generation) {
            diagnostic = row;
            timings(r);
            if (battleToggle.checked) renderBattle(battle, row);
        }
        saveRow(row);
        if (!local) activity.complete(reportTicket,row);
    });
}
