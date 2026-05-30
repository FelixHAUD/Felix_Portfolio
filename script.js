function toggleMenu() {
    const menu = document.querySelector(".menu-links");
    const icon = document.querySelector(".hamburger-icon");

    menu.classList.toggle("open");
    icon.classList.toggle("open");

    const isOpen = menu.classList.contains("open");
    icon.setAttribute("aria-expanded", isOpen);
}

// Close mobile menu when a link is clicked
document.querySelectorAll(".menu-links a").forEach(function (link) {
    link.addEventListener("click", function () {
        const menu = document.querySelector(".menu-links");
        const icon = document.querySelector(".hamburger-icon");
        if (menu.classList.contains("open")) {
            menu.classList.remove("open");
            icon.classList.remove("open");
            icon.setAttribute("aria-expanded", "false");
        }
    });
});
