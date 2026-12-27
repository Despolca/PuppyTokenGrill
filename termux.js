// The shell command is static. Never interpolate page content, user input,
// browser URLs, or model output. Pin all three local modules before launch.
const digest = 'd8385b5cba34c3b4ca29cf3d3109ef3fc59896a7690928b4ad69870471b29eb7';
export function termuxCommand(remove = false) {
    return [
        '(set -e;',
        'if [ ! -f src/endpoints/backends/chat-completions.js ]; then',
        'set --; for r in "$HOME/SillyTavern" "$HOME/sillytavern" "$HOME/SillyTavern-release"; do',
        'if [ -f "$r/src/endpoints/backends/chat-completions.js" ] && ! [ "$r" -ef "$1" ]; then set -- "$@" "$r"; fi; done;',
        'if [ "$#" -ne 1 ]; then echo "Vui lòng vào thư mục gốc của SillyTavern rồi dán lệnh này"; exit 1; fi; cd "$1"; fi;',
        'for p in data/*/extensions/Puppy-ThinkLess public/scripts/extensions/third-party/Puppy-ThinkLess; do',
        'if [ -f "$p/termux-install.mjs" ]; then',
        'sum=$(cat "$p/termux-install.mjs" "$p/vertex-installer.js" "$p/openai-patch.js" | sha256sum);',
        'if [ "${sum%% *}" = "' + digest + '" ]; then',
        'node "$p/termux-install.mjs" ' + (remove ? 'remove' : 'install') + '; exit; fi; fi; done;',
        'echo "Không tìm thấy trình cài đặt của Cún khớp phiên bản, vui lòng cập nhật tiện ích và tải lại SillyTavern"; exit 1)',
    ].join(' ');
}

export function mountTermux(box) {
    if (!/Android/i.test(navigator.userAgent) && navigator.userAgentData?.platform !== 'Android'
        && !(/Linux/i.test(navigator.platform) && navigator.maxTouchPoints > 0)) return;
    box.hidden = false;
    const files = box.parentElement.querySelector('[data-file-install]');
    const other = box.querySelector('[data-termux-other]');
    files.hidden = true;
    other.onclick = () => {
        files.hidden = !files.hidden;
        other.textContent = files.hidden ? 'Dùng chọn tệp' : 'Ẩn chọn tệp';
        other.setAttribute('aria-expanded',String(!files.hidden));
    };
    const command = box.querySelector('textarea');
    const status = box.querySelector('[data-termux-status]');
    const show = box.querySelector('[data-termux-show]');
    const install = box.querySelector('[data-termux-copy]');
    const remove = box.querySelector('[data-termux-remove]');
    let action = 'cài đặt';
    const visible = value => {
        command.hidden = !value;
        show.textContent = (value ? 'Ẩn lệnh ' : 'Xem lệnh ') + action;
        show.setAttribute('aria-expanded',String(value));
    };
    command.value = termuxCommand();
    show.onclick = () => visible(command.hidden);
    install.onclick = () => copy(false);
    remove.onclick = () => copy(true);
    async function copy(uninstall) {
        install.disabled = remove.disabled = true;
        action = uninstall ? 'gỡ cài đặt' : 'cài đặt';
        const text = termuxCommand(uninstall);
        command.setAttribute('aria-label', 'Lệnh ' + action + ' Termux');
        command.value = text;
        visible(!command.hidden);
        status.textContent = '';
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            visible(true);
            command.focus();
            command.select();
            let copied = false;
            try { copied = document.execCommand('copy'); } catch { /* Manual selection remains available. */ }
            if (!copied) {
                status.textContent = 'Hãy nhấn giữ lệnh ' + action + ' phía trên, chọn tất cả rồi sao chép.';
                return;
            }
        } finally {
            install.disabled = remove.disabled = false;
        }
        status.textContent = 'Đã sao chép lệnh ' + action + '. Dán vào phiên Termux mới rồi nhấn Enter, ' +
            (uninstall ? 'xác nhận đã khôi phục bản gốc rồi khởi động lại SillyTavern.' : 'cài xong thì khởi động lại SillyTavern.');
    }
}
