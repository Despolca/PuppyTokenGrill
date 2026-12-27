import { stats, dayKey } from './journal.js?v=2.8.2';
import { milestones } from './backfill.js?v=2.8.2';

const counts = [1,10,50,100,300,500,1000,3000,5000,10000];
const days = [1,3,7,14,30,60,100,180,365,730];
const series = [
    ['messages','Thư từ qua lại','✉','Tin nhắn trao đổi','tin',counts,'Lần đầu gặp mặt|Mười lá thư|Bưu điện chiều|Trăm bức thư tình|Hộp thư mây|Nửa giỏ sao trời|Ngàn lời muốn nói|Giấy ngắn tình dài|Sứ giả trở về|Vạn cuốn chân tình'],
    ['sent','Khoảnh khắc cầm bút','✎','Tin nhắn đã gửi','tin',counts,'Gõ nhẹ cánh cửa|Chuyền mẩu giấy|Cảm hứng gõ cửa|Trăm lần gọi tên|Học đồ dệt mộng|Hạ bút nở hoa|Suối nguồn cảm hứng|Đạo diễn cầm bút|Người dệt câu chuyện|Vạn lần mở màn'],
    ['replies','Bộ sưu tập hồi âm','♡','Phản hồi đã nhận','lần',counts,'Tiếng gâu đầu tiên|Lời thì thầm|Nhận được hồi âm|Trăm tiếng chuông gió|Túi đầy kẹo ngọt|Thung lũng vọng âm|Ngàn lần đáp lời|Khách quý phương xa|Trời đầy sao kể chuyện|Vạn đèn thắp sáng'],
    ['chars','Kệ sách trường thiên','✦','Ký tự đã nhận','ký tự',[3000,15000,30000,150000,300000,1000000,1500000,3000000,15000000,30000000],'Khúc dạo đầu|Tuyển tập truyện ngắn|Sổ tay vạn chữ|Bản thảo năm vạn chữ|Tiểu thuyết đầu tay|Bộ ba tác phẩm|Nửa kệ sách lớn|Tác giả triệu chữ|Thư viện riêng|Vũ trụ chục triệu chữ'],
    ['days','Lịch đồng hành','☀','Số ngày có tin nhắn','ngày',days,'Điểm danh hôm nay|Hẹn ước ba ngày|Một tuần bên nhau|Hai tuần dạo chơi|Cún con đầy tháng|Hai mùa trăng tròn|Trăm ngày đồng hành|Nửa năm bốn mùa|Kỷ niệm một năm|Hai năm kề vai'],
    ['streak','Hẹn ước không rời','∞','Chuỗi ngày trò chuyện liên tiếp dài nhất với một nhân vật','ngày',days,'Hẹn gặp ngày mai|Ba ngày không rời|Bảy ngày đúng hẹn|Mười bốn ngọn đèn|Tháng nào cũng gặp|Sớm tối có nhau|Hẹn ước trăm ngày|Thủy chung chờ đợi|Mưa gió không ngăn|Sớm hôm gắn bó'],
    ['hours','Đồng hồ cát thời gian','◷','Tổng thời gian đồng hành','giờ',[1,3,6,12,24,50,100,300,500,1000],'Bạn một giờ|Tiệc trà chiều|Nửa ngày trò chuyện|Mười hai canh giờ|Trọn một ngày dài|Lữ khách thời gian|Trăm giờ bảo vệ|Đồng hành một chặng|Kho báu thời gian|Ngàn giờ kề bên'],
    ['longest','Rạp chiếu nhập vai','♫','Thời gian đồng hành liên tục lâu nhất trong ngày','phút',[5,10,20,30,45,60,90,120,180,240],'Chuông mở màn|Sân khấu mười phút|Dần nhập vai sâu|Cuộc hẹn nửa giờ|Khoảnh khắc đắm chìm|Một vở kịch dài|Giờ chiếu phim|Diễn liền hai màn|Quên cả thời gian|Khách quen rạp hát'],
    ['night','Ca trực ánh trăng','☾','Số ngày đồng hành từ 0h đến 5h sáng','ngày',days,'Cú đêm|Dạo bước dưới trăng|Một tuần ánh sao|Đài phát thanh khuya|Thư từ mặt trăng|Sưu tầm sao trời|Trăm đêm ánh sáng|Người gác ngân hà|Hàng xóm chị Hằng|Khách dải ngân hà'],
    ['morning','Cún chào buổi sáng','☼','Số ngày đồng hành từ 5h đến 9h sáng','ngày',days,'Lời chào ban mai|Ba giọt sương sớm|Một tuần nắng mai|Hướng về mặt trời|Bạn ăn sáng|Sứ giả bình minh|Trăm ngày nắng sớm|Nửa năm hoa nở|Người sưu tầm bình minh|Người giữ ánh ban mai'],
    ['people','Sổ tay gặp gỡ','⚘','Nhân vật hoặc nhóm chat đã trò chuyện','nhân vật',[1,2,3,5,8,10,15,20,30,50],'Khởi duyên|Hai ngôi sao|Tiệc trà ba người|Hộp kẹo ngũ sắc|Khách quý tám phương|Mười khung cửa nhỏ|Góc phố câu chuyện|Thị trấn nhộn nhịp|Đoàn kịch ánh sao|Vũ trụ song song'],
    ['best','Bùng nổ cảm hứng','⚡','Nhiều nhất trong một ngày','ký tự',[3000,10000,15000,30000,60000,100000,150000,250000,300000,600000],'Tia lửa cảm hứng|Pháo hoa nho nhỏ|Câu chuyện nóng dần|Ngày vượt vạn chữ|Cảm hứng nhân đôi|Ý văn tuôn trào|Nhật ký năng suất|Lễ hội pháo hoa|Một ngày thành sách|Một ngày sử thi'],
];
export const themes = [
    ['Hồng dâu','#a33559','#f8ccd4'],['Cam mơ','#984017','#ffd9ad'],['Matcha','#446324','#dfedb3'],
    ['Bạc hà','#126661','#b5e7df'],['Xanh trời','#21538e','#c1dffc'],['Khoai môn','#684391','#dfcbff'],
];
const number = n=>n.toLocaleString('vi-VN',{maximumFractionDigits:1,roundingMode:'floor'});
export function collection(rows) {
    const sorted = new Map(), daily = new Map(), night = new Set(), morning = new Set();
    const totals = stats(rows,{days:['','9999-12-31']});
    for (const r of rows) {
        if (r.sent+r.replies) {
            if (!sorted.has(r.id)) sorted.set(r.id,[]);
            sorted.get(r.id).push(r);
        }
        daily.set(r.day,(daily.get(r.day)||0)+r.chars);
        if (r.hours.slice(0,5).some(Boolean)) night.add(r.day);
        if (r.hours.slice(5,9).some(Boolean)) morning.add(r.day);
    }
    const people = [...sorted].map(([id,items])=>({id,...milestones(items,id)}));
    const values = {...totals,people:people.length,days:new Set(rows.filter(r=>r.sent+r.replies).map(r=>r.day)).size,
        streak:Math.max(0,...people.map(p=>p.streak)),messages:totals.sent+totals.replies,
        night:night.size,morning:morning.size,hours:totals.ms/3600000,longest:totals.longest/60000,best:Math.max(0,...daily.values())};
    const badges = series.flatMap(([key,title,icon,rule,unit,levels,names],i)=>levels.map((goal,j)=>{
        const value = values[key];
        return {id:key+'-'+goal,icon,title,rule,unit,name:names.split('|')[j],goal,value,earned:value>=goal,
            progress:Math.min(1,value/goal),tier:j+1,theme:themes[(i+j)%themes.length]};
    }));
    // These depend on calendar dates with real messages, not on foreground time.
    const dates = new Set(), months = new Set(), week = new Set(), seasons = new Set();
    const crowd = new Map(), yearDays = new Map();
    let pairs=0, winters=0, summer=0, leap=0, newYear=0, groups=0, weekends=0;
    for (const row of rows) {
        if (!row.sent && !row.replies) continue;
        if (row.sent && row.replies) pairs++;
        if (row.id.startsWith('g')) groups+=row.sent+row.replies;
        crowd.set(row.day,1+(crowd.get(row.day)||0));
        dates.add(row.day);
    }
    for (const key of dates) {
        const date = new Date(key+'T12:00:00'), m = date.getMonth(), d = date.getDay();
        week.add(d); months.add(m); seasons.add(Math.floor((m+1)%12/3));
        yearDays.set(key.slice(0,4),1+(yearDays.get(key.slice(0,4))||0));
        if (m===11 || m<2) winters++;
        if (m>=5 && m<8) summer++;
        if (key.endsWith('-02-29')) leap++;
        if (key.endsWith('-01-01') && dates.has((date.getFullYear()-1)+'-12-31')) newYear++;
        if (d===0 && dates.has(dayKey(new Date(date.getFullYear(),m,date.getDate()-1)))) weekends++;
    }
    const specials=[
        ['Có qua có lại','Nhắn tin qua lại với cùng một người trong ngày','♡',pairs,1,'lần'],
        ['Tiệc câu chuyện','Nhân vật hoặc nhóm chat trò chuyện trong một ngày','✿',Math.max(0,...crowd.values()),3,'nhân vật'],
        ['Trọn gói cuối tuần','Có tin nhắn cả thứ Bảy lẫn Chủ Nhật liền kề','☕',weekends,1,'lần'],
        ['Mảnh ghép cả tuần','Đủ tin nhắn từ thứ Hai đến Chủ Nhật','♧',week.size,7,'ngày'],
        ['Ngàn sao tỏa sáng','Tin nhắn trao đổi trong nhóm chat','☆',groups,100,'tin'],
        ['Soda mùa hè','Có tin nhắn từ tháng 6 đến tháng 8','☀',summer,7,'ngày'],
        ['Chuyện đêm bên lò sưởi','Có tin nhắn từ tháng 12 đến tháng 2 năm sau','❄',winters,7,'ngày'],
        ['Thư gửi bốn mùa','Có tin nhắn đủ cả xuân, hạ, thu, đông','✤',seasons.size,4,'mùa'],
        ['Lịch mười hai tháng','Đủ tin nhắn từ tháng 1 đến tháng 12','☽',months.size,12,'tháng'],
        ['Chuông giao thừa','Có tin nhắn cả ngày 31/12 lẫn 1/1','♬',newYear,1,'lần'],
        ['Thêm một ngày có bạn','Có tin nhắn vào ngày 29/2 năm nhuận','✧',leap,1,'lần'],
        ['Năm nào cũng gặp','Số năm có tin nhắn','∞',yearDays.size,3,'năm'],
    ];
    specials.forEach(([name,rule,icon,value,goal,unit],i)=>badges.push({
        id:'calendar-'+i,title:'Kỷ niệm đặc biệt',name,rule,icon,value,goal,unit,earned:value>=goal,
        progress:Math.min(1,value/goal),tier:'★',theme:themes[i%themes.length],
    }));
    return {badges,people,totals};
}

function medal(b) {
    const node = document.createElement('span');
    node.className = 'jr-medal';
    const [,ink,paper] = b.theme;
    node.style.setProperty('--seal',ink);
    node.style.setProperty('--satin',paper);
    node.innerHTML = `<svg viewBox="0 0 80 82" aria-hidden="true">
        <path d="M25 46 12 80l14-6 7 7 8-27 7 27 7-8 14 7-14-34" fill="var(--seal)"/>
        <path d="M23 66 30 50M57 66 50 50" stroke="var(--satin)" stroke-width="3"/>
        <circle cx="40" cy="35" r="32" fill="var(--satin)" stroke="var(--seal)" stroke-width="2"/>
        <circle cx="40" cy="35" r="27" fill="#fffaf0" stroke="var(--seal)" stroke-dasharray="2 3"/>
        <path d="m66 1 3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM9 40l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#ffc954" stroke="#fff8e9"/>
        <text x="40" y="43" text-anchor="middle" fill="var(--seal)" font-size="29">${b.icon}</text>
        <text x="40" y="58" text-anchor="middle" fill="var(--seal)" font-size="10" font-weight="bold">${b.tier}</text></svg>`;
    return node;
}

export function album(box,data,prefs,save,ui) {
    const {el,button} = ui, {badges} = data;
    const unlocked = badges.filter(b=>b.earned);
    const near = badges.filter(b=>!b.earned).sort((a,b)=>b.progress-a.progress);
    const hero = el('div','jr-hero');
    const focus = el('div','jr-focus'), tabs = el('div','jr-tools jr-gallery'), grid = el('div','jr-shelf');
    hero.append(el('b','','Phòng thành tựu của cún'),el('strong','',unlocked.length+' / '+badges.length),el('small','','Mở khóa theo toàn bộ thống kê trên máy · Gồm cả ước tính lịch sử'));
    box.append(hero,focus,tabs,grid);
    function inspect(b) {
        const text = el('div');
        text.append(el('b','',b.name+' · '+b.title),el('small','',b.rule+' '+number(b.goal)+' '+b.unit),
            el('small','',b.earned?'Đã mở · Tích lũy '+number(b.value)+' '+b.unit:'Tiến độ · '+number(b.value)+' / '+number(b.goal)+' '+b.unit));
        if (b.earned) text.append(button(prefs.pin===b.id?'Tháo ghim':'Ghim lên báo cáo',()=>{
            prefs.pin = prefs.pin===b.id ? null : b.id;
            save(); inspect(b);
        }));
        focus.replaceChildren(medal(b),text);
    }
    function show(list,tab) {
        for (const child of tabs.children) child.setAttribute('aria-pressed',String(child===tab));
        grid.replaceChildren();
        grid.scrollTop=0;
        if (!list.length) grid.append(el('small','','Tạm thời chưa có huy hiệu nào ở đây.'));
        if (list.length) inspect(list.find(b=>b.id===prefs.pin && b.earned) || list[0]);
        for (const b of list) {
            const item = button('',()=>{ inspect(b); focus.scrollIntoView({block:'center'}); });
            item.dataset.lit = b.earned;
            item.setAttribute('aria-label',b.name+' · '+b.rule+' '+b.goal+' '+b.unit);
            const bar = el('div','track'), fill = el('div');
            fill.style.width = b.progress*100+'%';
            bar.append(fill);
            item.append(medal(b),el('b','',b.name),bar);
            grid.append(item);
        }
    }
    for (const [name,list] of [['Tất cả',badges],['Đã mở',unlocked],['Sắp đạt',near],['Đặc biệt',badges.filter(b=>b.tier==='★')]]) {
        const tab = button(name,()=>show(list,tab));
        tabs.append(tab);
    }
    show(badges,tabs.firstChild);
}

export function commemorations(people,prefs,today=dayKey(new Date())) {
    const notes = [];
    for (const p of people) {
        const custom = prefs.dates?.[p.id];
        const age = 1+(Date.parse(today)-Date.parse(p.first))/86400000;
        if ([7,30,100,180,365,500,1000].includes(age)) notes.push([p.id,'Ngày thứ '+age+' gặp gỡ']);
        if (custom && custom <= today && custom.slice(5)===today.slice(5)) notes.push([p.id,'Hôm nay là ngày kỷ niệm của hai bạn']);
        if (p.chars>=1000000 && !prefs.million?.[p.id]) notes.push([p.id,'Tích lũy đạt 1 triệu ký tự']);
    }
    return notes;
}
