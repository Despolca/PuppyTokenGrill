import { fingerprint } from './profiles.js?v=2.8.2';
import { showAdvice } from './advice.js?v=2.8.2';
import { phase, fragmentEstimate, families } from './core.js?v=2.9.4';
import { channelName, renderComparison, routeText, modes as names, time as measured, protectionNames, fullReport } from './insights.js?v=2.9.2';

import { copyDiagnosis, summarize } from './reports.js?v=2.9.4';
import { renderBattle } from './battle.js?v=2.9.2';
import { routeSnapshot, routeSummary } from './model-route.js?v=2.9.0';

const key = 'puppyThinkLess.stats.v2';
const limit = 50;
const sec = n => n == null ? '—' : n.toFixed(1) + 's';

// Never spread a request or response into storage. Save only explicit metrics.
export function snapshot(r, duration) {
    return {
        profileId:r.profileId, channelId:r.channelId,
        tagId:r.protect ? fingerprint(r.tagMode==='manual' ? r.tagName : 'auto:'+JSON.stringify(r.tagOptions || [])) : undefined,
        id: r.id, at: r.at, mode: r.mode, tauri:r.tauri || undefined, vertex: !!r.vertex, openai: !!r.openai, openrouter: !!r.openrouter, status: phase(r, true),
        family: families.includes(r.family) ? r.family : undefined,
        modelRoute:routeSnapshot(r.modelRoute),
        nativeForward:r.nativeForward === true,
        effort:['low','minimal'].includes(r.effort) ? r.effort : undefined,
        forwarded:r.forwarded===true, forwardSkipped:r.forwardSkipped===true,
        target: r.target, thoughts: r.thoughts, total: r.total, candidates: r.candidates,
        nativeThoughts: r.nativeThoughts, compatThoughts: r.compatThoughts,
        fragmentEstimate: fragmentEstimate(r),
        outputChars:r.outputChars, localDone:!!r.localDone, hintSent:!!r.hintSent, composition:!!r.composition,
        first: r.first, reasoningAt: r.reasoningAt, duration, localAt:r.localAt, hintMissing:r.hintMissing,
        words: r.words, chars: r.chars, sections:r.sections, protection:r.protection, closed: !!r.closed,
        protect: !!r.protect, malformed: !!r.malformed, ambiguous: !!r.ambiguous, stream: !!r.stream, route: r.route,
        headersAt:r.headersAt, packetAt:r.packetAt, displayAt:r.displayAt,
    };
}

function priorHistory() {
    function read(name) {
        try { return JSON.parse(localStorage.getItem(name)); } catch { return null; }
    }
    const beta = read('puppyThinkLess.beta.stats.v24');
    const stable = read('puppyThinkLess.stats.v1');
    const byId = new Map();
    const fields = Object.keys(snapshot({},0));
    for (const source of [stable,beta?.rows]) {
        if (!Array.isArray(source)) continue;
        for (const row of source) {
            if (typeof row?.id !== 'string' || !Number.isFinite(row.duration)) continue;
            byId.set(row.id,Object.fromEntries(fields.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]])));
        }
    }
    const rows = [...byId.values()].sort((a,b)=>b.at-a.at);
    return {rows:rows.slice(0,limit),previous:summarize(rows.slice(limit),beta?.previous || {})};
}

export function historyPanel(root, onDelete, profile, showBattles = () => true) {
    const find = s => root.querySelector(s);
    const list = find('[data-list]');
    const opener = find('[data-history]');
    const clear = find('[data-clear]');
    const note = find('[data-memory]');
    const card = find('#puppy-panel');
    let cache = [];
    let persistent = true;
    let confirmTimer;
    let tab = 'recent';
    let previous = {};

    function read() {
        if (!persistent) return cache;
        try {
            const raw = localStorage.getItem(key);
            const stored = raw === null ? priorHistory() : JSON.parse(raw);
            previous = stored.previous || {};
            const saved = stored.rows || [];
            if (Array.isArray(saved)) cache = saved.filter(x => x && typeof x.id === 'string' && Number.isFinite(x.duration)).slice(0, limit);
        } catch { persistent = false; }
        return cache;
    }
    function disarm() {
        clearTimeout(confirmTimer);
        confirmTimer = null;
        clear.textContent = 'Xóa hết';
    }
    function render() {
        const rows = read();
        disarm();
        opener.textContent = 'Lịch sử · ' + rows.length;
        clear.disabled = !rows.length && !Object.values(previous).some(day => day.count);
        const comparing = tab === 'compare';
        find('[data-recent]').setAttribute('aria-pressed', String(tab === 'recent'));
        find('[data-compare]').setAttribute('aria-pressed', String(comparing));
        const comparable = comparing ? rows.filter(row => row.route) : [];
        note.textContent = comparing && !comparable.length ? 'Chưa có dữ liệu để so sánh. Hãy tạo một phản hồi mới rồi quay lại xem nhé.' :
            comparing ? 'Trong 50 lượt gần nhất chỉ so sánh mẫu từ bản 2.0 trở lên. Thời gian và thinking lấy trung vị của lượt hoàn tất, số trong ngoặc là mẫu hợp lệ. Thinking chỉ tính số liệu thực từ API. Thiếu thẻ, chưa đóng thẻ hoặc bị cắt đều tính là không đạt.' :
            !persistent ? 'Bộ nhớ cục bộ không khả dụng, chỉ giữ bản ghi trong phiên này' :
            rows.length ? '50 lượt gần nhất trên trình duyệt này · Không lưu nội dung chat' : 'Chưa có bản ghi, sẽ tự động lưu sau khi tạo xong';
        list.replaceChildren();
        find('[data-advice]').setAttribute('aria-pressed',String(tab==='advice'));
        if (tab==='advice') {
            note.textContent='Dựa trên 50 lượt tạo gần nhất trên máy này · Chỉ tham khảo, không tự động chuyển';
            return showAdvice(list,rows,profile());
        }
        if (comparing) return renderComparison(list, comparable);
        for (const row of rows) {
            const item = document.createElement('article');
            const date = new Date(row.at);
            const time = date.toLocaleString('vi-VN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
            const line = document.createElement('div');
            line.className = 'line';
            const title = document.createElement('b');
            title.textContent = time + ' · ' + channelName(row);
            const remove = document.createElement('button');
            remove.textContent = 'Xóa';
            remove.setAttribute('aria-label','Xóa bản ghi lúc ' + time);
            remove.onclick = () => {
                write(read().filter(x=>x.id !== row.id));
                onDelete(row.id);
            };
            line.append(title, remove);
            const stat = document.createElement('div');
            const usage = row.thoughts == null && row.fragmentEstimate != null
                ? 'Ước tính từ đoạn trả về ≈ ' + row.fragmentEstimate
                : 'Thinking ' + (row.thoughts ?? '—') + (row.target == null ? '' : ' / ' + row.target);
            stat.textContent = usage + ' tokens · ' + (names[row.mode] || '') + ' · ' + row.status;
            const metrics = document.createElement('small');
            metrics.textContent = 'Suy luận đầu ' + sec(row.reasoningAt) + ' · Chữ đầu ' + sec(row.first) + ' · Tổng ' + sec(row.duration);
            const extra = document.createElement('small');
            const parts = [];
            if (row.family) parts.push(row.family);
            if (row.route) parts.push(routeText(row));
            if (row.mode !== 'observe' && row.protect && row.protection) parts.push(protectionNames[row.protection]);
            if (row.composition) parts.push('Khóa CoT tích hợp');
            if (row.hintMissing) parts.push('Chưa xác nhận prompt');
            if (row.first == null && row.localAt != null) parts.push('ST ra chữ khoảng ' + sec(row.localAt));
            if (row.total != null) parts.push('Tổng xuất ' + row.total + ' tokens');
            if (row.candidates != null) parts.push('Output ứng viên ' + row.candidates + ' tokens');
            const report = fullReport(row, row.status);
            if (report) parts.push('CoT ' + report.amount, ...(report.percent == null ? [] : [report.percent + '%']), report.detail);
            else if (row.protect ?? (row.words > 0)) parts.push('Preset ' + (row.sections > 1 ? 'Tổng ' + row.sections + ' đoạn ' : '') + (row.chars ?? '—') + (row.words ? ' / ' + row.words : '') + ' ký tự' +
                (row.ambiguous ? ' (nhiều thẻ)' : row.chars == null ? ' (chưa nhận diện)' : row.malformed ? ' (lồng thẻ lỗi)' : !row.closed ? ' (chưa đóng)' : row.chars < row.words ? ' (chưa đủ)' : ' (đã đóng)'));
            extra.textContent = parts.join(' · ');
            const delivery = document.createElement('small');
            delivery.textContent = 'Header ' + measured(row.headersAt) + ' · Gói đầu ' + measured(row.packetAt) + ' · Hiển thị ' + measured(row.displayAt);
            item.append(line,stat,metrics);
            if (row.route) item.append(delivery);
            item.append(extra);
            const route = routeSummary(row);
            if (route) {
                const note = document.createElement('small');
                if (route.warning) note.className = 'pt-route-warning';
                note.textContent = route.title + ' · ' + route.detail;
                item.append(note);
            }
            const copy = document.createElement('button');
            copy.textContent = 'Sao chép chẩn đoán';
            copy.onclick = () => copyDiagnosis(copy,row);
            const actions = document.createElement('div');
            actions.className = 'line';
            actions.append(copy);
            item.append(actions);
            if (showBattles()) {
                const open = document.createElement('button');
                open.type = 'button';
                open.textContent = 'Xem chiến báo';
                open.setAttribute('aria-expanded','false');
                const battle = document.createElement('section');
                battle.className = 'pt-battle';
                battle.hidden = true;
                open.onclick = () => {
                    const expand = battle.hidden;
                    renderBattle(battle, expand ? row : null);
                    open.textContent = expand ? 'Ẩn chiến báo' : 'Xem chiến báo';
                    open.setAttribute('aria-expanded', String(expand));
                    if (expand) battle.scrollIntoView({block:'nearest'});
                };
                actions.prepend(open);
                item.append(battle);
            }
            list.append(item);
        }
    }
    function write(rows, clearAll = false) {
        cache = rows.slice(0, limit);
        previous = clearAll ? {} : summarize(rows.slice(limit),previous);
        try {
            // An empty release history must not import older rows again on reload.
            localStorage.setItem(key, JSON.stringify({rows:cache,previous}));
        } catch { persistent = false; }
        render();
    }
    function show(open) {
        find('main').hidden = open;
        find('[data-archive]').hidden = !open;
        if (open) render();
        else disarm();
        card.scrollTop = 0;
    }
    opener.onclick = () => { tab = 'recent'; show(true); };
    find('[data-recent]').onclick = () => { tab = 'recent'; render(); };
    find('[data-compare]').onclick = () => { tab = 'compare'; render(); };
    find('[data-advice]').onclick = () => { tab='advice'; render(); };
    find('[data-back]').onclick = () => show(false);
    clear.onclick = () => {
        if (confirmTimer) {
            write([],true);
            onDelete(null);
        } else {
            clear.textContent = 'Bấm lại để xóa hết';
            confirmTimer = setTimeout(disarm, 4000);
        }
    };
    window.addEventListener('storage', event => { if (event.key === key || !event.key) render(); });
    render();
    return row => write([row,...read().filter(x => x.id !== row.id)].sort((a,b)=>b.at-a.at));
}
