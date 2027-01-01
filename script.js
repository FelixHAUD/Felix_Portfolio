const player = document.getElementById("player");
const video = player.querySelector("video");
const title = document.getElementById("player-title");
const posters = [...document.querySelectorAll(".poster")];
let current = 0;
let opener;

function play(i) {
    current = (i + posters.length) % posters.length;
    const p = posters[current];
    title.textContent = p.dataset.name;
    video.poster = p.querySelector("img").src;
    video.src = p.href;
    if (!player.open) player.showModal();
    updateMotion();
    video.play().catch(() => {});
}

posters.forEach((p, i) => {
    p.addEventListener("click", e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        opener = p;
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
    opener.focus({ preventScroll: true });
});

// Silent preview when a mouse rests on a poster.
function stopPreview(p) {
    clearTimeout(p.timer);
    if (p.preview) {
        p.preview.pause();
        p.preview.remove();
        p.preview.removeAttribute("src");
        p.preview.load();
        p.preview = null;
    }
}
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const intro = document.querySelector(".intro");
function updateMotion() {
    intro.classList.toggle("paused", document.hidden || player.open || !intro.classList.contains("visible"));
    if (document.hidden || player.open || !motion.matches) posters.forEach(stopPreview);
}
new IntersectionObserver(([entry]) => {
    intro.classList.toggle("visible", entry.isIntersecting);
    intro.classList.add("running");
    updateMotion();
}).observe(document.querySelector(".deck"));
document.addEventListener("visibilitychange", updateMotion);
motion.addEventListener("change", updateMotion);
player.addEventListener("close", updateMotion);

if (matchMedia("(hover: hover)").matches) {
    const visibility = new IntersectionObserver(entries => {
        for (const entry of entries) if (!entry.isIntersecting) stopPreview(entry.target);
    });
    posters.forEach(p => {
        visibility.observe(p);
        p.addEventListener("mouseenter", () => {
            p.timer = setTimeout(() => {
                if (!motion.matches || player.open || document.hidden) return;
                const v = document.createElement("video");
                v.muted = v.loop = v.playsInline = true;
                v.src = p.href;
                v.addEventListener("playing", () => { if (p.preview === v) p.querySelector("img").after(v); }, { once: true });
                v.play().catch(() => {});
                p.preview = v;
            }, 250);
        });
        p.addEventListener("mouseleave", () => stopPreview(p));
    });
}
