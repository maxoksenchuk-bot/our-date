document.addEventListener("DOMContentLoaded", () => {

    /* =================================================================
       ЗАГАЛЬНІ ЕЛЕМЕНТИ
    ================================================================= */

    const screens = document.querySelectorAll(".screen");
    const heartsField = document.getElementById("heartsField");

    const choices = {
        food: null,
        dessert: null,
        drink: null
    };


    /* =================================================================
       ПЕРЕМИКАННЯ ЕКРАНІВ
    ================================================================= */

    function goToScreen(n) {

        const current = document.querySelector(".screen.active");
        const next = document.querySelector(`.screen[data-screen="${n}"]`);

        if (!next || next === current) return;

        if (current) current.classList.remove("active");

        // невеликий таймаут, щоб браузер встиг застосувати transition
        requestAnimationFrame(() => {
            next.classList.add("active");
        });

        if (n === "7") {
            updateSummary();
            launchConfetti(120);
        }
    }


    /* =================================================================
       ЕКРАН 1 -> ЕКРАН 2
    ================================================================= */

    document.getElementById("startButton").addEventListener("click", () => {
        goToScreen("2");
    });


    /* =================================================================
       КОТИК — статичний, реагує лише на клік хмаринкою
    ================================================================= */

    const catImage = document.getElementById("catImage");
    const catBubble = document.getElementById("catBubble");

    const catPhrases = [
        "Мяу! Натисни на листик ❤️",
        "Вона точно скаже «Так»! 😸",
        "Я вже хвилююся за тебе 🐾",
        "Не зволікай, відкривай! 💌"
    ];

    let catBubbleTimeout = null;

    if (catImage && catBubble) {

        catImage.addEventListener("click", () => {

            const phrase = catPhrases[Math.floor(Math.random() * catPhrases.length)];
            catBubble.textContent = phrase;
            catBubble.classList.add("visible");

            clearTimeout(catBubbleTimeout);
            catBubbleTimeout = setTimeout(() => {
                catBubble.classList.remove("visible");
            }, 2200);

        });
    }


    /* =================================================================
       ФОТО — збільшення в лайтбоксі
    ================================================================= */

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");

    document.querySelectorAll(".polaroid img").forEach((img) => {

        img.addEventListener("click", () => {

            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightbox.classList.remove("hidden");

            requestAnimationFrame(() => {
                lightbox.classList.add("visible");
            });

        });

    });

    if (lightbox) {

        lightbox.addEventListener("click", () => {

            lightbox.classList.remove("visible");

            setTimeout(() => {
                lightbox.classList.add("hidden");
            }, 300);

        });
    }


    /* =================================================================
       ЕКРАН 2 — КОНВЕРТ
    ================================================================= */

    const envelope = document.getElementById("envelope");
    const openEnvelopeBtn = document.getElementById("openEnvelope");
    const envelopeSound = document.getElementById("envelopeSound");

    function openTheEnvelope() {

        if (envelope.classList.contains("open")) return;

        envelope.classList.add("open");
        openEnvelopeBtn.style.opacity = "0.5";
        openEnvelopeBtn.style.pointerEvents = "none";

        // Звук (якщо файл підключено). Помилку автоплею просто ігноруємо.
        if (envelopeSound) {
            envelopeSound.currentTime = 0;
            envelopeSound.play().catch(() => {});
        }

        setTimeout(() => {
            goToScreen("3");
            typeLetter();
        }, 1600);
    }

    envelope.addEventListener("click", openTheEnvelope);
    openEnvelopeBtn.addEventListener("click", openTheEnvelope);


    /* =================================================================
       ЕКРАН 3 — ЛИСТ, ЩО "ПИШЕТЬСЯ" НА ОЧАХ
    ================================================================= */

    const letterPaper = document.getElementById("letterPaper");
    const letterTextEl = document.getElementById("letterText");
    const answerRow = document.getElementById("answerRow");
    const yesButton = document.getElementById("yesButton");
    const noButton = document.getElementById("noButton");

    const letterParagraphs = [
        "Є люди, поруч з якими час пролітає зовсім непомітно.",
        "Для мене саме такою людиною є ти.",
        "Тому я хочу запросити тебе на побачення ❤️"
    ];

    const letterQuestion = "Чи погодишся провести цей вечір зі мною?";

    let letterTyped = false;

    function typeLetter() {

        if (letterTyped) return;
        letterTyped = true;

        letterTextEl.innerHTML = "";
        answerRow.classList.remove("visible");

        const CHAR_DELAY_MIN = 22;
        const CHAR_DELAY_MAX = 46;
        const PARAGRAPH_PAUSE = 550;
        const BEFORE_QUESTION_PAUSE = 350;
        const BEFORE_BUTTONS_PAUSE = 1000;

        function typeParagraph(text, isQuestion, onDone) {

            const p = document.createElement("p");
            if (isQuestion) p.classList.add("question");
            p.classList.add("typing");
            letterTextEl.appendChild(p);

            let i = 0;

            function typeNextChar() {

                if (i < text.length) {
                    p.textContent = text.slice(0, i + 1);
                    i++;
                    const delay = CHAR_DELAY_MIN + Math.random() * (CHAR_DELAY_MAX - CHAR_DELAY_MIN);
                    setTimeout(typeNextChar, delay);
                } else {
                    p.classList.remove("typing");
                    onDone();
                }
            }

            typeNextChar();
        }

        let index = 0;

        function typeNextParagraph() {

            if (index < letterParagraphs.length) {

                typeParagraph(letterParagraphs[index], false, () => {
                    index++;
                    setTimeout(typeNextParagraph, PARAGRAPH_PAUSE);
                });

            } else {

                setTimeout(() => {

                    typeParagraph(letterQuestion, true, () => {

                        setTimeout(() => {
                            answerRow.classList.add("visible");
                        }, BEFORE_BUTTONS_PAUSE);

                    });

                }, BEFORE_QUESTION_PAUSE);
            }
        }

        typeNextParagraph();
    }

    function spawnHeartBurst(originEl, count) {

        const rect = originEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        for (let i = 0; i < count; i++) {

            const heart = document.createElement("span");
            heart.className = "burst-heart";
            heart.textContent = "❤";

            const angle = Math.random() * Math.PI * 2;
            const distance = 60 + Math.random() * 90;
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance - 40;

            heart.style.left = `${cx}px`;
            heart.style.top = `${cy}px`;
            heart.style.setProperty("--tx", `${tx}px`);
            heart.style.setProperty("--ty", `${ty}px`);
            heart.style.fontSize = `${14 + Math.random() * 12}px`;

            document.body.appendChild(heart);

            setTimeout(() => heart.remove(), 1050);
        }
    }

    yesButton.addEventListener("click", () => {

        yesButton.classList.add("picked");
        letterPaper.classList.add("glow");
        spawnHeartBurst(yesButton, 16);

        setTimeout(() => {

            letterPaper.style.transition = "transform .6s ease, opacity .6s ease";
            letterPaper.style.transform = "scale(.85)";
            letterPaper.style.opacity = "0";

            // "конверт закривається" — повертаємо його у закритий стан для охайності
            envelope.classList.remove("open");
            openEnvelopeBtn.style.opacity = "";
            openEnvelopeBtn.style.pointerEvents = "";

            setTimeout(() => {
                goToScreen("4");

                // повертаємо лист у нормальний вигляд для можливого повторного перегляду
                setTimeout(() => {
                    letterPaper.style.transform = "";
                    letterPaper.style.opacity = "";
                    letterPaper.classList.remove("glow");
                    yesButton.classList.remove("picked");
                }, 500);

            }, 650);

        }, 500);
    });

    const noPhrases = [
        "Ні 🙈",
        "Точно? 🥺",
        "Подумай ще ❤️",
        "Я все одно не дам натиснути 😄"
    ];

    let noPhraseIndex = 0;

    function cycleNoText() {
        noPhraseIndex = (noPhraseIndex + 1) % noPhrases.length;
        noButton.textContent = noPhrases[noPhraseIndex];
    }

    function dodgeNoButton() {

        const rowRect = answerRow.getBoundingClientRect();
        const btnRect = noButton.getBoundingClientRect();

        noButton.classList.add("roaming");

        const maxLeft = Math.max(rowRect.width - btnRect.width, 0);
        const maxTop = Math.max(rowRect.height - btnRect.height, 0);

        const randomLeft = Math.random() * maxLeft;
        const randomTop = Math.random() * maxTop;

        noButton.style.left = `${randomLeft}px`;
        noButton.style.top = `${randomTop}px`;

        noButton.classList.remove("shake");
        void noButton.offsetWidth; // перезапуск анімації
        noButton.classList.add("shake");

        cycleNoText();
    }

    noButton.addEventListener("mouseenter", dodgeNoButton);

    noButton.addEventListener("click", (e) => {
        e.preventDefault();
        dodgeNoButton();
    });

    // На мобільних немає "hover", тому тікаємо і при дотику поруч
    noButton.addEventListener("touchstart", (e) => {
        e.preventDefault();
        dodgeNoButton();
    }, { passive: false });


    /* =================================================================
       ЕКРАНИ 4 / 5 / 6 — МЕНЮ ВИБОРУ
    ================================================================= */

    function setupMenuGrid(gridId, nextScreen) {

        const grid = document.getElementById(gridId);
        if (!grid) return;

        const choiceKey = grid.dataset.choice;
        const cards = grid.querySelectorAll(".menu-card");

        cards.forEach((card) => {

            card.addEventListener("click", () => {

                if (grid.classList.contains("locked")) return;
                grid.classList.add("locked");

                cards.forEach((c) => {
                    if (c === card) {
                        c.classList.add("selected");
                    } else {
                        c.classList.add("dim");
                    }
                });

                choices[choiceKey] = card.dataset.value;

                setTimeout(() => {

                    if (nextScreen === "loading") {
                        runLoadingScreen();
                    } else {
                        goToScreen(nextScreen);
                    }

                }, 900);

            });

        });
    }

    setupMenuGrid("foodGrid", "5");
    setupMenuGrid("dessertGrid", "6");
    setupMenuGrid("drinkGrid", "loading");


    /* =================================================================
       ЕКРАН ЗАВАНТАЖЕННЯ
    ================================================================= */

    const loadingBarFill = document.getElementById("loadingBarFill");
    const loadingPercent = document.getElementById("loadingPercent");

    function runLoadingScreen() {

        goToScreen("loading");

        let progress = 0;
        loadingBarFill.style.width = "0%";
        loadingPercent.textContent = "0%";

        const interval = setInterval(() => {

            progress += 4 + Math.random() * 8;

            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);

                setTimeout(() => {
                    goToScreen("7");
                }, 400);
            }

            loadingBarFill.style.width = `${progress}%`;
            loadingPercent.textContent = `${Math.round(progress)}%`;

        }, 160);
    }


    /* =================================================================
       ЕКРАН 7 — ФІНАЛ
    ================================================================= */

    function updateSummary() {

        document.getElementById("summaryFood").textContent = choices.food || "—";
        document.getElementById("summaryDessert").textContent = choices.dessert || "—";
        document.getElementById("summaryDrink").textContent = choices.drink || "—";
    }

    const finalButton = document.getElementById("finalButton");
    const finalTitle = document.getElementById("finalTitle");

    finalButton.addEventListener("click", () => {

        heartsField.classList.add("finale");

        finalTitle.classList.add("grand");
        finalTitle.textContent = "Люблю тебе ❤️";

        finalButton.disabled = true;
        finalButton.style.opacity = ".6";
        finalButton.style.pointerEvents = "none";

        launchConfetti(220);

    });


    /* =================================================================
       КОНФЕТІ (canvas)
    ================================================================= */

    const canvas = document.getElementById("confettiCanvas");
    const ctx = canvas.getContext("2d");

    let particles = [];
    let animating = false;

    const confettiColors = ["#ff4f91", "#ff79ae", "#ffb3cf", "#ffd6e3", "#ff2d78", "#ffffff"];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    function launchConfetti(count) {

        for (let i = 0; i < count; i++) {

            particles.push({
                x: Math.random() * canvas.width,
                y: -20 - Math.random() * canvas.height * 0.3,
                w: 6 + Math.random() * 6,
                h: 8 + Math.random() * 10,
                color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                vy: 2 + Math.random() * 3,
                vx: (Math.random() - 0.5) * 2.5,
                shape: Math.random() > 0.5 ? "rect" : "heart"
            });
        }

        if (!animating) {
            animating = true;
            requestAnimationFrame(animateConfetti);
        }
    }

    function drawHeart(x, y, size, color, rotation) {

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.fillStyle = color;

        ctx.beginPath();
        const s = size / 2;
        ctx.moveTo(0, s * 0.3);
        ctx.bezierCurveTo(s, -s * 0.6, s * 1.6, s * 0.5, 0, s * 1.5);
        ctx.bezierCurveTo(-s * 1.6, s * 0.5, -s, -s * 0.6, 0, s * 0.3);
        ctx.fill();

        ctx.restore();
    }

    function animateConfetti() {

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach((p) => {

            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.rotationSpeed;

            if (p.shape === "rect") {

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();

            } else {
                drawHeart(p.x, p.y, p.w * 1.6, p.color, p.rotation);
            }

        });

        particles = particles.filter((p) => p.y < canvas.height + 40);

        if (particles.length > 0) {
            requestAnimationFrame(animateConfetti);
        } else {
            animating = false;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }


    /* =================================================================
       ДОДАТКОВІ ПЛАВАЮЧІ СЕРДЕЧКА (для більшої "живості" фону)
    ================================================================= */

    for (let i = 0; i < 10; i++) {

        const span = document.createElement("span");
        span.textContent = "❤";
        span.style.left = `${Math.random() * 100}%`;
        span.style.fontSize = `${16 + Math.random() * 18}px`;
        span.style.animationDuration = `${13 + Math.random() * 10}s`;
        span.style.animationDelay = `${Math.random() * 8}s`;
        heartsField.appendChild(span);
    }

});