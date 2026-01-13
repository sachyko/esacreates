"use strict";

/*(---これより下を消す---)*/
document.addEventListener("DOMContentLoaded", function () {
	const buttons = document.querySelectorAll(".tab-button");
	const contents = document.querySelectorAll(".tab-content-container");

	buttons.forEach((button) => {
		button.addEventListener("click", () => {
			buttons.forEach((btn) => btn.classList.remove("active"));
			button.classList.add("active");
			contents.forEach((content) => content.classList.remove("active"));
			const targetId = button.dataset.tab;
			document.getElementById(targetId).classList.add("active");
		});
	});
});

const modalOverlay = document.getElementById("modalOverlay");
const modalImage = document.getElementById("modalImage");
const modalClose = document.getElementById("modalClose");

if (modalOverlay && modalImage && modalClose) {
	const openModal = (src) => {
		modalImage.removeAttribute("width");
		modalImage.removeAttribute("height");
		modalImage.src = src;
		modalOverlay.classList.add("active");
		document.body.classList.add("modal-open");
	};

	const closeModal = () => {
		modalOverlay.classList.remove("active");
		document.body.classList.remove("modal-open");
		modalImage.src = "";
	};

	document
		.querySelectorAll(".resultsImages .effect1, .resultsImages .effect2")
		.forEach((img) => {
			img.addEventListener("click", () => openModal(img.src));
		});

	modalClose.addEventListener("click", closeModal);
	modalOverlay.addEventListener("click", (e) => {
		if (e.target === modalOverlay) closeModal();
	});
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") closeModal();
	});
}

/* ===== Mobile menu toggle + hamburger → X ===== */
const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobileMenu");
const menuClose = document.getElementById("menuClose"); // optional

function closeMobileMenu() {
	if (!mobileMenu) return;
	mobileMenu.classList.remove("show");
	hamburger?.classList.remove("active");
	hamburger?.setAttribute("aria-expanded", "false");
	document.body.classList.remove("no-scroll");
	setTimeout(measureNav, 300);
}

hamburger?.addEventListener("click", () => {
	const opening = !mobileMenu.classList.contains("show");
	mobileMenu.classList.toggle("show");
	hamburger.classList.toggle("active");
	hamburger.setAttribute("aria-expanded", opening ? "true" : "false");
	document.body.classList.toggle("no-scroll", opening);
	measureNav();
});
menuClose?.addEventListener("click", closeMobileMenu);

document.querySelectorAll(".nav-link").forEach((a) => {
	a.addEventListener("click", () => closeMobileMenu());
});

document.querySelectorAll("[data-target]").forEach((el) => {
	el.addEventListener("click", () => {
		const id = el.getAttribute("data-target");
		const section = document.getElementById(id);
		if (section) section.scrollIntoView({ behavior: "smooth" });
		closeMobileMenu();
	});
});

window.addEventListener("scroll", () => {
	if (mobileMenu?.classList.contains("show")) closeMobileMenu();
});
window.addEventListener("hashchange", closeMobileMenu);
window.addEventListener("resize", () => {
	if (window.innerWidth >= 769) closeMobileMenu();
});
document.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && mobileMenu?.classList.contains("show")) {
		closeMobileMenu();
	}
});

/* ===== keep a spacer equal to the fixed header height ===== */
const navEl = document.getElementById("siteNav");
const navSpacer = document.querySelector(".nav-spacer");

function measureNav() {
	if (!navEl || !navSpacer) return;
	const h = navEl.offsetHeight;
	document.documentElement.style.setProperty("--nav-h", h + "px");
	navSpacer.style.height = h + "px";
}
window.addEventListener("load", measureNav);
window.addEventListener("resize", measureNav);
document.addEventListener("DOMContentLoaded", measureNav);

/* ✅ NEW: watch for any header height changes (fonts, class toggles, etc.) */
const ro =
	window.ResizeObserver && navEl
		? new ResizeObserver(() => measureNav())
		: null;
ro?.observe(navEl);

// Re-measure after web fonts load (can change layout height)
if (document.fonts && typeof document.fonts.ready?.then === "function") {
	document.fonts.ready.then(measureNav);
}

/* ===== Header Color/CTA Scroll Logic (Mobile Icons & Desktop CTA) ===== */
const MOBILE_MAX = 768;
const COLOR_SCROLL_Y = 790; // desktop CTA threshold
const MOBILE_ICON_SCROLL_Y = 696; // mobile phone/mail threshold

const cta = document.getElementById("desktopCTA");
const spPhone = document.getElementById("spPhone");
const spMail = document.getElementById("spMail");

function applyDesktopCTA(past) {
	if (!cta || window.innerWidth <= MOBILE_MAX) return;
	cta.classList.toggle("is-scrolled", !!past);
}

function applyMobileIcons(past) {
	if (!spPhone || !spMail) return;
	spPhone.classList.toggle("is-pink", !!past);
	spMail.classList.toggle("is-pink", !!past);
}

/* ✅ UPDATED: only shrink/toggle .scrolled on desktop */
function onScroll() {
	if (!navEl) return;

	const pastDesktop = window.scrollY >= COLOR_SCROLL_Y;
	const pastMobile = window.scrollY >= MOBILE_ICON_SCROLL_Y;
	const isMobile = window.innerWidth <= MOBILE_MAX;

	if (isMobile) {
		// Mobile: do NOT shrink header; only color the icons
		navEl.classList.remove("scrolled");
		applyMobileIcons(pastMobile);
		cta?.classList.remove("is-scrolled"); // ensure desktop CTA is off
	} else {
		// Desktop: normal behavior
		navEl.classList.toggle("scrolled", pastDesktop);
		applyDesktopCTA(pastDesktop);
		applyMobileIcons(false); // reset mobile icon state
	}

	// Keep spacer in sync with any height change
	if (!isMobile) measureNav();
}

document.addEventListener("DOMContentLoaded", onScroll);
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

/* ====== Solution swiper (mobile only) ====== */
document.addEventListener("DOMContentLoaded", () => {
	const root = document.querySelector(".solution-swiper");
	if (!root) return;

	const mq = window.matchMedia("(max-width: 430px)");
	let swiper = null;

	function mount() {
		if (swiper) return;
		// eslint-disable-next-line no-undef
		swiper = new Swiper(".solution-swiper", {
			slidesPerView: 1,
			centeredSlides: false,
			spaceBetween: 0,
			loop: true,
			grabCursor: true,
			pagination: {
				el: ".solution-swiper .swiper-pagination",
				clickable: true,
			},
			navigation: {
				nextEl: ".solution-swiper .swiper-button-next",
				prevEl: ".solution-swiper .swiper-button-prev",
			},
		});
	}

	function unmount() {
		if (!swiper) return;
		swiper.destroy(true, true);
		swiper = null;
	}

	function sync() {
		if (mq.matches) mount();
		else unmount();
	}

	sync();

	if (typeof mq.addEventListener === "function") {
		mq.addEventListener("change", sync);
	} else {
		/** @type {any} */ (mq).addListener?.(sync);
	}

	window.addEventListener("load", sync);
	window.addEventListener("orientationchange", () => setTimeout(sync, 0));
});

/* ===== Mobile-only accordion for 対応機器 ===== */
(function () {
	const mq = window.matchMedia("(max-width: 430px)");
	let bound = false;

	function setupMobileAccordions() {
		if (bound) return;
		const boxes = document.querySelectorAll(
			".productDetailsSection .device-box"
		);
		boxes.forEach((box) => {
			const header = box.querySelector(".device-header.js-accordion");
			const content = box.querySelector(".device-content");
			const icon = box.querySelector(".acc-icon");
			if (!header || !content || !icon) return;

			header.setAttribute("aria-expanded", "false");
			icon.classList.remove("fa-minus");
			icon.classList.add("fa-plus");
			box.classList.remove("is-open");
			content.style.maxHeight = "0px";

			header.addEventListener("click", () => {
				const isOpen = box.classList.toggle("is-open");
				header.setAttribute("aria-expanded", isOpen ? "true" : "false");
				if (isOpen) {
					content.style.maxHeight = content.scrollHeight + "px";
					icon.classList.remove("fa-plus");
					icon.classList.add("fa-minus");
				} else {
					content.style.maxHeight = "0px";
					icon.classList.remove("fa-minus");
					icon.classList.add("fa-plus");
				}
			});
		});
		bound = true;
	}

	function teardownToDesktop() {
		document
			.querySelectorAll(".productDetailsSection .device-box")
			.forEach((box) => {
				const header = box.querySelector(".device-header.js-accordion");
				const content = box.querySelector(".device-content");
				const icon = box.querySelector(".acc-icon");
				if (header) header.setAttribute("aria-expanded", "false");
				if (box) box.classList.remove("is-open");
				if (content) content.style.maxHeight = "";
				if (icon) {
					icon.classList.remove("fa-minus");
					icon.classList.add("fa-plus");
				}
			});
		bound = false;
	}

	function sync() {
		if (mq.matches) setupMobileAccordions();
		else teardownToDesktop();
	}

	sync();

	if (typeof mq.addEventListener === "function") {
		mq.addEventListener("change", sync);
	} else {
		/** @type {any} */ (mq).addListener?.(sync);
	}
})();
