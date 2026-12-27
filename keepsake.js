import { themes } from './album.js?v=2.8.2';
import { dayKey, stats } from './journal.js?v=2.8.2';

export function keepsake(box,person,p,rows,ctx,prefs,save,{el,button,duration}) {
    const totals = stats(rows,{days:['','9999-12-31']},p.id);
    const today = dayKey(new Date());
    const days = 1+Math.round((Date.parse(today)-Date.parse(p.first))/86400000);
    const canvas = el('canvas','jr-keepsake');
    canvas.width=900; canvas.height=1200;
    const c = canvas.getContext('2d');
    const controls = el('div','jr-options'), colors = el('div','jr-colors');
    const note = el('small','','Ảnh có tên và ảnh đại diện nhân vật, chỉ tạo cục bộ trên máy này.');
    let avatar, photo, selected = 0;
    function draw() {
        const [,ink,tint] = themes[selected];
        function rect(x,y,w,h,r,color) {
            c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=color; c.fill();
        }
        function text(value,y,size,weight=600,x=450,max=740,color=ink) {
            c.fillStyle=color;
            c.font=weight+' '+size+'px "Segoe UI","Roboto",system-ui,-apple-system,sans-serif';
            c.textAlign='center';
            c.fillText(value,x,y,max);
        }
        function cover(img,x,y,w,h) {
            const scale = Math.max(w/img.width,h/img.height);
            c.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
        }
        const wash=c.createLinearGradient(0,0,780,1200);
        wash.addColorStop(0,tint); wash.addColorStop(.6,'#fff6e6'); wash.addColorStop(1,tint);
        rect(0,0,900,1200,0,wash);
        if (photo) cover(photo,0,0,900,1200);
        rect(48,48,804,1104,52,'#fffdf5df');
        text('P U P P Y   /   NHẬT KÝ ĐỒNG HÀNH',127,28);
        text('✦',285,52,400,188); text('✧',225,36,400,692);
        rect(316,163,268,268,134,tint);
        if (avatar) {
            c.save();c.beginPath();c.arc(450,297,123,0,Math.PI*2);c.clip();
            cover(avatar,327,174,246,246); c.restore();
        } else text([...(person.name || '').normalize('NFC')][0] || '♡',333,96);
        text(person.name,507,54);
        text('Ngày thứ '+days+' bên nhau',593,56,750);
        text('Tin nhắn đầu   '+p.first+'   ·   '+today,656,27,450);
        const fields = [['Thời gian đồng hành',duration(totals.ms)],['Tin nhắn trao đổi',p.messages.toLocaleString('vi-VN')+' tin'],
            ['Ký tự đã nhận',p.chars.toLocaleString('vi-VN')+' ký tự'],['Chuỗi dài nhất',p.streak+' ngày']];
        fields.forEach(([label,value],i)=>{
            const x=262+i%2*376,y=707+Math.floor(i/2)*162;
            rect(x-178,y,356,146,26,tint+'99');
            text(label,y+51,27,450,x,325); text(value,y+107,37,650,x,325);
        });
        const date=prefs.dates?.[p.id];
        const peak=totals.ms ? 'Hay gặp nhau nhất lúc '+totals.hours.indexOf(Math.max(...totals.hours))+' giờ' : 'Tổng '+p.days+' ngày có tin nhắn';
        text(date ? 'Kỷ niệm '+date+' · '+peak : '♡  '+peak+'  ♡',1092,date?24:26,600,450,750);
        canvas.setAttribute('aria-label',person.name+' · Ngày thứ '+days+' bên nhau · '+peak+' · '+fields.map(f=>f.join(' ')).join(' · '));
    }
    themes.forEach(([name,ink,tint],i)=>{
        const b=button('',()=>{selected=i; draw(); for(const child of colors.children) child.setAttribute('aria-pressed',String(child===b));});
        b.style.background=tint; b.style.color=ink; b.setAttribute('aria-label',name); b.setAttribute('aria-pressed',String(!i));
        colors.append(b);
    });
    const date=el('input'), label=el('label','line','Ngày kỷ niệm');
    date.type='date'; date.value=prefs.dates?.[p.id] || '';
    date.onchange=()=>{ (prefs.dates ??= {})[p.id]=date.value; save(); draw(); };
    label.append(date);
    const file=el('input');
    file.type='file'; file.hidden=true; file.accept='image/png,image/jpeg,image/webp';
    const buttons=el('div','jr-tools');
    file.onchange=async()=>{
        const f=file.files[0]; file.value='';
        if (!f) return;
        if (f.size>8388608 || !/^image\/(png|jpeg|webp)$/.test(f.type)) { note.textContent='Vui lòng chọn ảnh PNG, JPG hoặc WebP tối đa 8 MB.';return; }
        const url=URL.createObjectURL(f);
        try {
            const img=new Image(); img.src=url; await img.decode(); photo=img; draw();
            note.textContent='Ảnh nền tự chọn chỉ dùng cho lần tạo thẻ này.';
        } catch { note.textContent='Đọc ảnh thất bại.'; }
        finally {URL.revokeObjectURL(url);}
    };
    buttons.append(button('Chọn ảnh nền',()=>file.click()),button('Nền mặc định',()=>{photo=null;draw();}));
    const download=button('Lưu thẻ kỷ niệm',()=>{
        const a=el('a');
        a.download='Puppy-'+today+'.png'; a.href=canvas.toDataURL(); a.click();
    },'jr-primary');
    controls.append(colors,label,file,buttons,download,note);
    box.append(canvas,controls);
    draw();
    if (person.avatar && ctx.getThumbnailUrl) {
        const img=new Image();
        const url=new URL(ctx.getThumbnailUrl('avatar',person.avatar),location.href);
        if (url.origin !== location.origin) return;
        img.crossOrigin='anonymous';
        img.src=url.href;
        img.decode().then(()=>{avatar=img;draw();}).catch(()=>{});
    }
}
