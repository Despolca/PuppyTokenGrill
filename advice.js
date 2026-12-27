import { channelName, groups, routes, time } from './insights.js?v=2.8.2';

export function advise(rows,profile) {
    if (!profile?.id) return [];
    const recent = rows.filter(r=>r.mode!=='observe' && r.profileId===profile.id && r.protect && r.words>0 && r.route && r.route!=='skip' &&
        !r.hintMissing && ['Hoàn tất','Đạt giới hạn xuất','已完成','达到输出上限'].includes(r.status));
    const last = recent[0];
    if (!last) return [];
    const matched = recent.filter(r=>r.words===last.words && r.stream===last.stream && r.tagId===last.tagId);
    return groups(matched.map(r=>r.ambiguous ? {...r,closed:false} : r))
        .filter(g=>g.firstN>=3 && g.pass>0)
        .sort((a,b)=>b.pass/b.checked-a.pass/a.checked || a.first-b.first);
}

export function channels(rows) {
    const map = new Map();
    for (const row of rows) {
        if (!row.channelId) continue;
        const key=row.channelId;
        if (!map.has(key)) map.set(key,{key,vertex:row.vertex,openai:row.openai,openrouter:row.openrouter,routes:new Map(),count:0,ok:0,stream:0,thoughts:0,usage:0});
        const entry=map.get(key);
        entry.count++;
        const route=row.route;
        const record=entry.routes.get(route) || {sent:0,ok:0,forwarded:0};
        record.sent++;
        if (row.forwarded) record.forwarded++;
        entry.routes.set(route,record);
        if (!['Hoàn tất','已完成'].includes(row.status)) continue;
        entry.ok++; record.ok++;
        if (row.stream && Number.isFinite(row.packetAt)) entry.stream++;
        if (Number.isFinite(row.thoughts)) entry.thoughts++;
        if (Number.isFinite(row.total) || Number.isFinite(row.candidates)) entry.usage++;
    }
    return [...map.values()];
}

export function showAdvice(box,rows,profile) {
    function card(title,...lines) {
        const article=document.createElement('article');
        for (const [i,line] of [title,...lines].entries()) {
            const node=document.createElement(i?'small':'b');
            node.textContent=line;
            article.append(node);
        }
        box.append(article);
    }
    const picks=advise(rows,profile);
    if (!profile?.id) {
        card('Gợi ý thông minh · Chưa có cấu hình để so sánh','Hãy chọn model và preset trước, bản ghi sẽ được gom nhóm theo cấu hình.');
    } else {
        const rule='So sánh cùng kênh, model và preset theo mục tiêu độ dài, thiết lập thẻ và chế độ streaming gần nhất. Mỗi nhóm cần ít nhất 3 lượt hoàn tất có đo chữ đầu và ít nhất 1 lượt đạt chuẩn.';
        if (picks.length<2) card('Gợi ý thông minh · Cần thêm mẫu',rule,'Hiện có '+picks.length+' nhóm khả dụng, cần tối thiểu 2 nhóm.');
        else {
            const [a,b]=picks;
            const tie=a.pass*b.checked===b.pass*a.checked && a.first===b.first;
            card(tie?'Gợi ý thông minh · Hai nhóm ngang nhau':'Gợi ý thông minh · Nên thử trước',...a.name.split('\n'),
                'Mục hiển thị đạt '+a.pass+'/'+a.checked+' · Trung vị chữ đầu '+time(a.first)+' ('+a.firstN+' lần)',
                'Nhóm còn lại · '+b.name.replace('\n',' · '),'Đạt '+b.pass+'/'+b.checked+' · Trung vị chữ đầu '+time(b.first)+' ('+b.firstN+' lần)',
                'Ưu tiên so tỷ lệ đạt chuẩn, sau đó mới xét thời gian ra chữ đầu. Chưa đóng thẻ hoặc bị cắt cụt tính là không đạt. '+rule);
        }
    }
    const logs=channels(rows);
    card('Nhật ký tương thích API',logs.length?'"Đã ghi" nghĩa là frontend đã đặt mức suy luận. "Xác nhận chuyển tiếp" nghĩa là backend SillyTavern đã gửi mức này đi; phía upstream có áp dụng hay không vẫn cần xem usage thực tế.':'Đang chờ yêu cầu mới, bản ghi cũ không tự suy đoán kênh.');
    for (const c of logs.sort((a,b)=>Number(b.key===profile?.channelId)-Number(a.key===profile?.channelId))) {
        const title=channelName(c)+' · '+c.key.slice(-5)+(profile?.channelId===c.key?' · Hiện tại':'');
        card(title,'Yêu cầu '+c.count+' lần · Hoàn tất '+c.ok+' lần',
            ...[...c.routes].map(([route,g])=>(routes[route] || 'Chưa rõ')+(['standard','google','vertex','openrouter','openai'].includes(route)?' đã ghi ':' ')+g.sent+' lần · Hoàn tất '+g.ok+' lần'+(g.forwarded?' · Xác nhận chuyển tiếp '+g.forwarded+' lần':'')),
            'Trong các mẫu hoàn tất: nhận dữ liệu streaming '+c.stream+' lần, usage xuất '+c.usage+' lần, mục thinking riêng '+c.thoughts+' lần.');
    }
}
