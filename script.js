// @ts-nocheck

/* =========================================================
   bTWA-quizArena — Home Dashboard Controller (Production)
   ========================================================= */

const translations = {
    en: {
        greeting: "Welcome back",
        arena_tag: "LIVE QUIZ ARENA",
        hero_sub: "Challenge friends in real-time or test your knowledge solo.",
        level: "Level 1",
        play_now: "Play Now",
        solo: "Play Solo",
        solo_desc: "Offline practice & speed runs",
        create: "Create Room",
        create_desc: "Host up to 20 players",
        join: "Join Room",
        join_desc: "Enter code",
        public: "Public Games",
        public_desc: "Quick match",
        leaderboard: "Leaderboard",
        leaderboard_desc: "Top players",
        profile: "My Profile",
        profile_desc: "Stats & history",
        join_modal_title: "Join a Room",
        join_modal_sub: "Enter the 6-character room code shared by your friend.",
        cancel: "Cancel",
        join_btn: "Join",
        nav_home: "Home",
        nav_play: "Play",
        nav_rank: "Rank",
        nav_settings: "Settings",
        err_code: "Enter a valid 6-character room code."
    },
    am: {
        greeting: "እንኳን ደህና መጡ",
        arena_tag: "የቀጥታ ጥያቄ መድረክ",
        hero_sub: "ከጓደኞችዎ ጋር በቀጥታ ይወዳደሩ ወይም ብቻዎን ይሞክሩ።",
        level: "ደረጃ 1",
        play_now: "አሁን ይጫወቱ",
        solo: "ብቻዎን ይጫወቱ",
        solo_desc: "ከመስመር ውጭ ልምምድ",
        create: "ክፍል ይፍጠሩ",
        create_desc: "እስከ 20 ተጫዋቾች",
        join: "ክፍል ይቀላቀሉ",
        join_desc: "ኮድ ያስገቡ",
        public: "የህዝብ ጨዋታዎች",
        public_desc: "ፈጣን ግጥሚያ",
        leaderboard: "ደረጃ ሰንጠረዥ",
        leaderboard_desc: "ከፍተኛ ተጫዋቾች",
        profile: "የእኔ መገለጫ",
        profile_desc: "ስታቲስቲክስ እና ታሪክ",
        join_modal_title: "ክፍል ይቀላቀሉ",
        join_modal_sub: "ጓደኛዎ ያጋራውን የ6 ፊደል ኮድ ያስገቡ።",
        cancel: "ይቅር",
        join_btn: "ተቀላቀል",
        nav_home: "መነሻ",
        nav_play: "ጫወት",
        nav_rank: "ደረጃ",
        nav_settings: "ቅንብሮች",
        err_code: "እባክዎ ትክክለኛ የ6 ፊደል ክፍል ኮድ ያስገቡ።"
    }
};

let currentLang = localStorage.getItem("btwa_lang") || "en";

/* ================= SAFE USER & HAPTIC HELPERS ================= */
function getSafeUser() {
    try {
        if (window.AuthService && typeof AuthService.getUser === "function") {
            return AuthService.getUser();
        }
    } catch (e) {
        console.warn("AuthService error:", e);
    }
    const cached = localStorage.getItem("btwa_user_profile");
    if (cached) {
        try { return JSON.parse(cached); } catch {}
    }
    return {
        id: "local_guest",
        name: "Guest Player",
        username: "@guest",
        initials: "GP",
        photoUrl: null,
        lang: localStorage.getItem("btwa_lang") || "en",
        provider: "local",
        verified: false
    };
}

function safeHaptic(type = "light") {
    try {
        if (window.AuthService && typeof AuthService.haptic === "function") {
            AuthService.haptic(type);
        }
    } catch {}
}

/* Resolve paths reliably from both root and /pages/ */
function resolvePath(path) {
    const inPages = window.location.pathname.includes("/pages/");
    if (!inPages) {
        return path;
    }
    if (path.startsWith("pages/")) {
        return path.replace("pages/", "");
    }
    if (path === "index.html") {
        return "../index.html";
    }
    return "../" + path;
}

/* ================= INIT ================= */
document.addEventListener("DOMContentLoaded", () => {
    try {
        initUserIdentity();
        applyLanguage(currentLang);
        initXpBar();
        bindEvents();
    } catch (err) {
        console.error("Home init error:", err);
    }
});

/* ================= 1. IDENTITY ================= */
function initUserIdentity() {
    const user = getSafeUser();

    if (!localStorage.getItem("btwa_lang") && user.lang) {
        currentLang = user.lang === "am" ? "am" : "en";
    }

    const nameEl = document.getElementById("username-display");
    if (nameEl) nameEl.textContent = user.name || "Guest Player";

    const avatarEl = document.getElementById("user-avatar");
    if (avatarEl) {
        if (user.photoUrl) {
            avatarEl.innerHTML = `<img src="${user.photoUrl}" alt="avatar" style="width:100%;height:100%;object-fit:cover;border-radius:14px;">`;
        } else {
            avatarEl.textContent = user.initials || "BT";
        }
    }
}

/* ================= 2. XP BAR ================= */
function initXpBar() {
    const user = getSafeUser();
    const history = JSON.parse(localStorage.getItem(`btwa_history_${user.id}`) || "[]");
    const totalXP = history.reduce((sum, item) => sum + (Number(item.score) || 0), 0);

    const level = Math.floor(totalXP / 500) + 1;
    const xpInLevel = totalXP % 500;
    const xpPct = Math.min(100, Math.round((xpInLevel / 500) * 100));

    const levelEl = document.getElementById("level-display");
    const xpTextEl = document.getElementById("xp-text");
    const xpFillEl = document.getElementById("xp-fill");

    if (levelEl) levelEl.textContent = currentLang === "am" ? `ደረጃ ${level}` : `Level ${level}`;
    if (xpTextEl) xpTextEl.textContent = `${xpInLevel} / 500 XP`;
    if (xpFillEl) xpFillEl.style.width = `${xpPct}%`;
}

/* ================= 3. LANGUAGE ================= */
function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("btwa_lang", lang);

    const langLabel = document.getElementById("current-lang-label");
    if (langLabel) langLabel.textContent = lang.toUpperCase();

    const dict = translations[lang] || translations.en;
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (dict[key]) el.textContent = dict[key];
    });

    initXpBar();
}

/* ================= 4. EVENTS ================= */
function bindEvents() {
    const go = (path) => {
        safeHaptic("light");
        window.location.href = resolvePath(path);
    };

    const bindClick = (id, handler) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("click", (e) => {
            e.preventDefault();
            handler(e);
        });
    };

    // Language toggle
    bindClick("btn-lang-toggle", () => {
        safeHaptic("light");
        applyLanguage(currentLang === "en" ? "am" : "en");
    });

    // Primary cards
    bindClick("btn-solo", () => go("pages/solo.html"));
    bindClick("btn-create", () => go("pages/lobby.html?action=create"));
    bindClick("btn-profile", () => go("pages/profile.html"));
    bindClick("profile-trigger", () => go("pages/profile.html"));

    // Secondary cards
    bindClick("btn-public", () => go("pages/public.html"));
    bindClick("btn-leaderboard", () => go("pages/leaderboard.html"));

    // Bottom nav
    bindClick("nav-home", () => go("index.html"));
    bindClick("nav-solo", () => go("pages/solo.html"));
    bindClick("nav-rank", () => go("pages/leaderboard.html"));
    bindClick("nav-settings", () => go("pages/settings.html"));

    // Join modal
    const joinModal = document.getElementById("join-modal");
    const roomCodeInput = document.getElementById("room-code-input");

    bindClick("btn-join", () => {
        safeHaptic("light");
        if (joinModal) joinModal.classList.remove("hidden");
        if (roomCodeInput) roomCodeInput.focus();
    });

    bindClick("btn-cancel-join", () => {
        if (joinModal) joinModal.classList.add("hidden");
        if (roomCodeInput) roomCodeInput.value = "";
    });

    bindClick("btn-confirm-join", () => {
        const code = (roomCodeInput?.value || "").trim().toUpperCase();
        if (code.length !== 6) {
            alert(translations[currentLang].err_code);
            return;
        }
        safeHaptic("success");
        window.location.href = resolvePath(`pages/lobby.html?code=${encodeURIComponent(code)}`);
    });

    if (joinModal) {
        joinModal.addEventListener("click", (e) => {
            if (e.target === joinModal) {
                joinModal.classList.add("hidden");
                if (roomCodeInput) roomCodeInput.value = "";
            }
        });
    }
}