import { album, collection, commemorations } from './album.js?v=2.8.2';
import { keepsake } from './keepsake.js?v=2.8.2';
import { identity, breakdown, period, stats, dayKey, validateBackup } from './journal.js?v=2.8.2';

import { mountSync } from './auto-sync.js?v=2.9.4';
import { sources, scanHistory, milestones } from './backfill.js?v=2.9.4';

const num = n => n.toLocaleString('vi-VN');
const mmdd = day => Number(day.slice(8))+'/'+Number(day.slice(5,7));
const modes = {day:'Ngày',week:'Tuần',month:'Tháng',year:'Năm'};
const weekdays = ['T2','T3','T4','T5','T6','T7','CN'];
function duration(ms) {
    const minutes = Math.floor(ms/60000);
    if (!minutes) return ms ? 'Dưới 1 phút' : '0 phút';
    return (minutes >= 60 ? Math.floor(minutes/60)+' giờ ' : '') + minutes%60+' phút';
}
function el(tag,cls,text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}
function button(label,fn,cls) {
    const b = el('button',cls,label);
    b.type = 'button';
    b.onclick = fn;
    return b;
}

function directory(ctx) {
    const people = new Map();
    for (const c of ctx.characters || []) {
        if (c?.avatar) people.set(identity(false,c.avatar),{name:c.name,avatar:c.avatar});
    }
    for (const g of ctx.groups || []) {
        if (g?.id != null) people.set(identity(true,g.id),{name:g.name,group:true});
    }
    return id => people.get(id) || {name:'Chưa liên kết · '+id.slice(-4),group:id.startsWith('g')};
}
function portrait(person,ctx) {
    const circle = el('span','jr-avatar',person.group ? 'N' : [...(person.name || '?')][0]);
    if (person.avatar && ctx.getThumbnailUrl) {
        const img = el('img');
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        img.src = ctx.getThumbnailUrl('avatar',person.avatar);
        circle.append(img);
    }
    return circle;
}
function chart(mode,range,totals,go) {
    const box = el('div','jr-chart '+mode);
    const values = mode === 'day' ? totals.hours : range.days.map(d=>totals.byDay.get(d) || 0);
    const max = Math.max(1,...values);
    if (mode === 'month') {
        weekdays.forEach(label=>box.append(el('span','',label)));
        for (let n=0;n<(range.start.getDay()+6)%7;n++) box.append(el('span'));
    }
    values.forEach((ms,i)=>{
        if (mode === 'day') {
            const bar = el('i');
            bar.style.height = (ms ? 5+ms/max*95 : 3)+'%';
            bar.title = i+'h · '+duration(ms);
            box.append(bar);
            return;
        }
        const day = range.days[i];
        const label = mode === 'month' ? Number(day.slice(8)) : weekdays[i];
        const cell = button(label,()=>go(day));
        cell.disabled = day > dayKey(new Date());
        cell.title = mmdd(day)+' · '+duration(ms);
        cell.setAttribute('aria-label',cell.title);
        if (mode === 'month') {
            cell.dataset.intensity = Math.ceil(ms/max*4);
            if (day === dayKey(new Date())) cell.setAttribute('aria-current','date');
        } else {
            const bar = el('i');
            bar.style.height = (3+ms/max*46)+'px';
            cell.prepend(bar);
        }
        box.append(cell);
    });
    return box;
}

function backup(rows) {
    const file = new Blob([JSON.stringify({format:'puppy-journal-1',rows})],{type:'application/json'});
    const link = el('a');
    link.href = URL.createObjectURL(file);
    link.download = 'Puppy-'+dayKey(new Date())+'.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

export function mountJournal(root,activity,context,namespace) {
    const find = s => root.querySelector(s);
    const page = find('[data-journal]');
    const card = find('#puppy-panel');
    const content = find('[data-journal-body]');
    const back = find('[data-journal-back]');
    const gear = find('[data-journal-gear]');
    let mode = 'day', date = new Date(), selected, manage = false, source, scroll, seq = 0;
    const ui = {el,button,duration};
    const clock = activity.clock;
    let view = '', role, prefs = {};
    const key = 'puppy.album.'+namespace;
    try { prefs = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
    const save = ()=>{ try {localStorage.setItem(key,JSON.stringify(prefs));} catch { content.append(el('small','','Bộ nhớ cục bộ không đủ, chưa lưu được tùy chọn.')); } };
    const open = (page,id)=>{ view=page; role=id; render(); };
    function extras(rows,lookup,ctx) {
        const data = collection(rows);
        if (view==='album') return album(content,data,prefs,save,ui);
        const reminders = new Map();
        if (prefs.remind!==false) {
            const people = selected ? data.people.filter(p=>p.id===selected) : data.people;
            for (const [id,text] of commemorations(people,prefs)) {
                if (!reminders.has(id)) reminders.set(id,[]);
                reminders.get(id).push(text);
            }
        }
        if (view==='card' && data.people.some(p=>p.id===role)) {
            const notices = reminders.get(role);
            if (notices) content.append(el('div','jr-note','♡ '+notices.join(' · ')));
            keepsake(content,lookup(role),data.people.find(p=>p.id===role),rows,ctx,prefs,save,ui);
            if (notices?.includes('Tích lũy đạt 1 triệu ký tự')) {
                (prefs.million ??= {})[role]=true;
                save();
            }
        } else if (view) {
            if (!data.people.length) content.append(el('small','','Sau khi gửi hoặc nhận tin nhắn đầu tiên, bạn có thể tạo thẻ kỷ niệm.'));
            const highlights = el('section','jr-highlights');
            if (reminders.size) {
                highlights.append(el('h4','','♡ Nhắc ngày kỷ niệm'));
                content.append(highlights);
            }
            const priority = p => {
                const notes = reminders.get(p.id);
                if (!notes) return 2;
                return notes.some(text=>text!=='Tích lũy đạt 1 triệu ký tự') ? 0 : 1;
            };
            for (const p of data.people.sort((a,b)=>priority(a)-priority(b) || b.days-a.days)) {
                const who = lookup(p.id);
                const notices = reminders.get(p.id);
                const row = button('',()=>open('card',p.id),'jr-role');
                const detail=el('div','jr-name',who.name);
                if (notices) detail.append(el('small','jr-occasion',notices.join(' · ')));
                detail.append(el('small','',p.days+' ngày có tin · '+num(p.chars)+' ký tự'));
                row.append(portrait(who,ctx),detail,el('span','','›'));
                (notices ? highlights : content).append(row);
            }
        } else {
            const tools = el('div','jr-tools jr-links');
            const earned = data.badges.filter(b=>b.earned);
            const pin = earned.find(b=>b.id===prefs.pin);
            const award = button('Thành tựu · '+earned.length,()=>open('album'));
            if (pin) award.append(el('small','',pin.icon+' '+pin.name));
            const direct = selected && data.people.some(p=>p.id===selected);
            const book = button(direct?'Tạo thẻ kỷ niệm':'Sổ kỷ niệm',()=>direct?open('card',selected):open('people'));
            if (reminders.size) {
                const count = el('span','jr-count',reminders.size);
                count.setAttribute('aria-hidden','true');
                book.setAttribute('aria-label',book.textContent+', '+reminders.size+' người bạn có nhắc kỷ niệm');
                book.append(count);
            }
            tools.append(award,book);
            content.append(tools);
        }
    }
    function timingSettings(box) {
        const options = el('details','jr-clock');
        const summary = el('summary');
        const temp = {...clock.value};
        const modes = {stay:'Mở trang chat',active:'Đang tương tác'};
        const updateTitle = () => { summary.textContent = 'Đếm giờ đồng hành · '+modes[clock.value.mode]; };
        updateTitle();
        const choices = el('div','nums archive-tabs');
        choices.setAttribute('role','group');
        choices.setAttribute('aria-label','Cách đếm thời gian đồng hành');
        const help = el('small');
        let idle;
        function select(mode) {
            temp.mode = mode;
            for (const btn of choices.children) btn.setAttribute('aria-pressed',String(btn.dataset.clockMode===mode));
            idle.hidden = mode==='stay';
            help.textContent = mode==='stay' ? 'Cứ ở trang chat là tính giờ, đọc phản hồi dài không cần cuộn màn hình.'
                : 'Tạm dừng khi quá giới hạn rảnh tay, thao tác lại sẽ tiếp tục. Lúc chờ AI tạo phản hồi vẫn tính giờ.';
        }
        for (const [key,title] of Object.entries(modes)) {
            const btn = button(title,()=>select(key));
            btn.dataset.clockMode = key;
            choices.append(btn);
        }
        options.append(summary,choices,help);
        for (const [k,name,lower,upper] of [['idle','Giới hạn rảnh tay · phút',1,60],['gap','Khoảng cách tin cũ · phút',1,60],['reading','Tốc độ đọc ước tính · ký tự/phút',0,3000]]) {
            const input = el('input'), label = el('label','line',name);
            if (k==='idle') idle = label;
            input.type='number'; input.min=lower; input.max=upper; input.value=temp[k];
            input.onchange=()=>{
                temp[k]=Math.max(lower,Math.min(upper,Math.round(input.valueAsNumber)||0));
                input.value=temp[k];
            };
            label.append(input); options.append(label);
        }
        select(temp.mode);
        const note = el('small','','Chỉ ước tính bổ sung thời gian trước khi bật đếm giờ. Nhập 0 để tắt tốc độ đọc, phản hồi từ 500 ký tự ước tính tối đa 10 phút.');
        note.setAttribute('role','status');
        options.append(note,button('Lưu cài đặt giờ',()=>{
            try {
                const resync = temp.gap!==clock.value.gap || temp.reading!==clock.value.reading;
                clock.save(temp);
                updateTitle();
                if (resync) sync.changed();
                note.textContent = 'Đã lưu, có hiệu lực khi quay lại chat.'+(resync?' Ước tính lịch sử sẽ cập nhật ở lần đồng bộ hoặc nhập tiếp theo.':'');
            }
            catch {note.textContent='Lưu tùy chọn cục bộ thất bại.';}
        }));
        const reminder = el('label','switch','Nhắc ngày kỷ niệm trong báo cáo'), check = el('input');
        check.type='checkbox'; check.checked=prefs.remind!==false;
        check.onchange=()=>{prefs.remind=check.checked;save();};
        reminder.append(check); box.append(reminder,options);
    }
    let scanning = false;
    let scan, invite = false;
    const sync = mountSync(context,activity,namespace,(message,refresh)=>{
        const status = find('[data-sync-status]');
        if (status) status.textContent = message;
        if (refresh && !page.hidden && !manage && !view && !scanning) render();
    });
    function syncInfo() {
        const status = el('small','jr-sync-status',sync.status);
        status.dataset.syncStatus = '';
        status.setAttribute('role','status');
        return status;
    }
    function offer() {
        const box = el('div','jr-offer');
        box.append(el('b','','Tự động đồng bộ thống kê lịch sử?'),
            el('small','','Khi bật, cún con sẽ tranh thủ lúc rảnh để đọc hồ sơ của mọi nhân vật và nhóm chat, gồm cả hôm nay. Chỉ lưu số liệu thống kê và chỉ mục cục bộ, không lưu nội dung chat.'));
        const actions = el('div','jr-tools');
        for (const [name,value] of [['Chưa bật',false],['Bật đồng bộ',true]]) {
            actions.append(button(name,()=>{invite=false; sync.set(value); render();}));
        }
        box.append(actions);
        return box;
    }
    function stopScan() {
        scan?.abort();
        scan = null;
        sync.hold(false);
    }
    function showScan(ctx) {
        sync.hold(true);
        const entries = sources(ctx);
        const box = el('div','jr-options jr-scan');
        const subtitle = el('small','','Bổ sung tin nhắn đến hiện tại. Chỉ ước tính thời gian trước khi bật đếm giờ, khung giờ trùng chỉ tính một lần.');
        const target = el('div','jr-target');
        const search = el('input');
        search.type = 'search';
        search.placeholder = 'Tìm nhân vật hoặc nhóm chat';
        search.setAttribute('aria-label',search.placeholder);
        const list = el('div','jr-sources');
        const all = button('Tất cả nhân vật & nhóm',()=>choose(null));
        const launch = button('Bắt đầu quét',run,'jr-primary');
        const dismiss = button('Về cài đặt',leave);
        const progress = el('div','jr-notice');
        progress.hidden = true;
        progress.setAttribute('role','status');
        const rule = el('small','','Chỉ tính các tin đang giữ lại, bỏ qua lời mở đầu và các bản swipe khác. Hai tin cách nhau quá '+clock.value.gap+' phút không tính thời gian đồng hành. Không gọi model hay lưu nội dung chat.');
        const controls = el('div','jr-tools');
        controls.append(launch,dismiss);
        let choice = entries.find(x=>x.id === selected);
        function choose(person) {
            choice = person;
            target.textContent = 'Phạm vi · '+(person ? person.name : 'Tất cả '+entries.length+' nhân vật & nhóm');
            all.setAttribute('aria-pressed',String(!person));
            for (const b of list.children) b.setAttribute('aria-pressed',String(b.dataset.owner === person?.id));
        }
        function results() {
            list.replaceChildren();
            const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
            const rawFilter = search.value.trim().normalize('NFC').toLowerCase();
            const foldedFilter = fold(search.value.trim());
            const accentSensitive = rawFilter !== foldedFilter;
            const matches = entries.filter(item => {
                const name = item.name.normalize('NFC').toLowerCase();
                return accentSensitive ? name.includes(rawFilter) : fold(item.name).includes(foldedFilter);
            });
            for (const item of matches) {
                const b = button('',()=>choose(item));
                b.dataset.owner = item.id;
                b.append(portrait(item,ctx),el('span','',(item.group?'Nhóm · ':'')+item.name));
                list.append(b);
            }
            if (!matches.length) list.append(el('small','','Không có nhân vật hay nhóm nào khớp.'));
            choose(choice);
        }
        search.oninput = results;
        results();
        launch.disabled = !entries.length;
        box.append(el('h4','','Nhập thống kê lịch sử chat'),subtitle,all,search,list,target,rule,progress,controls);
        content.append(box);
        async function run() {
            const turn = seq;
            const job = scan = new AbortController();
            const chosen = choice ? [choice] : entries;
            for (const n of [search,list,all,rule,launch]) n.hidden = true;
            progress.hidden = false;
            dismiss.textContent = 'Hủy quét';
            dismiss.onclick = () => job.abort();
            try {
                const {rows,info,saved} = await sync.exclusive(job.signal,async()=>{
                    const result = await scanHistory(ctx,chosen,job.signal,text=>progress.textContent=text,{...clock.value});
                    job.signal.throwIfAborted();
                    dismiss.disabled = true;
                    progress.textContent = 'Đang lưu thống kê...';
                    await sync.invalidate(chosen);
                    job.signal.throwIfAborted();
                    const saved = result.rows.length ? await activity.backfill(result.rows,job.signal) : [];
                    return {...result,saved};
                });
                if (seq !== turn) return;
                const latest = saved.reduce((key,r)=>r.day>key ? r.day : key,'');
                const people = new Set(saved.map(r=>r.id)).size;
                const days = new Set(saved.map(r=>r.day)).size;
                const messages = saved.reduce((n,r)=>n+r.sent+r.replies,0);
                const lines = [saved.length ? 'Đã cập nhật '+people+' nhân vật/nhóm · '+days+' ngày · '+num(messages)+' tin nhắn' : 'Không có dữ liệu lịch sử mới để bổ sung.'];
                if (latest) lines.push(saved.reduce((key,r)=>r.day<key ? r.day : key,latest)+' đến '+latest);
                if (rows.length > saved.length) lines.push('Bỏ qua '+(rows.length-saved.length)+' bản ghi ngày không cần bổ sung');
                if (info.duplicates) lines.push('Đã lọc trùng '+num(info.duplicates)+' tin nhắn');
                if (info.invalid) lines.push('Không rõ ngày '+info.invalid+' tin');
                if (info.empty) lines.push('Không tìm thấy hồ sơ '+info.empty+' mục');
                if (info.failed) lines.push('Đọc lỗi '+info.failed+' nhân vật/nhóm, thống kê cũ vẫn được giữ');
                progress.textContent = lines.join('\n');
                if (latest) {
                    launch.hidden = false;
                    launch.textContent = 'Xem báo cáo tháng';
                    launch.onclick = ()=>{
                        selected = choice?.id || null;
                        date = new Date(latest+'T12:00:00');
                        mode = 'month';
                        sync.hold(false);
                        scanning = manage = false;
                        render();
                    };
                }
            } catch {
                progress.textContent = job.signal.aborted ? 'Đã hủy, chưa ghi thống kê.' : 'Nhập thất bại, thống kê cũ vẫn được giữ nguyên.';
            } finally {
                if (scan === job) scan = null;
                dismiss.disabled = false;
                dismiss.textContent = 'Về cài đặt';
                dismiss.onclick = leave;
            }
        }
    }

    function showOptions(lookup) {
        const box = el('div','jr-options');
        const label = el('label','switch','Ghi thống kê trò chuyện');
        const toggle = el('input');
        toggle.type = 'checkbox';
        toggle.checked = activity.enabled;
        toggle.onchange = () => { activity.enable(toggle.checked); sync.changed(); render(); };
        label.append(toggle);
        box.append(label,el('small','','Thống kê theo ngày trên máy. Đổi nhân vật sẽ tính giờ riêng, tự tạm dừng khi ẩn tab, khóa màn hình hoặc mở báo cáo.'));
        box.append(el('small','','Thống kê chỉ lưu trên máy này. Bản sao lưu chứa ID nhân vật, khung giờ hoạt động và số liệu, không chứa nội dung chat, ảnh đại diện hay tên nhân vật.'));
        const auto = el('label','switch','Tự động đồng bộ thống kê lịch sử');
        const autoToggle = el('input');
        autoToggle.type = 'checkbox';
        autoToggle.setAttribute('role','switch');
        autoToggle.checked = sync.enabled;
        autoToggle.onchange = ()=>{ invite=false; sync.set(autoToggle.checked); render(); };
        auto.append(autoToggle);
        box.append(auto,el('small','','Kiểm tra mọi hồ sơ khi khởi động, ưu tiên đồng bộ nhân vật hiện tại khi chuyển chat. Tự tạm dừng khi AI đang tạo; tắt đi sẽ xóa chỉ mục đồng bộ cục bộ nhưng vẫn giữ báo cáo.'),syncInfo());
        timingSettings(box);
        box.append(button('Nhập thống kê lịch sử chat  ›',()=>{ scanning=true;render(); },'jr-import'));
        const note = el('small');
        note.setAttribute('role','status');
        const ask = (question,change) => {
            note.replaceChildren(question+(sync.enabled ? ' Đồng thời sẽ tắt tự động đồng bộ để tránh tự nhập lại.' : ''));
            const confirm = button('Xác nhận',async()=>{
                confirm.disabled = true;
                try {
                    if (sync.enabled) sync.set(false);
                    await sync.exclusive(undefined,()=>activity.manage(change));
                    selected = null;
                    render();
                } catch { note.textContent = 'Không lưu được thay đổi, vui lòng kiểm tra bộ nhớ trình duyệt.'; }
            });
            note.append(el('br'),confirm,button('Hủy',()=>note.replaceChildren()));
        };
        const file = el('input');
        file.hidden = true;
        file.type = 'file';
        file.accept = '.json,application/json';
        file.onchange = async()=>{
            const data = file.files?.[0];
            file.value = '';
            if (!data) return;
            try {
                if (data.size > 24*1024*1024) throw Error();
                const rows = validateBackup(JSON.parse(await data.text()));
                ask('Ghi đè toàn bộ báo cáo trên máy bằng '+num(rows.length)+' bản ghi từ tệp sao lưu?',store=>store.replace(rows));
            } catch { note.textContent = 'Định dạng sao lưu không hợp lệ hoặc tệp quá lớn.'; }
        };
        const tools = el('div','jr-tools');
        tools.append(button('Xuất sao lưu',async()=>{
            try {
                const rows = await activity.read();
                if (rows.length) backup(rows);
                else note.textContent = 'Chưa có thống kê nào để xuất.';
            } catch { note.textContent = 'Không thể đọc thống kê cục bộ.'; }
        }),button('Nhập sao lưu',()=>file.click()));
        if (selected) {
            const id = selected;
            tools.append(button('Xóa nhân vật này',()=>ask('Xóa thống kê mọi ngày của "'+lookup(id).name+'"?',store=>store.change(id))));
        }
        tools.append(button('Xóa hết thống kê',()=>ask('Xóa sạch thống kê của mọi ngày và mọi nhân vật? Lịch sử tạo phản hồi vẫn được giữ.',store=>store.change())));
        box.append(file,tools,note);
        content.append(box);
    }

    async function render() {
        const turn = ++seq;
        card.scrollTop = 0;
        gear.hidden = scanning || !!view;
        page.querySelector('h3').textContent = view==='people' ? 'Sổ kỷ niệm' : view==='card' ? 'Thẻ kỷ niệm' : 'Báo cáo thống kê';
        gear.textContent = manage ? 'Xong' : 'Cài đặt';
        back.textContent = selected && !view && !manage ? '‹ Xếp hạng' : '‹ Quay lại';
        const ctx = context(), lookup = directory(ctx);
        content.replaceChildren();
        if (scanning) return showScan(ctx);
        if (manage) return showOptions(lookup);
        if (view) {
            try {
                const rows = await activity.read();
                if (turn===seq) extras(rows,lookup,ctx);
            } catch {content.append(el('small','','Sổ kỷ niệm tạm thời chưa khả dụng.'));}
            return;
        }
        const tabs = el('div','nums archive-tabs');
        for (const [value,text] of Object.entries(modes)) {
            const btn = button(text,()=>{mode = value; render();});
            btn.setAttribute('aria-pressed',String(mode === value));
            tabs.append(btn);
        }
        const range = period(mode,date);
        const prior = period(mode,date,-1);
        const nav = el('div','jr-nav');
        const change = shift => {
            const next = period(mode,date,shift).start;
            date = dayKey(next) === dayKey(period(mode,new Date()).start) ? new Date() : next;
            render();
        };
        const next = button('›',()=>change(1));
        next.disabled = range.end > new Date();
        next.setAttribute('aria-label','Kỳ sau');
        const prev = button('‹',()=>change(-1));
        prev.setAttribute('aria-label','Kỳ trước');
        const caption = mode === 'year' ? '' : mode === 'week' ? mmdd(range.days[0])+' – '+mmdd(range.days.at(-1))
            : mode === 'month' ? 'Tháng '+(date.getMonth()+1) : mmdd(range.days[0]);
        const current = button((caption ? caption+' / ' : 'Năm ')+range.start.getFullYear(),()=>{date = new Date();render();});
        current.title = 'Về kỳ hiện tại';
        nav.append(prev,current,next);
        if (invite) content.append(offer());
        content.append(tabs,nav);
        if (sync.enabled) content.append(syncInfo());
        if (!activity.enabled) content.append(el('small','jr-notice','Thống kê đang tạm dừng, bạn có thể bật lại trong Cài đặt ở góc trên bên phải.'));
        let rows;
        try { rows = await activity.read(); }
        catch { if (turn === seq) content.append(el('small','','Cơ sở dữ liệu cục bộ không khả dụng, vui lòng kiểm tra quyền lưu trữ của trình duyệt.')); return; }
        if (turn !== seq) return;
        if (activity.failed) content.append(el('small','jr-notice','Một phần thống kê chưa lưu được, vui lòng kiểm tra dung lượng bộ nhớ.'));
        const t = stats(rows,range,selected);
        const before = stats(rows,prior,selected);
        const hero = el('div','jr-hero');
        const person = selected && lookup(selected);
        if (person) hero.append(portrait(person,ctx),el('b','jr-name',person.name));
        else hero.append(el('span','','Thời gian đồng hành · khoảng'));
        hero.append(el('strong','',duration(t.ms)));
        const delta = t.ms-before.ms;
        const compare = !before.ms ? 'Kỳ trước chưa có dữ liệu' : !delta ? 'Bằng kỳ trước' : (delta>0?'Nhiều hơn kỳ trước ':'Ít hơn kỳ trước ')+duration(Math.abs(delta));
        hero.append(el('small','',(mode === 'day' ? '' : 'Hoạt động '+t.byDay.size+' ngày · ')+compare));
        content.append(hero);
        if (t.historical) {
            const times = [0,0,0];
            for (const r of rows) if ((!selected || r.id===selected) && r.day>=range.days[0] && r.day<=range.days.at(-1))
                breakdown(r).forEach((n,i)=>times[i]+=n);
            hero.append(el('small','jr-history','Trực tiếp '+duration(times[0])+' · Bổ sung lịch sử '+duration(times[1])+(times[2]?' · Bản cũ '+duration(times[2]):'')));
        }
        extras(rows,lookup,ctx);
        const grid = el('div','daily-grid');
        const metrics = [['Tin đã gửi',num(t.sent)+' tin'],['Phản hồi nhận',num(t.replies)+' lần'],['Ký tự đã nhận',num(t.chars)+' ký tự'],
            ['Output tokens',t.measured ? num(t.tokens) : '—'],['Tổng chờ chữ đầu',t.samples ? (t.wait<60000 ? (t.wait/1000).toFixed(1)+' giây' : duration(t.wait)) : '—'],
            ['TB chữ đầu',t.samples ? (t.wait/1000/t.samples).toFixed(1)+' giây' : '—']];
        for (const [name,value] of metrics) {
            const item = el('div','',name);
            item.append(el('b','',value));
            grid.append(item);
        }
        content.append(grid);
        if (t.historical) {
            const gen = t.genCount ? (t.genMs < 60000 ? (t.genMs/1000).toFixed(1)+' giây' : duration(t.genMs)) : '—';
            content.append(el('small','jr-past','Thời gian tạo lịch sử '+gen+' · Thinking tokens '+(t.thoughtSamples ? num(t.thoughtTokens) : '—')));
        }
        if (!t.ranking.length) content.append(el('small','jr-notice','Khoảng thời gian này chưa có dữ liệu, bạn có thể vào Cài đặt để nhập lịch sử chat.'));
        const peak = t.hours.indexOf(Math.max(...t.hours));
        const figure = el('div','jr-figure');
        figure.append(el('h4','',mode === 'year' ? 'Dấu chân năm' : mode === 'month' ? 'Lịch đồng hành' : 'Phân bố hoạt động'));
        if (mode==='year') {
            const months = Array(12).fill(0);
            for (const [key,ms] of t.byDay) months[Number(key.slice(5,7))-1]+=ms;
            const cells=el('div','jr-chart month jr-year');
            months.forEach((ms,i)=>{
                const first=new Date(range.start.getFullYear(),i,1);
                const cell=button('Th '+(i+1),()=>{date=first;mode='month';render();});
                cell.title=duration(ms); cell.disabled=first>new Date();
                cell.dataset.intensity=Math.ceil(4*ms/Math.max(1,...months)); cells.append(cell);
            });
            figure.append(cells,el('small','','Bấm vào tháng để xem chi tiết · Màu càng đậm, đồng hành càng lâu'));
            const best=[...t.byDay].sort((a,b)=>b[1]-a[1])[0];
            const fav=[['Neon',t.neon||0],['Carbon',t.carbon||0],['Khác',t.other||0]].sort((a,b)=>b[1]-a[1])[0];
            const night=t.hours.slice(0,5).findLastIndex(Boolean);
            const lines=[];
            if (t.ms) lines.push('Đồng hành lâu nhất · '+lookup(t.ranking[0].id).name,
                'Ngày say mê nhất · '+mmdd(best[0])+' · '+duration(best[1]),'Liên tục lâu nhất trong ngày · '+duration(t.longest));
            if (night>=0) lines.push('Hoạt động khuya nhất · khung '+night+' giờ');
            if (t.chars) lines.push('Đã nhận lượng chữ tương đương khoảng '+(t.chars/300000).toFixed(2)+' cuốn tiểu thuyết (300.000 ký tự/cuốn)');
            if (fav[1]) lines.push('Dòng model hay dùng nhất · '+fav[0]+' · '+fav[1]+' lần đo thực tế');
            for (const line of lines) figure.append(el('small','jr-name',line));
        } else figure.append(chart(mode,range,t,key=>{mode='day';date=new Date(key+'T12:00:00');render();}));
        if (mode === 'day') {
            const axis = el('div','line');
            for (const x of ['0h','6h','12h','18h','24h']) axis.append(el('small','',x));
            figure.append(axis);
        } else if (mode!=='year') figure.append(el('small','','Bấm vào ngày để xem chi tiết · '+(mode==='month'?'Màu càng tươi':'Cột càng cao')+', đồng hành càng lâu'));
        content.append(figure);
        if (selected) {
            const lifetime = milestones(rows,selected);
            if (lifetime) {
                const record = el('div','jr-note jr-milestone');
                const first = button('Bản ghi sớm nhất · '+lifetime.first+'  ›',()=>{
                    date = new Date(lifetime.first+'T12:00:00'); mode='day'; render();
                });
                record.append(first,el('small','','Tổng '+num(lifetime.days)+' ngày có tin · Chuỗi dài nhất '+num(lifetime.streak)+' ngày'),
                    el('small','','Tích lũy '+num(lifetime.messages)+' tin nhắn · Đã nhận '+num(lifetime.chars)+' ký tự'));
                content.append(record);
            }
            content.append(el('small','jr-note','Đồng hành liên tục lâu nhất trong ngày '+duration(t.longest)+(t.ms ? ' · Sôi nổi nhất lúc '+peak+'h' : '')));
        } else if (t.ranking.length) {
            content.append(el('h4','','Bảng xếp hạng đồng hành'));
            for (const entry of t.ranking) {
                const who = lookup(entry.id);
                const row = button('',()=>{selected = entry.id;render();},'jr-role');
                const detail = el('div');
                const line = el('div','line');
                line.append(el('b','',who.name),el('span','',duration(entry.ms)));
                const track = el('div','track');
                const bar = el('div');
                bar.style.width = (t.ms ? entry.ms/t.ms*100 : 0)+'%';
                track.append(bar);
                detail.append(line,track,el('small','',(who.group ? 'Nhóm · ' : '')+num(entry.replies)+' phản hồi · '+num(entry.chars)+' ký tự'));
                row.append(portrait(who,ctx),detail,el('span','','›'));
                content.append(row);
            }
        }
        if (t.ms) {
            const top = t.ranking[0];
            const name = lookup(top.id).name;
            const quote = selected ? (peak<5 ? 'Đêm đã khuya rồi, trò chuyện xong nhớ đi ngủ sớm nhé.' : 'Gâu! Tầm '+peak+' giờ là lúc hai bạn hay gặp nhau nhất đó.')
                : t.ranking.length>1 ? 'Trong khoảng thời gian này, '+Math.round(top.ms/t.ms*100)+'% thời gian đồng hành dành cho "'+name+'".'
                : t.byDay.size>=3 ? 'Trong khoảng thời gian này, bạn và "'+name+'" đã gặp nhau '+t.byDay.size+' ngày.' : 'Khoảng thời gian đồng hành này cún con đã ghi nhớ cẩn thận giúp bạn rồi nhé.';
            content.append(el('div','jr-note','🐾 '+quote));
        }
        const note = t.historical ? 'Lịch sử chỉ tính các tin còn giữ lại; thời gian trước khi bật đếm giờ được ước tính theo khoảng cách tin, thời gian tạo và tốc độ đọc. ' : 'Thời gian đồng hành tính theo thời gian mở trang chat. Số phản hồi gồm cả tạo lại và viết tiếp. ';
        const tracked = t.requests ? 'Theo dõi trực tiếp '+t.requests+' lần, hoàn tất '+t.complete+' lần, đo chữ đầu thực tế '+t.samples+' lần. ' : '';
        content.append(el('small','jr-foot',note+tracked+'Có '+t.measured+' bản ghi ghi nhận output tokens.'));
    }
    function leave() {
        if (view) {open(view==='card' && !selected ? 'people' : '');return;}
        if (scanning) { stopScan(); scanning=false; render(); return; }
        if (manage) { manage=false; render(); return; }
        if (selected) { selected=null; render(); return; }
        close();
    }
    function close() {
        stopScan();
        scanning = false;
        seq++;
        page.hidden = true;
        activity.browsing(false);
        content.replaceChildren();
        if (source) source.hidden = false;
        card.scrollTop = scroll || 0;
    }
    gear.onclick = () => { invite=false; manage = !manage; render(); };
    back.onclick = leave;
    for (const opener of root.querySelectorAll('[data-journal-open]')) opener.onclick = () => {
        view = '';
        source = opener.closest('main,[data-archive]');
        scroll = card.scrollTop;
        source.hidden = true;
        activity.browsing(true);
        page.hidden = false;
        invite = sync.prompt();
        selected = null;
        manage = false;
        mode = 'day';
        date = new Date();
        render();
    };
    return {close,leave};
}
