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
    if (p.preview) {
        p.preview.pause();
        p.preview.removeAttribute("src");
        p.preview.remove();
        p.preview = null;
    }
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
if (matchMedia("(hover: hover)").matches) {
    const previewObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) stopPreview(entry.target);
        }
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) posters.forEach(stopPreview);
    });
    reduced.addEventListener("change", () => posters.forEach(stopPreview));
    posters.forEach(p => {
        previewObserver.observe(p);
        p.addEventListener("mouseenter", () => {
            if (reduced.matches || document.hidden || player.open) return;
            p.timer = setTimeout(() => {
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

const screenElement = document.querySelector(".screen");
const motion = document.getElementById("motion");
const narrow = matchMedia("(max-width: 700px)");
const loops = [...document.querySelectorAll(".film")].map((film, i) => {
    const originals = [...film.children];
    film.append(...[...originals, ...originals].map(frame => frame.cloneNode()));
    film.classList.add("loop");
    const frames = [{ transform: "translateX(0)" }, { transform: "translateX(-33.333333%)" }];
    return film.animate(i ? frames.reverse() : frames, {
        duration: i ? 42000 : 36000, iterations: Infinity
    });
});
let visible = false;
function updateMotion() {
    const active = visible && !document.hidden && !player.open &&
        !reduced.matches && !motion.classList.contains("paused");
    loops.forEach((loop, i) => {
        if (active && (!i || !narrow.matches)) loop.play();
        else loop.pause();
    });
}
motion.hidden = false;
motion.addEventListener("click", () => {
    const paused = motion.classList.toggle("paused");
    motion.setAttribute("aria-label", paused ? "Play filmstrip" : "Pause filmstrip");
    updateMotion();
});
new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateMotion();
}).observe(screenElement);
new MutationObserver(updateMotion).observe(player, { attributeFilter: ["open"] });
document.addEventListener("visibilitychange", updateMotion);
reduced.addEventListener("change", updateMotion);
narrow.addEventListener("change", updateMotion);
updateMotion();

screenElement.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    const bounds = screenElement.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    screenElement.style.setProperty("--offset", (0.5 - x) * 32 + "px");
});
screenElement.addEventListener("pointerleave", () => screenElement.style.removeProperty("--offset"));
