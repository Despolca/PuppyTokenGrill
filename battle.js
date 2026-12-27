import { routeSnapshot, routeSummary } from './model-route.js?v=2.9.0';

// A record already has a random ID. Reuse it to vary the copy without
// storing a second history, chat content, or a generated summary.
function choose(row, choices) {
    let seed = 0;
    for (const c of String(row.id ?? row.at ?? '')) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
    return choices[seed % choices.length];
}

const valid = n => Number.isFinite(n) && n >= 0;
const count = n => valid(n) && Number.isInteger(n);
const seconds = n => n < 0.01 ? 'dưới 0.01 giây' : Number(n.toFixed(2)) + ' giây';
const puppies = Array.from({length:8}, (_,i) => new URL('./battle-dogs/dog-' + (i + 1) + '.webp?v=full', import.meta.url).href);

// Headers are only a timing clue. Never classify from total duration alone.
function timing(row) {
    const {headersAt:headers, first} = row;
    if (!row.stream || !valid(first)) {
        if (valid(row.localAt)) return {text:'SillyTavern chờ khoảng ' + seconds(row.localAt) + ' mới ra chữ. '};
        if (!valid(row.duration)) return {text:''};
        const elapsed = seconds(row.duration);
        return {text:choose(row, [
            'Lượt này cún con chờ cùng bạn mất ' + elapsed + '. ', 'Bấm giờ tính thử, lượt này hết ' + elapsed + '. ',
            'Chuyến này tốn ' + elapsed + '. ', 'Lượt này từ đầu tới cuối mất ' + elapsed + '. ',
            'Đồng hồ lượt này ghi nhận ' + elapsed + '. ',
        ])};
    }
    const delay = seconds(first);
    if (!valid(headers) || headers > first) return {text:'Chờ mất ' + delay + ' mới nhận được chính văn. '};
    const gap = first - headers;
    if (headers >= 30 && headers >= first * 0.75) {
        const wait = seconds(headers);
        const start = choose(row, [
            'Canh cùng bạn suốt ' + wait + ', nghi là đụng phải PVP',
            'Ván này nghi là đánh PVP mất ' + wait,
            'Khúc đầu chờ ' + wait + ', cứ như đang đánh PVP vậy',
            'Bấm giờ tính thử, ván này nghi là đánh PVP suốt ' + wait,
            'Lượt này nghi đụng phải PVP, chờ ' + wait + ' mới có hồi âm',
        ]);
        const after = gap < 0.01 ? ', rồi chính văn ùa ra ngay lập tức! '
            : gap <= 2 ? ', ngay sau đó chỉ mất ' + seconds(gap) + ' là ra chữ rồi! '
            : ', sau đó chờ thêm ' + seconds(gap) + ' mới ra chữ. ';
        return {longWait:true, text:start + after};
    }
    if (first <= 5) return {fast:true, text:choose(row, [
        'Không thấy dấu hiệu PVP rõ rệt, ' + delay + ' là ra chữ rồi! ',
        'Ván này không giống PVP đâu, mới qua ' + delay + ' chính văn đã tới! ',
        'Chỉ chờ ' + delay + ' là ra chữ, không thấy dấu hiệu PVP rõ rệt. ',
        'Lần này chẳng phải chờ mấy, ' + delay + ' đã ra chữ, xem ra không đụng PVP! ',
        'Lượt này không giống PVP, chính văn chạy nhanh ghê, ' + delay + ' đã tới nơi! ',
    ])};
    return {text:choose(row, [
        'Không thấy PVP rõ rệt, chờ ' + delay + ' mới ra chữ. ',
        'Lượt này không giống PVP, chờ ' + delay + ' mới nhận được chính văn. ',
        'Chờ cùng bạn ' + delay + ' mới ra chữ, không thấy PVP rõ rệt. ',
        'Chính văn tới ở mốc ' + delay + ', ván này không giống PVP. ',
        'Lượt này không thấy PVP rõ, sau ' + delay + ' là ra chữ. ',
    ])};
}

function preset(row) {
    if (!row.protect) return {};
    if (row.ambiguous || row.malformed) return {text:'Thẻ preset hơi rối nên cún con không đếm chuẩn được. '};
    if (!count(row.chars)) return {text:'Lần này không tìm thấy thẻ CoT của preset. '};
    if (!row.closed) return {text:'CoT của preset bị thiếu thẻ đóng. '};
    if (!row.chars) return {text:'Trong CoT của preset chẳng có chữ nào cả. '};
    if (!count(row.words) || !row.words) return {text:'CoT của preset viết được ' + row.chars + ' ký tự. '};
    if (row.chars < row.words) {
        const wrote = row.chars + ' ký tự';
        const short = (row.words - row.chars) + ' ký tự';
        return {short:true, text:choose(row, [
            'CoT của preset mới viết ' + wrote + ', còn thiếu ' + short + '. ',
            'Đếm kỹ rồi nhé, CoT của preset viết được ' + wrote + ', thiếu ' + short + ' nữa mới đạt. ',
            'CoT của preset viết ' + wrote + ', thêm ' + short + ' nữa là đủ rồi. ',
            'CoT của preset dừng bút hơi sớm, mới được ' + wrote + ', còn thiếu ' + short + '. ',
            'CoT của preset còn thiếu ' + short + ', lượt này viết được ' + wrote + '. ',
        ])};
    }
    return {met:true, text:'CoT của preset viết đủ rồi nè! '};
}

function usage(row, met) {
    const {thoughts,target} = row;
    if (!count(thoughts)) return choose(row, [
        'API không báo thinking tokens nên cún con không rõ có ép được native không. ',
        'Cún con không nhận được thinking tokens, chưa biết có giữ được native không. ',
        'Cún con không thấy số liệu Native Thinking, ván này tạm chưa tính thắng thua nhé. ',
        'Native nghĩ bao nhiêu, lần này API chẳng chịu nói cho cún con biết. ',
        'Lần này API không trả về thinking tokens nên cún con chưa đánh giá được hiệu quả ép. ',
    ]);
    if (thoughts === 0) return choose(row, [
        'Cún con báo tin vui, Native Thinking đúng 0 tokens! ', 'Native Thinking bằng 0, cún con vẫy đuôi tít mù! ', 'Ván này Native Thinking 0 tokens! ',
        'Cún con kiểm tra rồi, Native Thinking bằng 0! ', 'Native Thinking bằng 0, hôm nay cún con sung sức ghê! ',
    ]);
    const used = thoughts + ' tokens';
    if (!count(target)) return 'Cún con ghi lại rồi, Native Thinking tốn ' + used + '. ';
    if (met) return choose(row, [
        'Native Thinking dùng ' + used + ', ép gọn gàng luôn! ',
        'Native dùng ' + used + ', không vượt mục tiêu! ',
        'Cún con giữ vững mục tiêu rồi, Native Thinking dùng ' + used + '. ',
        'Native Thinking ' + used + ', ván này đạt chuẩn rồi! ',
        'Lần này native dùng ' + used + ', nằm gọn trong mục tiêu! ',
    ]);
    const over = (thoughts - target) + ' tokens';
    return choose(row, [
        'Không ép nổi native rồi, tốn ' + used + ', vượt mục tiêu ' + over + '. ',
        'Ván này giữ không nổi, native dùng ' + used + ', lố mục tiêu ' + over + '. ',
        'Native nghĩ hết ' + used + ', vượt mục tiêu ' + over + '. ',
        'Cún con cản không kịp, native dùng ' + used + ', nhiều hơn mục tiêu ' + over + '. ',
        'Native Thinking dùng ' + used + ', vượt mục tiêu ' + over + '. Lần này giữ không nổi rồi. ',
    ]);
}

function warning(row) {
    const {requested,first,change,last} = routeSnapshot(row.modelRoute);
    const label = change ? 'model API trả về đã đổi từ ' + first + ' thành ' + change +
        (last !== change ? ', sau đó lại đổi thành ' + last : '')
        : 'yêu cầu là ' + requested + ', nhưng API lại trả về ' + last;
    return choose(row, [
        'Khoan đã, cún con phát hiện ', 'Cún con đối chiếu thử thì thấy ', 'Cún con báo cáo tình hình nè, ', 'Cún con liếc qua thấy ', 'Lượt này cún con phát hiện ',
    ]) + label + '. ' + (['Hoàn tất','已完成'].includes(row.status) ? '' : 'Phản hồi chưa kết thúc bình thường, ') + 'Ván này tạm không chấm điểm nhé.';
}

export function battleReport(row) {
    if (!row) return null;
    const when = timing(row);
    const route = routeSummary(row);
    if (route?.warning) return {title:route.title, text:warning(row) + when.text};
    if (!['Hoàn tất','已完成'].includes(row.status)) {
        const why = ['Đạt giới hạn xuất','达到输出上限'].includes(row.status) ? 'Chạm giới hạn xuất rồi, chính văn có thể chưa viết xong. '
            : ['Đã dừng','已停止'].includes(row.status) ? 'Lượt này dừng sớm rồi. '
            : ['Nội dung bị lọc','内容被过滤'].includes(row.status) ? 'Nội dung lượt này bị lọc rồi. '
            : row.status?.startsWith?.('HTTP ') || ['Lỗi API','接口报错'].includes(row.status) ? 'API báo lỗi rồi. '
            : 'Lượt này chưa thu đủ dữ liệu. ';
        return {title:'Tạm chưa chấm',text:why + when.text};
    }
    const {thoughts,target} = row;
    const known = count(thoughts);
    const met = known && count(target) && thoughts <= target;
    const story = preset(row);
    if (met && story.met) {
        const result = thoughts === 0 ? 'Native Thinking bị chặn sạch (0 tokens)' : 'Native Thinking dùng ' + thoughts + ' tokens, không vượt mục tiêu';
        return {title:'Đạt chuẩn kép', text:when.text + result + choose(row, [
            ', CoT của preset cũng viết đủ luôn! Cún con xin thưởng thêm đùi gà nhé!',
            ', CoT của preset cũng đạt chuẩn rồi! Ván này xứng đáng vẫy đuôi khen ngợi.',
            ', CoT của preset cũng đủ chữ rồi! Cún con chạy tới báo tin vui nè.',
            ', CoT của preset cũng đủ độ dài. Gom trọn cả hai mục tiêu luôn!',
            ', CoT của preset viết quá chuẩn. Ván này cún con được thưởng hai bông hoa bé ngoan không?',
        ])};
    }
    const over = known && count(target) && !met;
    const title = !known ? 'Chưa rõ usage' : over ? 'Cún đã cố hết sức'
        : story.short ? 'Preset chưa đủ lực' : when.longWait ? 'Sống sót qua PVP' : when.fast ? 'Ra chữ siêu tốc'
        : thoughts === 0 ? 'Native 0 Thinking' : met ? 'Ép Native thành công' : 'Tổng kết lượt này';
    const closing = over && !story.short ? 'Ván sau phục thù!' : '';
    const outcome = story.short && thoughts === 0 ? 'Native Thinking bằng 0. ' : usage(row,met);
    return {title,text:when.text + outcome + (story.text || '') + closing};
}

export function renderBattle(box, row) {
    const report = battleReport(row);
    box.replaceChildren();
    box.hidden = !report;
    if (!report) return;
    const header = document.createElement('div');
    header.className = 'line';
    const title = document.createElement('b');
    title.textContent = 'Chiến báo của cún';
    const badge = document.createElement('span');
    badge.textContent = report.title;
    const puppy = document.createElement('img');
    puppy.className = 'pt-battle-puppy';
    puppy.src = puppies[choose(row, puppies.map((_,i)=>i))];
    puppy.alt = '';
    puppy.setAttribute('aria-hidden','true');
    const text = document.createElement('p');
    text.textContent = report.text;
    header.append(title,badge,puppy);
    box.append(header,text);
}
