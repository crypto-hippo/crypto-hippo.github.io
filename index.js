"use strict";

const byId = id => document.getElementById(id);
const game = byId("game");
const canvas = byId("world");
const ctx = canvas.getContext("2d");
const panel = document.querySelector("dialog");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const player = { height: 0, velocity: 0, jumps: 0 };
let state = "menu";
let width, height, floor, runnerX;
let elapsed, distance, coins, score, nextGroup, groups;
let items = [];
let dust = [];
let audio;
let best = Number(readSetting("best")) || 0;
let sound = readSetting("sound") !== "off";

function readSetting(key) {
    try { return localStorage.getItem("hippo-dash." + key); }
    catch { return null; }
}

function saveSetting(key, value) {
    try { localStorage.setItem("hippo-dash." + key, value); }
    catch { /* Private browsing can disable storage. Keep the in-memory value. */ }
}

function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    const scale = Math.min(canvas.height / 270, canvas.width / 258);
    width = canvas.width / scale;
    height = canvas.height / scale;
    floor = Math.round(height * .85);
    runnerX = Math.round(Math.min(width * .22, 126));
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
}

function unlockSound() {
    if (!sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
}

function tone(from, to, seconds, delay = 0) {
    if (!sound || !audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + delay;
    osc.type = "square";
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + seconds);
    gain.gain.setValueAtTime(.045, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + seconds);
}

function soundButton() {
    byId("sound").setAttribute("aria-pressed", sound);
    byId("sound").title = sound ? "Mute sound" : "Enable sound";
    byId("sound").setAttribute("aria-label", byId("sound").title);
}

function show(next) {
    state = next;
    game.dataset.state = state;
    const menu = state === "menu" || state === "help";
    byId("menu").hidden = !menu;
    byId("score").hidden = menu;
    byId("coins-badge").hidden = menu;
    byId("help").hidden = !menu;
    byId("pause").hidden = menu;
    byId("best").textContent = String(best).padStart(4, "0");

    if (state === "playing" || state === "menu") {
        panel.close();
        if (state === "playing") canvas.focus();
        return;
    }
    const help = state === "help";
    byId("instructions").hidden = !help;
    byId("stats").hidden = help;
    byId("home").hidden = help;
    byId("panel-title").textContent = help ? "How to play" : state === "paused" ? "Paused" : "Game over";
    byId("action").textContent = help ? "Got it" : state === "paused" ? "Resume" : "Play again";
    byId("record").hidden = state !== "over" || score <= best;
    byId("final-score").textContent = score;
    byId("final-coins").textContent = coins;
    panel.showModal();
}

function start() {
    unlockSound();
    elapsed = distance = coins = score = groups = 0;
    items = [];
    dust = [];
    player.height = player.velocity = player.jumps = 0;
    nextGroup = speed() * 1.8;
    byId("score").textContent = "0000";
    byId("coins").textContent = "0";
    show("playing");
    tone(392, 523, .1);
    tone(659, 784, .14, .09);
}

function jump() {
    if (player.jumps >= 2) return;
    player.velocity = 351;
    player.jumps++;
    burst(0, player.height, "#fff6ce", 6);
    tone(player.jumps === 1 ? 260 : 420, 840, .16);
}

function finish() {
    tone(210, 55, .38);
    show("over");
    if (score > best) {
        best = score;
        saveSetting("best", best);
        byId("best").textContent = String(best).padStart(4, "0");
    }
}

function speed() {
    return Math.min(width / 360, 1) * (146 + 94 * (1 - Math.exp(-elapsed / 42)));
}

// Positions are measured from the runner. Speed and spacing scale together on phones.
function spawnGroup(velocity) {
    const x = nextGroup;
    const obstacle = groups === 0 || Math.random() < .77;
    const high = groups > 2 && Math.random() < .2;
    const spacing = Math.max(19, velocity * .125);
    if (obstacle) {
        items.push({ type: "spike", x, y: 0 });
        // At low speeds two critters would take up nearly the entire jump.
        if (elapsed > 20 && velocity >= 135 && Math.random() < .28) {
            items.push({ type: "spike", x: x + 22, y: 0 });
        }
    }
    for (let i = -2; i <= 2; i++) {
        const y = high ? 118 - i * i * 10 : obstacle ? 77 - i * i * 10 : 17;
        items.push({ type: "coin", x: x + spacing * i, y });
    }
    nextGroup += Math.max(145, velocity * (1.12 + Math.random() * .56 + .38 * Math.exp(-elapsed / 20)));
    groups++;
}

function burst(x, y, color, count) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
        dust.push({
            x, y, color, dx: Math.random() * 85 - 66, dy: Math.random() * 72,
            life: .16 + Math.random() * .18
        });
    }
}

function update(dt) {
    elapsed += dt;
    const velocity = speed();
    const travel = velocity * dt;
    distance += travel;
    nextGroup -= travel;
    while (nextGroup < width - runnerX + 80) spawnGroup(velocity);

    player.velocity -= 1030 * dt;
    player.height += player.velocity * dt;
    if (player.height <= 0) {
        if (player.jumps) burst(0, 1, "#d4ef7b", 5);
        player.height = player.velocity = player.jumps = 0;
    }

    for (const p of dust) {
        p.x += (p.dx - velocity * .45) * dt;
        p.y += p.dy * dt;
        p.dy -= 220 * dt;
        p.life -= dt;
    }
    dust = dust.filter(p => p.life > 0);

    for (const item of items) {
        item.x -= travel;
        if (item.type === "spike") {
            if (Math.abs(item.x) < 17 && player.height < 14) {
                finish();
                return;
            }
        } else if (Math.abs(item.x) < 17 && Math.abs(item.y - player.height - 17) < 23) {
            coins++;
            byId("coins").textContent = coins;
            item.collected = true;
            burst(item.x, item.y, "#fff269", 9);
            tone(880, 880, .07);
            tone(1320, 1320, .12, .055);
        }
    }
    items = items.filter(item => !item.collected && item.x > -runnerX - 30);
    const points = Math.floor(distance / 10) + coins * 10;
    if (points !== score) {
        score = points;
        byId("score").textContent = String(score).padStart(4, "0");
    }
}

function drawMenu(t) {
    art.scenery(ctx, width, height, floor, 0, t);
    const portrait = height > width * 1.25;
    const scale = portrait ? 1.72 : 1.34;
    art.hippo(ctx, width * .205, floor, t, false, false, scale);
    const middle = portrait ? .54 : .675;
    const count = width < 395 ? 1 : 2;
    const gap = Math.min(width * (count === 1 ? .1 : .057), 32);
    const peak = portrait ? Math.min(70, height * .16) : count === 1 ? 36 : 44;
    const drop = portrait ? 14 : count === 1 ? 10 : 5;
    for (let i = -count; i <= count; i++) {
        const arc = peak - i * i * drop;
        const x = width * middle + i * gap;
        art.gold(ctx, x, floor - arc + Math.sin(t * 3 + i) * 1.5, t * .45 + i * .15);
    }
    ctx.drawImage(art.spike, Math.round(width * .875 - 14), floor - 22, 29, 22);
}

function drawRun() {
    art.scenery(ctx, width, height, floor, distance, elapsed);
    for (const item of items) {
        const x = runnerX + item.x;
        if (item.type === "coin") {
            art.gold(ctx, x, floor - item.y, elapsed + item.y / 70);
        } else {
            ctx.drawImage(art.spike, Math.round(x) - 12, floor - 18);
        }
    }
    for (const p of dust) {
        art.sparkle(ctx, runnerX + p.x, floor - p.y, p.life > .15 ? 1 : 0, p.color);
    }
    art.hippo(ctx, runnerX, floor - player.height, elapsed, player.jumps > 0, true, 1);
}

let previous = 0;
function frame(now) {
    let dt = Math.min(.05, (now - previous) / 1000);
    previous = now;
    // Short steps keep collisions consistent across different display refresh rates.
    while (dt > 0 && state === "playing") {
        const step = Math.min(dt, 1 / 120);
        update(step);
        dt -= step;
    }
    if (state === "menu" || state === "help") {
        drawMenu(reducedMotion.matches ? 0 : now / 1000);
    } else {
        drawRun();
    }
    requestAnimationFrame(frame);
}

function action() {
    if (state === "help") show("menu");
    else if (state === "paused") show("playing");
    else if (state === "over") start();
}

byId("sound").onclick = event => {
    sound = !sound;
    saveSetting("sound", sound ? "on" : "off");
    soundButton();
    unlockSound();
    tone(660, 880, .12);
    // A pointer click should leave Space available to jump.
    if (event.detail) canvas.focus();
};
byId("play").onclick = start;
byId("help").onclick = () => show("help");
byId("pause").onclick = () => show("paused");
byId("action").onclick = action;
byId("home").onclick = () => show("menu");
panel.oncancel = event => {
    event.preventDefault();
    show(state === "paused" ? "playing" : "menu");
};

canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    if (state === "playing") jump();
    else if (state === "menu") start();
});
document.addEventListener("keydown", event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.code === "KeyP" || event.code === "Escape") {
        if (event.repeat) return;
        if (state === "playing") {
            event.preventDefault();
            show("paused");
        } else if (state === "paused" && event.code === "KeyP") show("playing");
        return;
    }
    if (!["Space", "ArrowUp", "KeyW"].includes(event.code)) return;
    if (event.code === "Space" && event.target.matches("button:focus-visible, a:focus-visible")) return;
    event.preventDefault();
    if (event.repeat) return;
    if (state === "playing") jump();
    else if (state === "menu") start();
    else if (event.code === "Space") action();
});
document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "playing") show("paused");
});
window.addEventListener("resize", resize);
resize();
show("menu");
soundButton();
requestAnimationFrame(frame);
