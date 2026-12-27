import assert from 'node:assert/strict';
import { test } from 'node:test';
import { battleReport } from '../battle.js';

const report = values => battleReport({id:'2', status:'Hoàn tất', stream:true, headersAt:82, first:83,
    thoughts:0, target:0, protect:true, closed:true, chars:3256, words:3000, ...values});

test('PVP uses header wait and time to first text separately, even on dual success', () => {
    const row = report();
    assert.equal(row.title,'Đạt chuẩn kép');
    assert.match(row.text,/82 giây.*PVP.*1 giây.*Native Thinking.*0 tokens.*CoT của preset/);
    assert.match(report({thoughts:128,target:256}).text,/128 tokens.*không vượt mục tiêu/);
    assert.equal(report({headersAt:30,first:40,protect:false}).title,'Sống sót qua PVP');
    for (const [headersAt,first] of [[29,30],[30,41],[82,80],[undefined,83]]) {
        assert.doesNotMatch(report({headersAt,first}).text,/nghi vấn|như đang đánh/);
    }
    assert.doesNotMatch(report({stream:false,duration:92}).text,/PVP/);
    assert.equal(report({headersAt:1,first:3,protect:false}).title,'Ra chữ siêu tốc');
});

test('overruns, missing counters and preset shortfalls preserve the actual amounts', () => {
    assert.match(report({thoughts:1536,target:512}).text,/1536 tokens.*1024 tokens/);
    const unknown = report({thoughts:undefined,fragmentEstimate:42});
    assert.equal(unknown.title,'Chưa rõ usage');
    assert.doesNotMatch(unknown.text,/bằng 0|42|0 tokens/);
    assert.doesNotMatch(report({target:null,thoughts:800}).text,/ép xuống|vượt|không giữ nổi/);
    assert.match(report({chars:1200,words:2000}).text,/1200 ký tự.*800 ký tự/);
    for (const state of [{ambiguous:true},{malformed:true},{closed:false},{chars:0},{words:0}]) {
        assert.notEqual(report(state).title,'Đạt chuẩn kép');
    }
});

test('incomplete replies and route warnings do not claim success', () => {
    for (const status of ['Đã dừng','HTTP 429','Nội dung bị lọc','Đạt giới hạn xuất','Đọc thống kê bị gián đoạn']) {
        assert.equal(report({status}).title,'Tạm chưa chấm');
    }
    const modelRoute = {requested:'Carbon',first:'Flash Lite',last:'Flash Lite'};
    assert.match(report({modelRoute}).text,/Carbon.*Flash Lite.*không chấm điểm/);
    assert.equal(report({modelRoute:{...modelRoute,change:'Neon'}}).title,'ID model trả về thay đổi');
    assert.doesNotMatch(report({modelRoute:{...modelRoute,requested:'private'}}).text,/private/);
});

test('each record retains its wording while different IDs vary the report', () => {
    for (const row of [{},{protect:false,thoughts:23,target:128},{thoughts:null},{chars:1},{thoughts:125}]) {
        const copies = new Set();
        for (let i=0;i<50;i++) {
            const input = {...row,id:String(i)};
            assert.deepEqual(report(input), report({...input}));
            copies.add(report(input).text);
        }
        assert.ok(copies.size >= 5 && copies.size <= 10);
    }
});
