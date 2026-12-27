import { version } from './updates.js?v=2.9.4';
import { channelName, routes, routeText, modes, protectionNames, time } from './insights.js?v=2.9.2';
import { families } from './core.js?v=2.9.4';
import { routeText as modelRouteText } from './model-route.js?v=2.9.0';

const number = n => Number.isFinite(n) ? n : '—';
const pick = (table, key) => Object.hasOwn(table, key) ? table[key] : '—';
const statuses = ['Hoàn tất','Đã dừng','Luồng SillyTavern bị ngắt','Yêu cầu bị ngắt','Lỗi API','Đạt giới hạn xuất','Nội dung bị lọc',
    'SillyTavern đã xuất · Thống kê thiếu','Đọc thống kê bị gián đoạn','Luồng kết thúc, thiếu dấu hoàn tất','Đã thử viết tiếp','Đã hủy viết tiếp',
    'Tạm dừng 10 giây, chuẩn bị viết tiếp','Không thể dừng, bỏ qua viết tiếp','Đang xuất chính văn','Đã nhận đoạn suy luận','Chờ chữ đầu chính văn','Chờ phản hồi đầy đủ','Chờ luồng kết thúc',
    '已完成','已停止','酒馆流中断','请求中断','接口报错','达到输出上限','内容被过滤',
    '酒馆已输出 · 统计不完整','统计读取中断','流结束，未收到完成标记','已尝试续写','续写已取消',
    '停顿 10 秒，准备续写','无法停止，跳过续写','正在输出正文','收到推理片段','等待正文首字','等待完整回复','等待流结束'];

// Only copy known labels and numeric measurements. Never copy arbitrary DOM or server text.
export function diagnosis(row) {
    const status = statuses.includes(row.status) || /^HTTP \d{3}$/.test(row.status) ? row.status : '—';
    const family = row.mode === 'observe' ? 'Model khác' : families.includes(row.family) ? row.family : 'Tùy chỉnh';
    if (row.idle) return [
        'Puppy ThinkLess ' + version + ' · Chưa có dữ liệu lượt này',
        family + ' · ' + channelName(row),
        'Thống kê usage ' + (row.monitor ? 'Bật' : 'Tắt'),
        'Kiểm soát suy luận ' + (row.mode === 'off' ? 'Tắt' : pick(modes,row.mode)),
        'Cấu hình hiện tại ' + (row.mode === 'observe' ? routes.observe : row.openai ? (row.openaiTransport==='google' ? 'OpenAI · Chế độ Google' : 'OpenAI Native') : row.vertex ? 'Vertex Native' : row.openrouter ? routes.openrouter : pick(routes,row.transport)),
        'Bảo vệ độ dài ' + (row.protect ? pick(protectionNames,row.protection) : 'Tắt'),
    ].join('\n');
    const usage = row.thoughts == null ? 'Không có mục thinking riêng' : number(row.thoughts) + ' tokens';
    const sources = [
        Number.isSafeInteger(row.nativeThoughts) && 'Google Native ' + row.nativeThoughts,
        Number.isSafeInteger(row.compatThoughts) && 'API tương thích ' + row.compatThoughts,
    ].filter(Boolean);
    const tag = row.ambiguous ? 'Nhiều thẻ' : row.malformed ? 'Lồng thẻ lỗi' : row.chars == null ? 'Chưa nhận diện' : row.closed ? 'Đã đóng' : 'Chưa đóng';
    return [
        'Puppy ThinkLess ' + version + ' · ' + status,
        [family, channelName(row), row.stream ? 'Streaming' : 'Non-streaming'].join(' · '),
        'Kiểm soát suy luận ' + pick(modes,row.mode) + (row.target == null ? '' : ' · Mục tiêu mềm ' + number(row.target)),
        'Yêu cầu cục bộ ' + routeText(row),
        modelRouteText(row),
        'Prompt ' + (row.hintMissing ? 'Chưa xác nhận' : row.hintSent ? 'Đã ghi' : 'Không chèn'),
        'Bảo vệ độ dài ' + (row.protect ? pick(protectionNames,row.protection) : 'Tắt'),
        row.protect && 'Mục preset ' + number(row.chars) + (row.words ? ' / ' + number(row.words) : '') + ' ký tự · ' + tag,
        'Native Thinking ' + usage + ' · Tổng xuất ' + number(row.total),
        sources.length > 0 && 'Nguồn thinking tokens · ' + sources.join(' · '),
        'Response header ' + time(row.headersAt) + ' · Gói đầu ' + time(row.packetAt),
        'Suy luận ' + time(row.reasoningAt) + ' · Chữ đầu chính văn ' + time(row.first),
        'Hiển thị ST ' + time(row.displayAt) + ' · Tổng thời gian ' + time(row.duration),
    ].filter(Boolean).join('\n');
}

export async function copyDiagnosis(button, row) {
    const text = diagnosis(row);
    const root = button.getRootNode();
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        // HTTP LAN deployments often lack the Clipboard API.
        const area = document.createElement('textarea');
        area.readOnly = true;
        area.value = text;
        area.setAttribute('aria-label','Thông tin chẩn đoán');
        area.className = 'copy-fallback';
        root.querySelector('.copy-fallback')?.remove();
        button.after(area);
        area.focus();
        area.select();
        try {
            if (!document.execCommand('copy')) throw Error();
        } catch {
            button.textContent = 'Nhấn giữ để sao chép';
            area.onblur = () => { area.remove(); button.textContent = 'Sao chép chẩn đoán'; };
            return;
        }
        area.remove();
        button.focus({preventScroll:true});
    }
    button.textContent = 'Đã sao chép';
    setTimeout(() => { if (button.textContent === 'Đã sao chép') button.textContent = 'Sao chép chẩn đoán'; },1800);
}

export function localDay(date) {
    return [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
}

export function week(now = new Date()) {
    return Array.from({length:7}, (_,i) => {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate()-6+i);
        return {key:localDay(date), label:i===6 ? 'Hôm nay' : date.getDate()+'/'+(date.getMonth()+1)};
    });
}

// Only retain day totals for entries that roll off the 50-row history.
export function summarize(rows, previous = {}, dates = week()) {
    const days = {};
    for (const {key} of dates) {
        days[key] = {count:0, complete:0, chars:0, wait:0, samples:0, ...previous[key]};
    }
    for (const row of rows) {
        const day = days[localDay(new Date(row.at))];
        if (!day) continue;
        day.count++;
        if (['Hoàn tất','已完成'].includes(row.status) || row.localDone) day.complete++;
        day.chars += row.outputChars || 0;
        if (Number.isFinite(row.first)) {
            day.wait += row.first;
            day.samples++;
        }
    }
    return days;
}
