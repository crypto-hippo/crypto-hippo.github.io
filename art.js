// Low-resolution artwork. Sprites and terrain are painted once, then reused by the game.
const art = (() => {
    const ink = "#231434";
    function surface(width, height) {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        return canvas.getContext("2d");
    }

    function rect(ctx, color, x, y, w, h) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
    }

    function sprite(rows, palette) {
        const ctx = surface(Math.max(...rows.map(row => row.length)), rows.length);
        rows.forEach((row, y) => {
            for (let x = 0; x < row.length; x++) {
                const color = palette[row[x]];
                if (color) rect(ctx, color, x, y, 1, 1);
            }
        });
        return ctx.canvas;
    }

    const letters = {
        H: ["##...##","##...##","##...##","#######","#######","##...##","##...##","##...##"],
        I: ["#####","#####",".###.",".###.",".###.",".###.","#####","#####"],
        P: ["######.","#######","##...##","##...##","#######","######.","##.....","##....."],
        O: [".#####.","#######","##...##","##...##","##...##","##...##","#######",".#####."],
        D: ["######.","#######","##...##","##...##","##...##","##...##","#######","######."],
        A: [".#####.","#######","##...##","##...##","#######","#######","##...##","##...##"],
        S: [".######","#######","##.....","######.",".######",".....##","#######","######."],
    };

    function word(target, text, top, size, colors) {
        const mask = surface(target.canvas.width, 8 * size);
        const width = [...text].reduce((n, char) => n + letters[char][0].length + 1, -1) * size;
        let left = Math.floor((mask.canvas.width - width) / 2);
        for (const char of text) {
            letters[char].forEach((row, y) => {
                for (let x = 0; x < row.length; x++) {
                    if (row[x] === "#") rect(mask, ink, left + x * size, y * size, size, size);
                }
            });
            left += (letters[char][0].length + 1) * size;
        }

        // Offset whole pixel rows for a forward slant. Outline the joined silhouette.
        const face = surface(mask.canvas.width, mask.canvas.height);
        for (let y = 0; y < mask.canvas.height; y++) {
            const offset = Math.round((mask.canvas.height / 2 - y) / 7);
            face.drawImage(mask.canvas, 0, y, mask.canvas.width, 1, offset, y, mask.canvas.width, 1);
        }
        for (let y = -3; y <= 8; y++) {
            const side = y === -3 || y === 8 ? 2 : 4;
            for (let x = -side; x <= side; x++) target.drawImage(face.canvas, x, top + y);
        }
        face.globalCompositeOperation = "source-in";
        rect(face, colors[4], 0, 0, face.canvas.width, face.canvas.height);
        target.drawImage(face.canvas, 0, top + 4);
        face.globalCompositeOperation = "source-atop";
        [0, 2, size * 4, size * 6, size * 8 - 2].forEach((y, i) => {
            rect(face, colors[i], 0, y, face.canvas.width, face.canvas.height);
        });
        target.drawImage(face.canvas, 0, top);
    }

    const logo = document.querySelector("#logo");
    logo.width = 190;
    logo.height = 92;
    const title = logo.getContext("2d");
    word(title, "HIPPO", 4, 4, ["#ffffff", "#fffbe2", "#ffecc6", "#ffcca7", "#aa5080"]);
    word(title, "DASH", 43, 5, ["#fffab5", "#ffeb4a", "#ffc122", "#ff902a", "#c74236"]);
    for (const [x, y] of [[22, 9], [162, 44], [68, 77]]) {
        rect(title, "#fff", x - 6, y, 13, 1);
        rect(title, "#fff", x, y - 6, 1, 13);
        rect(title, "#fff", x - 2, y - 1, 5, 3);
        rect(title, "#fff", x - 1, y - 2, 3, 5);
    }

    const purples = {
        X: ink, p: "#725199", P: "#9975c9", l: "#bc97ed", L: "#dcb7ff",
        w: "#fff5e4", r: "#ef5c71", c: "#ffadb6", b: "#4c346a",
        R: "#dc2639", O: "#ff6740", Y: "#ffcd58",
    };
    const head = sprite([
        "....XXXX........XXXX........",
        "...XLLLLX.XXXXXXLlllX.......",
        "..XLlppLlXLLLLLLLppPX.......",
        "..XLpbbPlLLLLLLLLlpPX.......",
        "..XPpPllllllllllllllX.......",
        "...XPlllllllllllllllPX......",
        "...XllllllXXXXllllXllX......",
        "..XPlllllXwwXXXllXwXlX......",
        "..XPlllllXwwXXXllXXXlX......",
        "..XPlllllXXXXXXllXXXXXXXX...",
        "..XPlllllXXXXwXLLwwwwwwLLX..",
        "..XPlllccclllXLLLLLLLLLLLLX.",
        "..XPlllcccllXLLLLLLLLLLLLLLX",
        "..XPllllllllXLLLLLXXLLLLXXLX",
        "...XPlllllllXLLLLLXXLLLLXXLX",
        "...XPPllllllXLLLLLLLLLLLLLLX",
        "....XPPllllllXLLLLLLLLLLLLlX",
        ".....XPPPlllllXlllllllllllX.",
        "......XPPPlllllXXXXXXXXXXX..",
        ".......XXPPllllXXwwXPPX.....",
        ".........XXXXXXXXXXXXX......",
    ], purples);
    const body = sprite([
        "......XXXXXXXXXX....",
        "....XXRRRRRRRRRRXX..",
        "...XROOOOOOOOOOOORX.",
        "...XRRRRRRRRRRRRRYX.",
        "....XppXXXXXXXXXXYXX",
        "...XpPllPPllllllPXOX",
        "..XpPlllPPLLLLLLlXPX",
        "..XpPlllPPLLLLLLlPX.",
        "..XpPPPPPlLLLLLLlPX.",
        "..XppPPPPlLLLLLllPX.",
        "...XpppPPllllllllX..",
        "....XXpppPPPPPPXX...",
        "......XXXXXXXXX.....",
    ], purples);
    const arm = sprite([
        "..XXXX..",
        ".XllllX.",
        "XllllllX",
        "XllllPPX",
        "XPPPppX.",
        ".XXXXX..",
    ], purples);
    const foot = sprite([
        ".XXXXXX..",
        "XpllllPX.",
        "XpPPllPPX",
        "XpPPPLwLX",
        ".XXXXXXX.",
    ], purples);
    const scarf = sprite([
        ".........XXX..",
        ".XXXX..XXOOOXX",
        "XOOOOXXOOOOORX",
        ".XROOOOOORRRX.",
        "..XRRRRRRXXX..",
        ".XRRXXXXX.....",
        ".XXX..........",
    ], purples);

    function hippo(ctx, x, floor, t, jumping, running, scale) {
        const stride = running ? Math.sin(t * 19) : 0;
        const step = Math.round(stride * 4);
        const bob = jumping ? 1 : running ? Math.abs(step) >> 1 : Math.round(Math.sin(t * 3));
        ctx.save();
        ctx.translate(Math.round(x), Math.round(floor));
        ctx.scale(scale, scale);
        ctx.drawImage(scarf, -23, -17 - bob + Math.round(Math.sin(t * 11)));
        ctx.drawImage(foot, jumping ? 3 : -step, jumping ? -8 : -5 - Math.max(0, step));
        ctx.drawImage(body, -13, -16 - bob);
        ctx.drawImage(foot, jumping ? -14 : -11 + step, jumping ? -5 : -5 + Math.min(0, step));
        ctx.drawImage(arm, jumping ? -15 : -10 - step, -11 - bob);
        ctx.drawImage(head, -13, -34 - bob);
        ctx.restore();
    }

    const spike = sprite([
        "...........XX...........",
        "..........XrrX..........",
        "....X....XwrrRX....X....",
        "....XX..XwrrRRRX..XX....",
        "....XrXXrrrrRRRRXXrX....",
        "....XwrRRRXXXXRRrrrX....",
        "X...XrrRXXppppXXrrRX...X",
        "XX..XrRXppPPPpppXrRX..XX",
        "XrXXXRXpPppppppppXRXRXrX",
        ".XwrRXppbbbbbbbbppXRrrX.",
        ".XrrRXbwwbbbbbbwwbXRrRX.",
        "..XRRXbwwwbbbbwwwbXRRX..",
        "...XXXbwwXXbbXXwwbXXX...",
        "....XXbwwXXbbXXwwbXX....",
        "....XbbbbbbbbbbbbbbX....",
        "....XbbbbbbbbbbbbbbX....",
        "...XppXXXXXXXXXXXXppX...",
        "...XXXX..........XXXX...",
    ], purples);
    const coin = sprite([
        ".....XXXXX.....",
        "...XXyyyyyXX...",
        "..XywwwyyyyoX..",
        ".XywyoooooyooX.",
        ".XwyoyyyyyogOX.",
        "XywooyywyyoogOX",
        "XyyooyywyyoogOX",
        "XyyooyywyyoogOX",
        "XyyooyyggyoogOX",
        "XyyooyyyyyoogOX",
        ".XygoyyyyyogOX.",
        ".XyggooooogyOX.",
        "..XggyyyyygOX..",
        "...XXOOOOOXX...",
        ".....XXXXX.....",
    ], { X: "#642732", y: "#ffde27", w: "#fffbbc", o: "#f7a00b", O: "#d46513", g: "#ffbe19" });

    function sparkle(ctx, x, y, size, color) {
        x = Math.round(x);
        y = Math.round(y);
        rect(ctx, color, x - size, y, size * 2 + 1, 1);
        rect(ctx, color, x, y - size, 1, size * 2 + 1);
        if (size > 2) rect(ctx, color, x - 1, y - 1, 3, 3);
    }

    function gold(ctx, x, y, t) {
        const w = Math.round(5 + 10 * Math.abs(Math.cos(t * 3.5)));
        ctx.drawImage(coin, Math.round(x - w / 2), Math.round(y - 7), w, 15);
        if (Math.cos(t * 3.5) > .9) sparkle(ctx, x - 4, y - 4, 3, "#fff");
    }
function makeGround() {
        const ctx = surface(512, 128);
        const {width, height} = ctx.canvas;
        rect(ctx, "#261837", 0, 0, width, height);
        const stone = ["#67334b", "#733747", "#58334d", "#4d2a4a", "#3c2144"];
        for (let y = 6; y < 54; y += 7) {
            for (let x = y % 2 ? -7 : 0; x < width; x += 14) {
                const shade = Math.min(4, Math.floor(Math.random() * 2 + (y - 6) / 11));
                const length = 7 + Math.floor(Math.random() * 6);
                rect(ctx, stone[shade], x, y + 1, length, 5);
                rect(ctx, stone[shade], x + 1, y, length - 2, 7);
                rect(ctx, stone[Math.max(shade - 1, 0)], x + 1, y + 1, 4, 1);
            }
        }
        const shadow = ctx.createLinearGradient(0, 10, 0, 48);
        shadow.addColorStop(0, "#23113500");
        shadow.addColorStop(1, "#231135");
        rect(ctx, shadow, 0, 12, width, height);
        for (let x = 0; x < width; x += 2) {
            const h = 7 + Math.floor(Math.random() * 3 + Math.sin(x / 5) * 2 + Math.cos(x / 8));
            rect(ctx, "#211834", x, 0, 2, h + 3);
            rect(ctx, "#104337", x, 0, 2, h + 1);
            rect(ctx, "#24834b", x, 0, 2, h - 1);
            rect(ctx, "#6ac335", x, 0, 2, Math.min(3 + Math.round(Math.random() * 2), h - 1));
            rect(ctx, "#b4ec42", x, 0, 2, 2);
            rect(ctx, "#e0ff83", x, 0, 2, 1);
        }
        return ctx.canvas;
    }

    function makeBrush() {
        const ctx = surface(512, 32);
        for (let x = 0; x < 512; x++) {
            const h = Math.round(Math.random() * 3 + 1);
            rect(ctx, "#239552", x, 32 - h, 1, h);
            rect(ctx, "#99db37", x, 32 - h, 1, 1);
        }
        for (const x of [18, 35, 97, 152, 260, 279, 300, 380, 463]) {
            for (let n = 0; n < 15; n++) {
                const a = (Math.random() - .5) * 2.6;
                const length = 6 + Math.random() * 16;
                const dark = n % 2 ? "#086451" : "#074544";
                const light = n % 2 ? "#41b942" : "#21965c";
                for (let i = 0; i < length; i++) {
                    const dx = Math.round(x + i * Math.sin(a));
                    const dy = 30 - Math.round(i * Math.cos(a) - i * i / 86);
                    const w = Math.round(2.7 * Math.sin(Math.PI * i / length));
                    rect(ctx, dark, dx - w, dy, w * 2 + 1, 3);
                    rect(ctx, light, dx, dy, w + 1, 1);
                }
            }
        }
        for (const x of [12, 21, 45, 124, 132, 239, 252, 279, 310, 389, 435, 449, 481]) {
            const y = Math.round(20 + Math.random() * 8);
            const petals = x % 2 ? "#ff647c" : "#ffb339";
            rect(ctx, "#54b338", x, y, 1, 32 - y);
            rect(ctx, petals, x - 2, y, 5, 2);
            rect(ctx, petals, x - 1, y - 1, 3, 4);
            rect(ctx, "#fff18c", x, y, 1, 2);
        }
        return ctx.canvas;
    }

    const ground = makeGround();
    const brush = makeBrush();
    function scenery(ctx, width, height, floor, distance, t) {
        ctx.clearRect(0, 0, width, height);
        rect(ctx, "#231135", 0, floor, width, height - floor);
        for (let i = 1; i < 44; i++) {
            const x = ((i * .618) % 1) * width;
            const y = ((i * .783) % 1) * height * .46;
            const flash = Math.sin(t * 2.2 + i * 123);
            if (flash > .78) sparkle(ctx, x, y, i % 4 === 0 ? 2 : 1, "#fff5ca");
        }
        for (let x = -(Math.round(distance * .55) % brush.width); x < width; x += brush.width) {
            ctx.drawImage(brush, x, floor - brush.height);
        }
        for (let x = -(Math.round(distance) % ground.width); x < width; x += ground.width) {
            ctx.drawImage(ground, x, floor);
        }
    }

    return { scenery, hippo, gold, spike, sparkle };
})();
