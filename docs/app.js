const tg = window.Telegram.WebApp;
tg.expand();

// Локализация
const lang = tg.initDataUnsafe.user?.language_code || "ru";
const i18n = {
    ru: {
        title: "📘 Загрузка глав",
        limits: "⚠️ Лимиты: до 80 глав, 2 запроса в день",
        btn: "📥 Получить",
        progress: "Загрузка..."
    },
    en: {
        title: "📘 Download chapters",
        limits: "⚠️ Limits: up to 80 chapters, 2 requests per day",
        btn: "📥 Download",
        progress: "Loading..."
    }
};
const t = i18n[lang.startsWith("en") ? "en" : "ru"];
document.getElementById("title").innerText = t.title;

// Получаем статус привилегии из URL
const params = new URLSearchParams(window.location.search);
const privileged = params.get("privileged") === "1";

// Показываем лимиты или статус привилегии
const limitsDiv = document.getElementById("limits");
limitsDiv.innerText = privileged ? "👑 Привилегированный доступ" : t.limits;

// Прогрессбар
function showProgress(percent, text) {
    document.getElementById("progressBox").classList.remove("hidden");
    document.getElementById("progressFill").style.width = percent + "%";
    document.getElementById("progressText").innerText = text;
}

// Отправка данных боту
function send() {
    const start = Number(document.getElementById("start").value);
    const end = Number(document.getElementById("end").value);
    const txt = document.getElementById("txt").checked;
    const epub = document.getElementById("epub").checked;

    if (!start || !end || start > end) {
        tg.showAlert(lang.startsWith("en") ? "Invalid range" : "Неверный диапазон глав");
        return;
    }

    if (!privileged && end - start + 1 > 80) {
        tg.showAlert(lang.startsWith("en") ? "Max 80 chapters at once" : "Максимум 80 глав за раз");
        return;
    }

    if (!txt && !epub) {
        tg.showAlert(lang.startsWith("en") ? "Select at least one format" : "Выберите хотя бы один формат");
        return;
    }

    // Мини-прогресс локально пока отправляем
    showProgress(10, t.progress);

    // Отправка данных боту
    tg.sendData(JSON.stringify({
        action: "get_chapters",
        start,
        end,
        formats: { txt, epub }
    }));
}
