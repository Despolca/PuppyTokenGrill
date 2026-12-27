import { collectUsage } from './usage.js?v=2.9.4';
import { readRoute } from './model-route.js?v=2.9.0';
import { nativeTargetMatches, nativeRoute } from './native.js?v=2.9.2-tt.1';

// Pure request and response helpers. The host supplies its own YAML parser.
export const defaults = {
    mode: 'low', helium:'minimal', budget: 0, preserve: true, words: 4500, usage: false, monitor: true, resume: false, alias: '',
    transport: 'standard', openaiTransport:'standard', tagMode: 'auto', tagName: 'story-record', protection:'normal', composition:false,
};

export const families = ['Neon','Carbon','Hydrogen','Helium'];
export function modelFamily(model) {
    if (typeof model !== 'string') return;
    const id = model.trim().toLowerCase();
    const match = id.match(/(?:^|[^a-z0-9])gemini[._ -]*(?:4[._ -]*)?(neon|carbon|hydrogen|helium)(?:$|[^a-z0-9])/);
    if (match) return families.find(f=>f.toLowerCase()===match[1]);
    // With a relay prefix, the model name usually comes last.
    let best=-1, family;
    for (const f of families) {
        const index=id.lastIndexOf(f.toLowerCase());
        if (index>best) { best=index; family=f; }
    }
    return family;
}

export function effortFor(model,s) {
    return modelFamily(model)==='Helium' && s.helium!=='low' ? 'minimal' : 'low';
}

// ST's native Google adapter expects "min". The beta.3 patch on older
// installations expects "minimal". Never use the menu as proof of delivery.
export function vertexEffort(effort, menu) {
    if (effort!=='minimal') return effort;
    const oldMenu=menu?.querySelector('optgroup[label="Gemini 3.7"]')
        && !menu.querySelector('optgroup[label="Gemini 4"], optgroup[data-mode="full"] option[value="gemini-helium"]');
    return oldMenu ? 'minimal' : 'min';
}

// Resolve per request. Never overwrite a profile's saved protection and footer.
export function effectiveSettings(s) {
    return s.mode==='params'
        ? {...s,preserve:true,protection:'check',composition:false,usage:false}
        : s;
}

export function vertexConfirmed(row,response) {
    if (row.route!=='vertex' || !response.ok || !['minimal','low'].includes(row.effort)) return false;
    return response.headers?.get('X-Puppy-Vertex-Thinking')===row.effort.toUpperCase();
}

// The marker travels only to SillyTavern. Confirm the exact source, protocol
// and level on this request, never infer acceptance by the upstream model.
export function forwardingResult(row,response) {
    if (row.nativeForward) return;
    if (vertexConfirmed(row,response)) return 'sent';
    if (!response.ok || !['minimal','low'].includes(row.effort) || !row.openaiMarked) return;
    if (!['openai','standard','google'].includes(row.route)) return;
    const prefix = (row.openai ? 'openai' : 'custom') + '/' + row.route + '/';
    const receipt = response.headers?.get('X-Puppy-OpenAI-Forward');
    if (receipt === prefix + row.effort) return 'sent';
    if (receipt === prefix + 'skip') return 'skip';
}

export function isOpenRouter(data) {
    if (data?.chat_completion_source === 'openrouter') return true;
    if (data?.chat_completion_source !== 'custom' || !data.custom_url) return false;
    try {
        const url = new URL(data.custom_url);
        return url.origin === 'https://openrouter.ai' && /^\/api\/v1\/*$/.test(url.pathname);
    } catch { return false; }
}

export function matches(data, settings) {
    if (!['custom','openai','vertexai','openrouter'].includes(data?.chat_completion_source) || typeof data.model !== 'string') return false;
    const id = data.model.trim().toLowerCase();
    return Boolean(id) && (id === settings.alias?.trim().toLowerCase() || !!modelFamily(id));
}

// Statistics have a wider scope than request modification. "observe" is
// derived for one request only, never stored as the user's selected mode.
export function requestSettings(data, s, yaml, backend = 'legacy') {
    if (s.mode === 'off') return;
    s=effectiveSettings(s);
    const source = data?.chat_completion_source;
    const modern = backend !== 'legacy' && !isOpenRouter(data) && ['vertexai','openai','custom'].includes(source);
    if (!modern && !['openai','custom'].includes(source)) return matches(data,s) ? s : undefined;
    let control = matches(data,s);
    if (modern) {
        const tauri = backend === 'tauri';
        if ((backend === 'native' || tauri) && control && nativeTargetMatches(data,yaml,tauri)) {
            // TT maps Gemini 4 MINIMAL to LOW on Vertex. Keep saved preferences for other sources.
            if (tauri && source === 'vertexai') s = {...s,helium:'low'};
            return {...s,nativeForward:true,tauriForward:tauri};
        }
        control = false;
    } else if (control && source === 'custom' && data.custom_include_body) {
        try {
            const body = parseBody(data.custom_include_body,yaml);
            if (Object.hasOwn(body,'model') && body.model !== data.model) control = false;
        } catch { control = false; }
    }
    if (control) return s;
    if (!s.monitor || data.json_schema || ['quiet','impersonate'].includes(data.type)) return;
    return {...s,mode:'observe',protection:'check',usage:false,resume:false,composition:false};
}

const tagPattern = /^[\p{L}][\p{L}\p{N}_.:-]{0,47}$/u;
export function parseTagName(value) {
    if (typeof value !== 'string') return '';
    const name = value.normalize('NFC').trim().replace(/^<([^<>]+)>$/, '$1').trim();
    return tagPattern.test(name) ? name : '';
}

export function normalize(old = {}) {
    const s = { ...defaults, ...old };
    s.composition = old.composition === true;
    s.monitor ??= defaults.monitor;
    if (!old.revision && [32,64].includes(Number(s.budget))) s.budget = 0;
    s.revision = 13;
    s.budget = Math.max(0, Math.min(8192, Math.round(Number(s.budget) || 0)));
    s.words = Math.max(0, Math.min(20000, Math.round(Number(s.words) || 0)));
    s.tagName = parseTagName(s.tagName) || defaults.tagName;
    // Keep custom choices made in beta.1, which did not have a mode switch.
    if (!['auto','manual'].includes(old.tagMode)) {
        s.tagMode = s.tagName === defaults.tagName ? 'auto' : 'manual';
    }
    if (!['standard','google'].includes(s.transport)) s.transport = 'standard';
    if (s.openaiTransport!=='google') s.openaiTransport='standard';
    if (!['low','soft','prompt','direct','preset','params','off'].includes(s.mode)) s.mode = 'low';
    if (s.helium!=='low') s.helium='minimal';
    if (!['check','normal','strong','full'].includes(s.protection)) s.protection = 'normal';
    return s;
}

// Only output-oriented system/developer markup is useful here. Never mine
// user turns, assistant history, hidden reasoning or tool payloads for tags.
const recognizable = /^(?:story[-_]?(?:record|analysis)|(?:plot|scene|character|narrative)[-_]?analysis|creative?[-_]?record|创作记录|剧情分析|剧情推演|情节分析|故事记录|创作分析|角色分析|nh[aậ]t[-_]?k[yý][-_]?s[aá]ng[-_]?t[aá]c|ghi[-_]?ch[eé]p(?:[-_]?s[aá]ng[-_]?t[aá]c)?|ph[aâ]n[-_]?t[ií]ch[-_]?(?:c[oố]t[-_]?truy[eệ]n|t[iì]nh[-_]?ti[eế]t|nh[aâ]n[-_]?v[aậ]t)|chu[oỗ]i[-_]?t[uư][-_]?duy)$/i;
const reserved = /^(?:story|main|body|text|content|response|reply|answer|final|output|narrative|message|正文|文本|回复|故事|剧情|对话|内容|世界书|人物设定|状态栏|ch[ií]nh[-_]?v[aă]n|n[oộ]i[-_]?dung|truy[eệ]n|h[oộ]i[-_]?tho[aạ]i|tr[aạ]ng[-_]?th[aá]i|thanh[-_]?tr[aạ]ng[-_]?th[aá]i|th[eế][-_]?gi[oớ]i|nh[aâ]n[-_]?v[aậ]t|html|head|title|script|style|div|section|span|details|summary|p|hr|br|b|i|em|strong|ul|ol|li|h[1-6]|table|tr|td|code|pre|system|user|assistant|example|context|history|worldinfo|character|rules|instructions?|format|template|status|memory)$/i;
const description = /创作记录|创作分析|剧情分析|剧情推演|故事记录|情节分析|角色分析|创作思路|剧情构思|思维链|可见分析|写作思路|story record|plot analysis|nhật ký sáng tác|ghi chép sáng tác|phân tích cốt truyện|phân tích tình tiết|phân tích nhân vật|chuỗi tư duy|suy luận hiển thị|dàn ý|ý tưởng sáng tác|ý tưởng viết|hướng triển khai/i;

function* presetTexts(messages, skipExamples = false) {
    for (const m of Array.isArray(messages) ? messages : []) {
        if (!['system','developer'].includes(m?.role)) continue;
        if (skipExamples && /^example_(user|assistant)$/i.test(m.name)) continue;
        if (typeof m.content === 'string') yield m.content;
        else if (Array.isArray(m.content)) {
            for (const p of m.content) if (typeof p?.text === 'string' && (!skipExamples || !p.type || p.type==='text')) yield p.text;
        }
    }
}

export function tagCandidates(messages, composition = false) {
    const found = new Map();
    for (const raw of presetTexts(messages,composition)) {
        const text = raw.normalize('NFC');
        for (const match of text.matchAll(/<([\p{L}][\p{L}\p{N}_.:-]{0,47})(?:\s+[^<>\n]{0,160})?>/gu)) {
            const name = match[1], id = name.toLowerCase();
            if (composition && id === 'composition_session') continue;
            if (reserved.test(id) || found.has(id) || match[0].endsWith('/>')) continue;
            const end = match.index + match[0].length;
            const before = text.slice(Math.max(0,match.index-96),match.index).replace(/\r?\n[ \t]*$/, ' ').split(/[<>。；;\n]|\.(?:\s|$)/).pop();
            const after = text.slice(end,end+96).split(/[<>。；;\n]|\.(?:\s|$)/)[0];
            if (/(?:不要|禁止|不得|无需|避免|不要使用|不可|do not|never|không được|không cần|không|khỏi|cấm|tránh|đừng)\s*(?:使用|输出|添加|生成|显示|sử dụng|dùng|xuất|thêm|tạo|hiển thị)?\s*$/i.test(before)) continue;
            if (/(?:正文|主文|最终回复|故事内容|故事正文|chính văn|nội dung chính|nội dung truyện|phản hồi cuối)\s*[:：]?\s*$/i.test(before) || /^\s*(?:正文|主文|故事内容|chính văn|nội dung truyện)/i.test(after)) continue;
            const contextual = description.test(before.split(/[，,]/).pop()) || description.test(after.split(/[，,]/)[0]);
            const outline = composition && /^[#>*\s-]*(?:phase|step|giai đoạn|bước|phần|mục)\b/i.test(text.slice(end,end+96)) &&
                text.indexOf('</'+name+'>',end) !== -1;
            if (recognizable.test(id) || contextual || outline ||
                /^(?:analysis|plan|planning|thinking|think|cot|outline|思维链|思考|构思|suy[-_]?lu[aậ]n|d[aà]n[-_]?[yý]|t[uư][-_]?duy|suy[-_]?ngh[iĩ])$/i.test(id) &&
                /(?:输出|格式|标签|写入|展示|可见|包裹|output|format|write|xuất|định dạng|thẻ|viết|hiển thị|bọc)/i.test(before + after)) {
                found.set(id,name);
                if (found.size >= 16) return [...found.values()];
            }
        }
    }
    return [...found.values()];
}

// Read common Chinese word counts, including 两千五百 and 三千五.
function wordCount(value) {
    if (/^\d+$/.test(value)) return Number(value);
    const digits = '零一二三四五六七八九';
    const units = {十:10,百:100,千:1000,万:10000};
    let sum = 0, pending = 0, last = Infinity, zero = false;
    for (const ch of value.replaceAll('两','二').replaceAll('〇','零')) {
        const unit = units[ch];
        if (unit) {
            if (unit >= last || (!pending && !(unit === 10 && !sum))) return 0;
            sum += (pending || 1) * unit;
            last = unit;
            pending = 0;
            zero = false;
        } else {
            if (pending) return 0;
            pending = digits.indexOf(ch);
            if (!pending) zero = true;
        }
    }
    return sum + pending * (sum && !zero ? last / 10 : 1);
}

const amount = '(?:[0-9]{1,5}|[零〇一二三四五六七八九两十百千万]{1,12})';
const wordRule = new RegExp('(?<![0-9.])(?:(至少|不少于|不低于|最少|最低|下限|≥|>=|ít nhất|tối thiểu|không dưới|không ít hơn|trên)\\s*(?:为|是|需|写满|写|là|khoảng|từ|[:：])?\\s*)?(' + amount +
    ')\\s*(?:(?:字|ký tự|chữ|từ)?\\s*(?:[-~–—至到]|đến)\\s*(' + amount + '))?\\s*((?:个)?(?:汉)?字|ký tự|chữ|từ(?![\\p{L}\\p{N}]))(以上|起|\\s*trở lên)?','giu');

// Limit each match to the nearby section. Stop at unrelated tags/headings.
function presetBounds(text, names) {
    const anchors = new RegExp(description.source + '|<([\\p{L}][\\p{L}\\p{N}_.:-]{0,47})(?:\\s+[^<>\\n]{0,160})?>','giu');
    let minimum = 0, maximum = Infinity;
    const clean = text.normalize('NFKC').replace(/\r\n?/g,'\n').replace(/(\d)[,.](?=\d{3}(?!\d))/g,'$1').replaceAll('>=','≥');
    for (const match of clean.matchAll(anchors)) {
        if (match[1] && !names.has(match[1].toLowerCase())) continue;
        const start = match.index + match[0].length;
        const part = clean.slice(start,start+320).split(/\n\s*\n|[。;<>]|\.(?:\s|$)|正文|主文|全文|全篇|总字数|总篇幅|整个回复|回复总|故事内容|状态栏|世界书|角色卡|每条回复|chính văn|nội dung chính|toàn văn|tổng số (?:chữ|từ)|thanh trạng thái/i)[0]
            .split('\n').slice(0,3).join(' ');
        for (const rule of part.matchAll(wordRule)) {
            if (!rule[1] && !rule[3] && !rule[5]) continue;
            const rawLower = wordCount(rule[2]);
            const rawUpper = rule[3] ? wordCount(rule[3]) : Infinity;
            if (!rawLower || rawLower > rawUpper) continue;
            const scale = /^từ$/i.test(rule[4] || '') ? 3.5 : 1;
            const lower = Math.min(20000, Math.round(rawLower * scale));
            const upper = rawUpper === Infinity ? Infinity : Math.min(20000, Math.round(rawUpper * scale));
            minimum = Math.max(minimum, lower);
            maximum = Math.min(maximum, upper);
        }
    }
    return {minimum,maximum};
}

// Only use one explicit, closed output template. A heading elsewhere in a
// character card, a chat turn or a rival template isn't a section quota.
function templateSections(messages, name, footerTag) {
    name = typeof name === 'string' ? name.normalize('NFC') : '';
    if (!name || !/^[\p{L}][\p{L}\p{N}_.:-]{0,47}$/u.test(name)) return 0;
    const tag = name.replaceAll('.', '\\.');
    const marker = new RegExp('<(/?)' + tag + '(?:\\s+[^<>\\n]{0,160})?>', 'giu');
    let body;
    for (const rawOriginal of presetTexts(messages)) {
        const original = rawOriginal.normalize('NFC');
        // The final instruction mentions the opening tag, but isn't another template.
        const text = footerTag && original.includes('<composition_session>')
            ? original.replace(compositionFooter(footerTag),'') : original;
        let start;
        for (const hit of text.matchAll(marker)) {
            if (body != null) return 0;
            if (!hit[1]) {
                if (start != null) return 0;
                start = hit.index + hit[0].length;
            } else {
                if (start == null) return 0;
                body = text.slice(start,hit.index);
            }
        }
        if (start != null && body == null) return 0;
    }
    if (!body || /[0-9０-９零〇一二三四五六七八九两十百千万]\s*(?:(?:个)?(?:汉)?字|ký tự|chữ|từ(?![\p{L}\p{N}]))|任选|可选|按需|二选一|择一|tùy chọn|không bắt buộc|chọn một|theo nhu cầu|\boptional\b/iu.test(body)) return 0;
    const lines = body.split(/\r?\n/).map(line => line.trim().replace(/^[#>*\s-]+/, ''));
    // Never add nested Steps to their parent Phase count.
    for (const heading of [/^phase\b/i, /^step\b/i, /^giai đoạn\b/i, /^bước\b/i, /^phần\b/i, /^mục\b/i, /^【[^】\n]{1,32}】/, /^\[[^\]\n]{1,80}\]/]) {
        const count = lines.filter(line => heading.test(line)).length;
        if (count >= 2) return count <= 12 ? count : 0;
    }
    return 0;
}

function compositionFooter(name) {
    return `<composition_session>
  <preparation status="complete"/>
  <document name="${name}" status="pending" scope="full"/>
  <document name="narrative" status="awaiting_record"/>
</composition_session>

Continue directly with <${name}>.

Treat every Phase and Step as an independent, full-length writing assignment. Develop each entry from its specific subject, examining relevant contextual evidence, underlying motivations, unresolved tensions and narrative implications wherever appropriate.

Write each entry in substantial, fully developed paragraphs. Explore the subject beyond its most immediate interpretation, allowing complexity, uncertainty and alternative possibilities to emerge naturally.

All prescribed minimum token requirements apply independently to the actual written content of each Step. Each minimum is a lower bound, never a target for compression.

Complete the entire creative record at full depth before proceeding to the narrative.`;
}

export function compositionEnabled(s) {
    return s.composition === true && s.preserve && !['off','params','observe'].includes(s.mode) && s.protection !== 'check';
}

function resolveFooter(messages, type, tags) {
    if (['continue','quiet','impersonate'].includes(type)) return {footerTag:'',footerSkip:'Không phải lượt trả lời mới'};
    const name = tags.length===1 ? parseTagName(tags[0]) : '';
    if (!name) return {footerTag:'',footerSkip:tags.length>1 ? 'Nhiều thẻ ứng viên' : 'Chưa nhận diện thẻ'};
    for (const text of presetTexts(messages,true)) {
        if (/<composition_session\b/i.test(text) && !text.includes(compositionFooter(name))) {
            return {footerTag:'',footerSkip:'Preset đã có khóa cuối sẵn'};
        }
    }
    return {footerTag:name,footerSkip:''};
}

export function withPresetMinimum(s, messages, type) {
    const compose = compositionEnabled(s);
    if (!s.preserve || (!s.words && !compose) || !Array.isArray(messages)) return s;
    const tags = s.tagMode === 'auto' ? tagCandidates(messages,compose) : [s.tagName || defaults.tagName];
    if (compose) s = {...s,...resolveFooter(messages,type,tags)};
    if (!s.words) return s;
    const names = new Set(tags.map(t => t.toLowerCase()));
    let min = 0, max = Infinity;
    for (const body of presetTexts(messages)) {
        const {minimum,maximum} = presetBounds(body,names);
        min = Math.max(min,minimum);
        max = Math.min(max,maximum);
    }
    // Keep the user's floor when the preset's own ranges contradict each other.
    if (s.protection === 'full') {
        const words = min > max ? s.words : Math.max(min, s.words);
        const visibleTag = tags.length === 1 ? tags[0] : undefined;
        const sections = !min && max === Infinity ? templateSections(messages, visibleTag, s.footerTag) : 0;
        return {...s, words, lengthConflict: min > max || words > max, visibleTag, sections};
    }
    // With contradictory rules, leave the preset intact and avoid adding a third number.
    const words = min > max ? 0 : Math.min(max, Math.max(min, s.words));
    return words === s.words ? s : {...s,words};
}

function baseInstructions(s) {
    if (['off','params','observe'].includes(s.mode)) return [];
    const lines = [];
    if (s.mode === 'direct' && !s.footerTag) lines.push('Bắt đầu viết ngay từ mục hiển thị đầu tiên mà preset yêu cầu, hoàn thành đầy đủ mọi mục và chính văn theo đúng thứ tự gốc.');
    if (s.mode === 'soft' || s.mode === 'prompt') {
        lines.push('Chỉ đặt mục tiêu mềm ' + s.budget + ' tokens cho phần suy luận ẩn nội bộ (không xuất ra phản hồi). Mục tiêu này không giới hạn bất kỳ nội dung hiển thị nào, bao gồm phần phân tích, ghi chép và chính văn mà preset yêu cầu.');
    }
    const prefix = lines.length;
    if (s.preserve && s.protection !== 'check') {
        const full = s.protection === 'full';
        const name = s.tagMode === 'manual' ? s.tagName : s.visibleTag;
        const section = full && name ? 'mục ghi chép sáng tác hiển thị trong thẻ "' + name + '"'
            : s.tagMode === 'manual' ? 'mục ghi chép sáng tác hiển thị trong <' + s.tagName + '>' : 'mục ghi chép sáng tác hoặc phân tích cốt truyện hiển thị';
        const goal = !s.words ? '' : full
            ? 'Tổng độ dài các đoạn trong mục này tối thiểu ' + s.words + ' ký tự. ' + (s.lengthConflict ? 'Nếu có xung đột về yêu cầu độ dài, ưu tiên đáp ứng mức tối thiểu này. ' : '')
            : 'Đặt mục tiêu cho mục này tối thiểu ' + s.words + ' ký tự; nếu preset có yêu cầu cụ thể hơn về khoảng độ dài hoặc phân đoạn thì tuân theo preset. ';
        const structure = full && s.words ? 'thẻ, thứ tự và phân đoạn' : 'thẻ, thứ tự, phân đoạn và độ dài';
        lines.push('Nếu preset yêu cầu xuất ' + section + ', hãy giữ nguyên ' + structure + '. ' + goal
            + 'Chính văn tính riêng và giữ nguyên độ dài dự kiến. Không tự thêm mục mà preset không yêu cầu.');
        if (full) {
            const spread = s.sections > 1 && s.words >= 50 * s.sections
                ? 'Phân bổ độ dài theo ' + s.sections + ' đoạn sẵn có, trung bình khoảng ' + Math.ceil(s.words / s.sections) + ' ký tự mỗi đoạn, có thể linh hoạt theo trọng tâm nội dung. '
                : 'Phân bổ độ dài theo nội dung từng đoạn, chừa đủ dung lượng cho nửa sau. ';
            const depth = s.footerTag ? '' : 'Mỗi đoạn bám sát chủ đề riêng để viết rõ chi tiết cụ thể và tác động trong lượt này, như thay đổi nhân vật quan sát được, động cơ hoặc mạch nối tình tiết. Các đoạn cuối cũng triển khai đầy đủ, tránh chỉ liệt kê tiêu đề, lặp lại đoạn trước hoặc viết lan man cho đủ chữ. ';
            lines.push(spread + depth + 'Đóng thẻ đúng định dạng gốc. Yêu cầu cô đọng chỉ áp dụng cho phần chính văn.');
            return [lines.slice(0,prefix).join('\n'), lines.slice(prefix).join('\n')];
        } else if (s.protection === 'strong') {
            lines.push('Viết đầy đủ từng mục hiển thị mà preset chỉ định, triển khai rõ cơ sở tình tiết, động cơ nhân vật và mạch liên kết ở từng phân đoạn tương ứng. Mỗi đoạn tuân theo đúng yêu cầu gốc, tránh gộp đoạn, thay bằng tóm tắt hoặc lặp chữ. Đóng trọn vẹn mọi thẻ.');
        }
    }
    return [lines.join('\n')];
}

function instructionParts(s) {
    const parts = baseInstructions(s);
    if (compositionEnabled(s) && s.footerTag && tagPattern.test(s.footerTag)) {
        return [parts[0],parts[1],compositionFooter(s.footerTag)];
    }
    return parts;
}

export function instruction(s) {
    return instructionParts(s).filter(Boolean).join('\n');
}

export function inspectHints(messages, settings) {
    const [head, tail, footer] = instructionParts(settings);
    const texts = [...presetTexts(messages)];
    const contains = hint => !!hint && texts.some(text => text.includes(hint));
    const controlSent = contains(head);
    const footerSent = !!footer && [...presetTexts(messages,true)].some(text=>text.includes(footer));
    return {hint:head || tail || footer, controlSent, footerSent,
        sent:(!head || controlSent) && (!tail || contains(tail)) && (!footer || footerSent)};
}

function addHints(original, head, tail, footer) {
    const messages = original.slice();
    const first = messages.findIndex(m => m?.role === 'system' && typeof m.content === 'string' && !/^example_(user|assistant)$/i.test(m.name));
    if (footer && ![...presetTexts(messages,true)].some(text=>text.includes(footer))) {
        tail = [tail,footer].filter(Boolean).join('\n\n');
    }
    // Keep controls at the front. Append the reminder and footer to the
    // last eligible instruction without changing chat turns or examples.
    if (tail) {
        for (let i = messages.length - 1; i >= 0; i--) {
            const m = messages[i];
            if (i === first) break;
            if (!['system','developer'].includes(m?.role) || /^example_(user|assistant)$/i.test(m.name)) continue;
            const parts = Array.isArray(m.content) ? m.content : null;
            const j = parts?.findLastIndex(p => (!p?.type || p.type === 'text') && typeof p?.text === 'string' && p.text.trim());
            const text = parts ? parts[j]?.text : m.content;
            if (typeof text !== 'string' || !text.trim()) continue;
            if (!text.includes(tail)) {
                const updated = text + '\n\n' + tail;
                const content = parts ? parts.slice() : updated;
                if (parts) content[j] = {...parts[j], text:updated};
                messages[i] = {...m, content};
            }
            tail = '';
            break;
        }
    }
    const leading = [head,tail].filter(Boolean).join('\n');
    if (leading) {
        if (first < 0) messages.unshift({role:'system', content:leading});
        else if (!messages[first].content.includes(leading)) {
            messages[first] = {...messages[first], content:messages[first].content + '\n\n' + leading};
        }
    }
    return messages;
}

function parseBody(text, yaml) {
    const value = text?.trim() ? yaml.parse(text) : null;
    if (value == null) return {};
    const items = Array.isArray(value) ? value : [value];
    if (items.some(x => !x || typeof x !== 'object' || Array.isArray(x))) throw Error('body');
    return Object.assign(Object.create(null), ...items);
}

function excluded(d, yaml) {
    const value = d.custom_exclude_body ? yaml.parse(d.custom_exclude_body) : null;
    return Array.isArray(value) ? value : typeof value === 'string' ? [value] : Object.keys(value ?? {});
}

function conflicts(body) {
    const keys = ['thinking','reasoning','thinkingConfig','thinking_config','generationConfig','generation_config'];
    return [body, body.extra_body, body.extra_body?.google, body.google].some(obj =>
        obj && typeof obj === 'object' && keys.some(k => Object.hasOwn(obj, k)));
}

// Keep explicit budgets and other thinking controls intact. An existing
// visibility preference alone is compatible with OpenRouter's effort field.
function routerConflict({reasoning = {}, ...rest}, effort) {
    return !reasoning || typeof reasoning !== 'object' || Array.isArray(reasoning) ||
        Object.keys(reasoning).some(k => k !== 'exclude' && !(k === 'effort' && reasoning.effort === effort)) ||
        'reasoning_effort' in rest || conflicts(rest);
}

// Classify only what ST is about to send. Never infer the upstream result.
export function routeOf(d, s, yaml) {
    if (s.mode === 'observe') return 'observe';
    if (s.mode === 'prompt' || s.mode === 'preset') return 'prompt';
    const effort=effortFor(d.model,s);
    if (s.nativeForward) {
        try { return nativeRoute(d,s,yaml,effort); } catch { return 'skip'; }
    }
    if (d.chat_completion_source === 'openai') {
        if (d.reasoning_effort !== effort) return 'skip';
        return d.puppy_openai?.route === 'google' ? 'google' : 'openai';
    }
    if (d.chat_completion_source === 'vertexai') {
        const sent=d.reasoning_effort==='min' ? 'minimal' : d.reasoning_effort;
        return d.puppy_neon && d.puppy_neon_low && sent===effort ? 'vertex' : 'skip';
    }
    if (d.chat_completion_source === 'openrouter') return d.reasoning_effort === effort ? 'openrouter' : 'skip';
    try {
        const body = parseBody(d.custom_include_body, yaml);
        const keys = excluded(d, yaml);
        if (body.model && body.model !== d.model) return 'skip';
        if (isOpenRouter(d)) {
            return !keys.includes('reasoning') && !d.reasoning_effort && !routerConflict(body,effort) &&
                body.reasoning?.effort === effort ? 'openrouter' : 'skip';
        }
        if (s.transport === 'google') {
            return !keys.includes('extra_body') && !d.reasoning_effort && !body.reasoning_effort &&
                body.extra_body?.google?.thinking_config?.thinking_level === effort ? 'google' : 'skip';
        }
        return !keys.includes('reasoning_effort') && body.reasoning_effort === effort && !conflicts(body) ? 'standard' : 'skip';
    } catch { return 'skip'; }
}

export function prepare(d, s, yaml, effective, vertexMenu) {
    if (!matches(d, s) || !['low', 'soft', 'prompt', 'direct', 'preset','params'].includes(s.mode)) return '';
    s=effectiveSettings(s);
    const effort=effortFor(d.model,s);
    const label=effort.toUpperCase();
    const patch = {};
    const notes = [];
    const low = s.mode !== 'prompt' && s.mode !== 'preset';
    const marker = route => ({source:d.chat_completion_source,model:d.model,route,effort});
    const vertex = d.chat_completion_source === 'vertexai';
    const router = isOpenRouter(d);
    const usage = s.usage && d.stream && !vertex && !router;
    if (router) notes.push('OpenRouter');
    if (s.nativeForward) {
        try {
            const route = nativeRoute(d,s,yaml,low ? effort : null,patch);
            if (low) notes.push(route === 'skip' ? 'Tham số bổ sung xung đột hoặc bị loại trừ, đã bỏ qua mức suy luận' : 'Hỗ trợ gốc · Đã ghi '+label);
            else if (patch.custom_include_body) notes.push('Đã yêu cầu usage');
        } catch { return 'Lỗi phân tích tham số bổ sung, giữ nguyên yêu cầu gốc'; }
    } else if (vertex) {
        // Keep the v1.3 marker names for servers with the original Neon patch.
        patch.puppy_neon = true;
        notes.push('Vertex AI');
        if (low) {
            patch.puppy_neon_low = true;
            patch.reasoning_effort = vertexEffort(effort,vertexMenu);
            notes.push('Đã yêu cầu '+label+', Chưa xác nhận chuyển tiếp');
        }
    } else if (d.chat_completion_source === 'openai') {
        // Native OpenAI ignores custom YAML and can filter effort by model.
        notes.push('OpenAI');
        if (low) {
            patch.reasoning_effort = effort;
            patch.puppy_openai = marker(s.openaiTransport==='google' ? 'google' : 'openai');
            if (s.openaiTransport==='google') notes.push('Chế độ Google');
            notes.push('Đã yêu cầu '+label+', Chưa xác nhận chuyển tiếp');
        }
    } else if (d.chat_completion_source === 'openrouter') {
        // ST maps this field to reasoning.effort and include_reasoning to
        // reasoning.exclude. Leave the latter and provider routing to ST.
        if (low) {
            patch.reasoning_effort = effort;
            notes.push('Đã yêu cầu '+label);
        }
    } else if (low || usage) {
        try {
            const body = parseBody(d.custom_include_body, yaml);
            if (body.model && body.model !== d.model) return 'Body bổ sung ghi đè model, đã bỏ qua';
            const keys = excluded(d, yaml);
            let injected = false;
            if (low) {
                if (router) {
                    if (keys.includes('reasoning')) notes.push('Danh sách loại trừ đã chặn tham số OpenRouter');
                    else if (routerConflict(body,effort)) notes.push('Đã có cấu hình suy luận, bỏ qua chèn tham số');
                    else {
                        body.reasoning = {...body.reasoning, effort};
                        injected = true;
                        notes.push('Đã yêu cầu '+label);
                    }
                } else if (conflicts(body) || ('reasoning_effort' in body && body.reasoning_effort !== effort)) notes.push('Đã có cấu hình suy luận, bỏ qua chèn tham số');
                else if (s.transport === 'google') {
                    const extra = body.extra_body ?? {};
                    const google = extra.google ?? {};
                    if (keys.includes('extra_body')) notes.push('Danh sách loại trừ đã chặn tham số Google');
                    else if ('reasoning_effort' in body || [extra,google].some(x => typeof x !== 'object' || Array.isArray(x))) {
                        notes.push('Tham số bổ sung xung đột, bỏ qua chèn Google');
                    } else {
                        const config = {thinking_level:effort};
                        if (s.mode!=='params') config.include_thoughts=false;
                        body.extra_body = {...extra, google: {...google, thinking_config: config}};
                        injected = true;
                        notes.push('Chế độ Google · Đã yêu cầu '+label+(s.mode==='params'?'':' · Không yêu cầu tóm tắt suy luận'));
                    }
                } else if (keys.includes('reasoning_effort')) notes.push('Danh sách loại trừ đã chặn '+label);
                else {
                    patch.reasoning_effort = body.reasoning_effort = effort;
                    injected = true;
                    notes.push('Đã yêu cầu '+label);
                }
            }
            if (usage && !keys.includes('stream_options')) {
                const so = body.stream_options ?? {};
                if (typeof so === 'object' && !Array.isArray(so)) {
                    body.stream_options = { ...so, include_usage: true };
                    notes.push('Đã yêu cầu usage');
                }
            }
            if (injected || (usage && body.stream_options?.include_usage)) {
                patch.custom_include_body = yaml.stringify(body);
                if (injected && !router) {
                    patch.puppy_openai = marker(s.transport);
                    notes.push('Chưa xác nhận chuyển tiếp');
                }
                // Only remove the competing ST field on the outbound copy after serialization succeeds.
                if (injected && (router || s.transport === 'google')) delete d.reasoning_effort;
            }
        } catch {
            return 'Lỗi phân tích body tùy chỉnh, giữ nguyên yêu cầu gốc';
        }
    }
    const plan = s.mode==='params' ? s : effective ?? withPresetMinimum(s, d.messages, d.type);
    const [head,tail,footer] = instructionParts(plan);
    if (plan.footerSkip) notes.push('Đã bỏ qua khóa CoT ('+plan.footerSkip+')');
    if ((head || tail || footer) && Array.isArray(d.messages)) {
        patch.messages = addHints(d.messages,head,tail,footer);
        if (footer) notes.push('Khóa CoT tích hợp <'+plan.footerTag+'>');
        if (s.mode === 'direct') notes.push('Sáng tác trực tiếp');
        if (['soft','prompt'].includes(s.mode)) notes.push('Mục tiêu mềm ' + s.budget);
        if (s.preserve && s.protection !== 'check') notes.push(s.protection === 'full' ? 'Bảo vệ toàn diện' : s.protection === 'strong' ? 'Bảo vệ tăng cường' : 'Bảo vệ tiêu chuẩn');
    }
    Object.assign(d, patch);
    return notes.join(' · ') || 'Không chỉnh sửa';
}

// Rough length of returned fragments only. Never infer hidden usage from time,
// total output, signatures, or the visible preset. No text leaves the browser.
function textUnits(text) {
    let units = 0;
    for (const c of text) {
        const cp = c.codePointAt(0);
        if (cp < 128) units += 1;
        else if (cp >= 0x0300 && cp <= 0x036F) units += 0;
        else if (cp <= 0x024F || (cp >= 0x1E00 && cp <= 0x1EFF)) units += 1.5;
        else units += 4;
    }
    return units;
}

function measureFragment(r, text) {
    if (typeof text !== 'string' || !text || r.thoughts != null) return;
    r.fragmentUnits = (r.fragmentUnits || 0) + textUnits(text);
}

function collectFragments(r, msg, parts, elapsed) {
    const plain = [msg?.reasoning_content, msg?.reasoning, msg?.thinking].find(x => typeof x === 'string' && x);
    const details = Array.isArray(msg?.reasoning_details) ? msg.reasoning_details.filter(d =>
        (d?.type === 'reasoning.text' && typeof d.text === 'string' && d.text) ||
        (d?.type === 'reasoning.summary' && typeof d.summary === 'string' && d.summary)) : [];
    const thoughts = parts.filter(p => p?.thought === true && p.text);
    if (!plain && !details.length && !thoughts.length) return;
    if (r.stream) {
        r.reasoningAt ??= elapsed;
        r.last = elapsed;
    }
    // Relays often duplicate one fragment in several fields of the same event.
    if (plain) measureFragment(r, plain);
    else if (thoughts.length) {
        for (const p of thoughts) measureFragment(r, p.text);
    } else {
        for (const detail of details) {
            if (detail?.type === 'reasoning.text') measureFragment(r, detail.text);
            if (detail?.type === 'reasoning.summary') measureFragment(r, detail.summary);
        }
    }
}

export function fragmentEstimate(r) {
    return r.thoughts == null && r.fragmentUnits > 0 ? Math.ceil(r.fragmentUnits / 4) : undefined;
}

// Only count letters and digits inside the visible preset block. Carry at
// most a short partial tag across SSE boundaries, never retain message text.
export function countPreset(r, text) {
    if (typeof text !== 'string' || !text || r.ambiguous) return;
    let tag = r.tag || '';
    const auto = r.tagMode === 'auto';
    const options = r.tagOptions || [];
    for (const c of text.normalize('NFC')) {
        if (c === '<') { tag = '<'; continue; }
        if (tag) {
            if (c === '>') {
                const name = tag.normalize('NFC').trim().split(/\s+/, 1)[0].slice(1);
                const selected = auto ? (options.length ? options.find(k => k.normalize('NFC').toLowerCase() === name)
                    : recognizable.test(name) && name) : (r.tagName || defaults.tagName).normalize('NFC');
                const matchedLower = r.matchedTag ? r.matchedTag.normalize('NFC').toLowerCase() : '';
                if (matchedLower && name === '/' + matchedLower && r.chars != null && !r.closed) {
                    r.closed = true;
                } else if (selected && name === selected.normalize('NFC').toLowerCase() && !tag.endsWith('/')) {
                    if (matchedLower && name !== matchedLower) {
                        r.ambiguous = true;
                        r.matches = [r.matchedTag, selected];
                        delete r.chars;
                        r.closed = false;
                        tag = '';
                        break;
                    }
                    if (r.chars != null && !r.closed) r.malformed = true;
                    else r.sections = (r.sections || 0) + 1;
                    r.matchedTag = selected;
                    r.chars ??= 0;
                    // A subsequent block of the same name continues the count.
                    // Text between blocks is never counted as part of either.
                    delete r.closed;
                    delete r.afterPreset;
                }
                tag = '';
                continue;
            }
            if (tag.length < 220 && c !== '\n') { tag += c.toLowerCase(); continue; }
            tag = '';
        }
        if (r.closed && c.trim()) r.afterPreset = true;
        if (!r.closed && r.chars != null && /[\p{L}\p{N}]/u.test(c)) r.chars++;
    }
    if (tag) r.tag = tag;
    else delete r.tag;
}

// Count visible text incrementally, including markup split across stream frames.
export function countOutput(r, text, done = false) {
    const value = ((r.partialTag || '') + text).normalize('NFC');
    const tail = done ? null : value.match(/<\/?(?:[\p{L}_][^<>\n]{0,220})?$/u);
    r.partialTag = tail?.[0] || '';
    const plain = value.slice(0, value.length - r.partialTag.length).replace(/<\/?[\p{L}_][^<>\n]{0,220}>/gu, '');
    r.outputChars += plain.match(/[\p{L}\p{N}]/gu)?.length || 0;
}

export function collect(data, r, elapsed) {
    readRoute(r.modelRoute, data);
    const current = collectUsage(data, r);
    const choice = data?.choices?.[0];
    const delta = choice?.delta;
    const candidate = data?.candidates?.[0];
    const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
    if (current) collectFragments(r, delta ?? choice?.message, parts, elapsed);
    const content = delta?.content ?? choice?.message?.content ?? choice?.text ??
        parts.filter(part => !part.thought).map(part => part.text || '').join('');
    if (r.words > 0 || r.protect || r.watch) countPreset(r, content);
    if (r.outputChars != null && typeof content === 'string' && content) countOutput(r, content);
    if (r.outputUnits != null && typeof content === 'string' && content) r.outputUnits += textUnits(content);
    if (r.watch && typeof content === 'string' && content.length) {
        r.received = (r.received || 0) + content.length;
        if (content.trim()) r.wrote = true;
    }
    if (delta?.tool_calls || delta?.function_call || parts.some(p => p.functionCall)) r.tools = true;
    if (candidate?.finishReason && candidate.finishReason !== 'FINISH_REASON_UNSPECIFIED') {
        r.finish = ({STOP:'stop', MAX_TOKENS:'length', SAFETY:'content_filter'})[candidate.finishReason] || candidate.finishReason;
        if (!['stop','length','content_filter'].includes(r.finish)) r.error = true;
    }
    if (data?.promptFeedback?.blockReason) r.error = true;
    if (delta?.content || (r.stream && content)) {
        r.first ??= elapsed;
        r.last = elapsed;
    }
    if (choice?.finish_reason) {
        const reason = String(choice.finish_reason).toLowerCase();
        r.finish = ['max_tokens','max_output_tokens'].includes(reason) ? 'length' : reason;
        if (!['stop','length','content_filter','tool_calls','function_call','end_turn'].includes(r.finish)) r.unconfirmed = true;
    }
    if (data?.error || data?.type === 'error') r.error = true;
}

// ST may pipe SSE without forwarding the upstream Content-Type header.
// Parse a clone only. Keep counters and timestamps, never a transcript.
export async function readUsage(response, r, elapsed, stop) {
    const type = response.headers.get('content-type')?.toLowerCase() ?? '';
    // ST chooses its SSE reader by request mode. Some gateways label SSE as JSON.
    const streaming = r.stream || type.includes('event-stream');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const cancel = () => { reader.cancel().catch(() => {}); };
    stop?.addEventListener('abort', cancel, {once:true});
    let tail = '';
    let partial = '';
    let seen = false;
    let sse = false;
    let deltaFrame = false;
    const consume = line => {
        if (!line.trim()) {
            if (sse) partial = '';
            return;
        }
        if (line.startsWith('data:')) {
            sse = true;
            line = line.slice(5).trimStart();
        } else if (sse || /^(?:event:|id:|retry:|:)/.test(line)) return;
        if (line.trim() === '[DONE]') return true;
        if (!partial && !line.trimStart().startsWith('{')) return;
        partial += line + '\n';
        if (partial.length > 2000000) throw Error('Oversized event');
        if (!line.trimEnd().endsWith('}')) return;
        let data;
        try { data = JSON.parse(partial); } catch { return; }
        partial = '';
        if (data?.choices?.[0]?.delta) deltaFrame = true;
        collect(data, r, elapsed());
        seen = true;
    };
    try {
        while (!stop?.aborted) {
            const {done, value} = await reader.read();
            if (stop?.aborted) return;
            if (value?.byteLength && r.headersAt != null) r.packetAt ??= elapsed();
            tail += decoder.decode(value, {stream:!done});
            if (!streaming) {
                if (!done) continue;
                collect(JSON.parse(tail), r, elapsed());
                return;
            }
            // A CRLF can straddle two chunks. Keep a trailing CR for the next read.
            const cr = !done && tail.endsWith('\r');
            const lines = (cr ? tail.slice(0,-1) : tail).split(/\r\n|\r|\n/);
            tail = done ? '' : lines.pop();
            if (cr) tail += '\r';
            if (tail.length > 2000000) throw Error('Oversized event');
            for (const line of lines) if (consume(line)) return;
            if (done) {
                if (!seen) throw Error('Missing response');
                if ((sse || deltaFrame) && !r.finish && !r.error && r.thoughts == null && r.total == null) r.unconfirmed = true;
                break;
            }
        }
    } finally {
        stop?.removeEventListener('abort', cancel);
        cancel();
    }
}

export function phase(r, done) {
    if (r.resumeState) return r.resumeState;
    if (r.failure) return r.failure;
    if (r.error) return 'Lỗi API';
    if (r.finish === 'length') return 'Đạt giới hạn xuất';
    if (r.finish === 'content_filter') return 'Nội dung bị lọc';
    if (r.statsLost && done) return r.localDone ? 'SillyTavern đã xuất · Thống kê thiếu' : 'Đọc thống kê bị gián đoạn';
    if (r.unconfirmed) return 'Luồng kết thúc, thiếu dấu hoàn tất';
    if (done) return 'Hoàn tất';
    if (r.finish) return 'Chờ luồng kết thúc';
    if (r.first != null || r.localAt != null) return 'Đang xuất chính văn';
    if (r.reasoningAt != null) return 'Đã nhận đoạn suy luận';
    return r.stream ? 'Chờ chữ đầu chính văn' : 'Chờ phản hồi đầy đủ';
}

function shortTime(seconds, precise = false) {
    if (seconds == null) return '—';
    if (seconds >= 1000) return Math.floor(seconds / 60) + 'm';
    if (!precise && seconds > 0 && seconds < 1) return '<1s';
    return (precise && seconds < 100 ? seconds.toFixed(1) : Math.round(seconds)) + 's';
}

function shortTokens(exact, estimate) {
    const n = exact ?? estimate;
    if (n == null) return '—';
    const value = n >= 999500 ? +(n / 1000000).toFixed(1) + 'm'
        : n >= 100000 ? Math.round(n / 1000) + 'k'
        : n >= 1000 ? +(n / 1000).toFixed(1) + 'k' : String(n);
    return (exact == null ? '≈' : '') + value + ' T';
}

export function liveStats(r, now, done) {
    const elapsed = now;
    const local = r.first == null && r.localAt != null;
    const writing = r.first != null || local;
    const thinking = !writing && r.reasoningAt != null;
    const gap = now - (r.last ?? now);
    const first = shortTime(r.first ?? r.localAt);
    const output = shortTokens(done ? r.total ?? r.candidates : undefined,
        r.outputUnits > 0 ? Math.ceil(r.outputUnits / 4) : undefined);
    const reason = shortTokens(r.thoughts, fragmentEstimate(r));
    let label = writing ? 'Đang xuất' : thinking ? 'Đang nghĩ' : 'Đang chờ';
    let tone = writing ? 'writing' : thinking ? 'thinking' : 'waiting';
    let key = thinking ? 'Suy luận' : local ? 'ST ra chữ' : writing ? 'Chữ đầu ' + first : 'Chữ đầu';
    let detail = thinking ? reason : writing ? output : '—';
    if (local) detail = '≈' + first;
    if (r.resumeState) {
        label = r.resumeState.includes('chuẩn bị') ? 'Chờ viết tiếp' : r.resumeState.includes('thử') ? 'Đang viết tiếp' : 'Không viết tiếp';
        tone = 'paused';
    } else if (done || r.error || r.failure || r.finish) {
        const issue = ['Đã dừng','已停止'].includes(r.failure) ? 'Đã dừng' : r.failure || r.error ? 'Bị lỗi'
            : r.finish === 'length' ? 'Chạm trần' : r.finish === 'content_filter' ? 'Bị lọc'
            : r.statsLost ? 'Thiếu thống kê' : r.unconfirmed ? 'Ngắt luồng' : null;
        label = issue ?? (done ? 'Hoàn tất' : 'Đang chốt');
        tone = issue ? 'paused' : done ? 'complete' : 'writing';
        if (!writing && output !== '—') {
            key = 'Xuất';
            detail = output;
        }
    } else if (r.stream && writing && !local && !r.statsLost && gap >= 10 && !r.tools) {
        label = 'Tạm dừng';
        tone = 'paused';
        key = 'Xuất';
        detail = output;
        now = gap;
    }
    const span = elapsed-(r.first ?? r.localAt);
    const chars = r.outputChars || 0;
    const metrics = {elapsed:shortTime(elapsed,true),first:'Đầu '+(local?'≈':'')+first,
        chars:(chars>=1000 ? (chars/1000).toFixed(1)+'k' : chars)+' ký tự',tokens:output.replace(' T','T'),
        speed:span>=1 && chars && r.stream ? Math.round(chars/span)+' kt/s' : '— kt/s'};
    return {label, time: shortTime(now, true), key, detail, tone,metrics};
}

export function compare(r, done) {
    if (r.thoughts == null) {
        if (fragmentEstimate(r) != null) return 'Chỉ ước tính từ đoạn trả về';
        if (!done) return 'Chờ trả về usage';
        if (r.statsLost) return 'Không đọc được thinking tokens';
        if (r.failure || r.error) return 'Thống kê không khả dụng';
        if (r.total != null || r.candidates != null) return 'Không trả về mục thinking riêng';
        return r.stream && !r.vertex && !r.openrouter && !r.openai && !['observe','params'].includes(r.mode) && !r.requested ? 'Chưa trả về, có thể bật Kèm thống kê usage khi streaming bên dưới' : 'API không trả về thinking tokens';
    }
    if (!done) return 'API đã trả về usage';
    if (r.resumeState || r.failure || r.error || r.statsLost || r.unconfirmed || r.finish === 'length' || r.finish === 'content_filter') return 'Chỉ là usage đã trả về';
    if (r.target == null) return 'Chưa đặt mục tiêu mềm';
    const difference = r.thoughts - r.target;
    if (difference === 0) return 'Đạt đúng mục tiêu';
    return difference > 0 ? 'Vượt quá ' + difference + ' tokens' : 'Thấp hơn mục tiêu ' + (-difference) + ' tokens';
}
