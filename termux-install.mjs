// Invoked locally by the user, from the SillyTavern root. No server, remote
// requests, package installation, or access to account settings is required.
import { webcrypto, randomUUID } from 'node:crypto';
import { lstat, readFile, writeFile, rename, unlink, realpath, chmod } from 'node:fs/promises';
import { resolve, basename } from 'node:path';
import { planPatch } from './vertex-installer.js';

globalThis.crypto ??= webcrypto;
const target = resolve(await realpath('.'), 'src/endpoints/backends/chat-completions.js');

async function checkedRead() {
    const meta = await lstat(target);
    if (!meta.isFile() || meta.size > 256 * 1024 || await realpath(target) !== target) {
        throw new Error('Tệp đích không đúng yêu cầu.');
    }
    return {bytes:await readFile(target), mode:meta.mode & 0o777};
}

async function main(action) {
    if (!['install','remove'].includes(action)) throw new Error('Vui lòng chọn cài đặt hoặc gỡ bỏ.');
    const {bytes, mode} = await checkedRead();
    const plan = await planPatch({name:basename(target), size:bytes.length, arrayBuffer:async()=>bytes}, {removeOnly:action === 'remove'});
    if (action === 'install' && plan.uninstall) {
        console.log('Đã cài sẵn patch chuyển tiếp hiện tại, không cần cài lại.');
        return;
    }
    if (action === 'remove' && !plan.uninstall) {
        console.log('Đã là bản gốc của SillyTavern, không cần gỡ.');
        return;
    }
    const id = randomUUID();
    const backup = target + '.puppy-' + id + '.bak';
    const temp = target + '.puppy-' + id + '.tmp';
    const next = Buffer.from(plan.after);
    await writeFile(backup, bytes, {flag:'wx', mode:0o600});
    if (!(await readFile(backup)).equals(bytes)) throw new Error('Kiểm tra bản sao lưu thất bại, đã dừng.');
    console.log('Bản sao lưu tệp gốc: ' + backup);
    let staged = false;
    try {
        await writeFile(temp, next, {flag:'wx', mode:0o600});
        staged = true;
        await chmod(temp, mode);
        if (!(await readFile(temp)).equals(next)) throw new Error('Kiểm tra tệp tạm thất bại, đã dừng.');
        if (!(await checkedRead()).bytes.equals(bytes)) throw new Error('Tệp đã thay đổi, vui lòng kiểm tra lại.');
        await rename(temp, target);
        staged = false;
        if (!(await checkedRead()).bytes.equals(next)) throw new Error('Chưa xác nhận ghi thành công, vui lòng kiểm tra bản sao lưu ở trên.');
    } finally {
        if (staged) await unlink(temp).catch(()=>{});
    }
    console.log((action === 'install' ? 'Đã cài đặt patch chuyển tiếp' : 'Đã khôi phục tệp gốc SillyTavern') + ', kiểm tra hợp lệ. Vui lòng khởi động lại SillyTavern.');
}

main(process.argv[2]).catch(error=>{
    console.error('Cún con · ' + (error.code === 'ENOENT' ? 'Không tìm thấy tệp SillyTavern, vui lòng chạy trong thư mục gốc của SillyTavern.' : error.message));
    process.exitCode = 1;
});
