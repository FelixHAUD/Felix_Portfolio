const player = document.getElementById("player");
const video = player.querySelector("video");
const title = document.getElementById("player-title");
const posters = [...document.querySelectorAll(".poster")];
let current = 0;

function play(i) {
    current = (i + posters.length) % posters.length;
    const p = posters[current];
    title.textContent = p.dataset.name;
    video.poster = p.querySelector("img").src;
    video.src = p.href;
    if (!player.open) player.showModal();
    video.play().catch(() => {});
}

posters.forEach((p, i) => {
    p.addEventListener("click", e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        stopPreview(p);
        play(i);
    });
});

document.getElementById("next").addEventListener("click", () => play(current + 1));
document.getElementById("close").addEventListener("click", () => player.close());
player.addEventListener("click", e => { if (e.target === player) player.close(); });
player.addEventListener("close", () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
    posters[current].focus({ preventScroll: true });
});

// Silent preview when a mouse rests on a poster.
function stopPreview(p) {
    clearTimeout(p.timer);
    p.querySelector("video")?.remove();
}
if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
    posters.forEach(p => {
        p.addEventListener("mouseenter", () => {
            p.timer = setTimeout(() => {
                const v = document.createElement("video");
                v.muted = v.loop = v.playsInline = true;
                v.src = p.href;
                v.addEventListener("playing", () => p.querySelector("img").after(v), { once: true });
                v.play().catch(() => {});
                p.preview = v;
            }, 250);
        });
        p.addEventListener("mouseleave", () => { stopPreview(p); if (p.preview) { p.preview.pause(); p.preview.removeAttribute("src"); p.preview = null; } });
    });
}
