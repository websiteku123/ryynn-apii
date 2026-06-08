const express = require('express');
const { createCanvas, loadImage, registerFont } = require('canvas');
const app = express();

// Opsional: Jika Anda ingin menggunakan font kustom di backend Vercel, 
// letakkan file .ttf di folder project dan daftarkan di sini:
// registerFont('./PlusJakartaSans-Bold.ttf', { family: 'Plus Jakarta Sans', weight: 'bold' });

app.get('/tqc', async (req, res) => {
    const { nama, text, gambar } = req.query;

    // Proteksi: Jika diakses tanpa parameter wajib, kembalikan status false
    if (!nama || !text || !gambar) {
        res.setHeader('Content-Type', 'application/json');
        return res.status(400).send(JSON.stringify({
            status: false,
            creator: "ryyn",
            message: "Gagal! Silakan masukkan parameter request ?nama=...&text=...&gambar=url_gambar"
        }, null, 2));
    }

    try {
        // Inisialisasi Canvas sesuai perbandingan 2x (2160 x 4560) milik Anda
        const canvas = createCanvas(1080 * 2, 2280 * 2);
        const ctx = canvas.getContext('2d');

        // Mengunci konfigurasi koordinat asli bawaan template P6cAC.png
        const config = {
            topPPX: 183,
            topPPY: 83,
            topPPRadius: 42,
            topNameX: 250,
            topNameY: 82,
            topNameSize: 34,
            chatPPX: 75,       
            chatPPRadius: 38,  
            textX: 175,        
            textY: 962,        
            bubbleWidth: 520,  
            textSize: 30,
            bubbleBgColor: '#ffffff',
            textColor: '#161823'
        };

        // Load Gambar Template Dasar Utama
        const templateImage = await loadImage("https://c.termai.cc/i187/P6cAC.png");

        // Load Gambar Avatar User yang dikirim via URL parameter `gambar`
        const userAvatarImage = await loadImage(gambar);

        // --- MULAI PROSES DRAWING CANVAS (Sama Persis dengan Logic Anda) ---
        ctx.save();
        ctx.scale(2, 2);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // 1. Draw base template
        ctx.clearRect(0, 0, 1080, 2280);
        ctx.drawImage(templateImage, 0, 0, 1080, 2280);

        // 2. Draw Top Profile Picture
        ctx.save();
        ctx.beginPath();
        ctx.arc(config.topPPX, config.topPPY, config.topPPRadius, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(userAvatarImage, config.topPPX - config.topPPRadius, config.topPPY - config.topPPRadius, config.topPPRadius * 2, config.topPPRadius * 2);
        ctx.restore();

        // 3. Draw Header Username
        ctx.font = `bold ${config.topNameSize}px sans-serif`; // Menggunakan fallback system font default server
        ctx.fillStyle = "#000000"; 
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(nama, config.topNameX, config.topNameY);

        // 4. Calculate text dimensions and wrap lines
        ctx.font = `500 ${config.textSize}px sans-serif`;
        
        function wrapText(context, text, maxWidth) {
            const words = text.split(' ');
            let line = '';
            let lines = [];
            for (let n = 0; n < words.length; n++) {
                let testLine = line + words[n] + ' ';
                let metrics = context.measureText(testLine);
                let testWidth = metrics.width;
                if (testWidth > maxWidth && n > 0) {
                    lines.push(line);
                    line = words[n] + ' ';
                } else {
                    line = testLine;
                }
            }
            lines.push(line);
            return lines;
        }

        const lines = wrapText(ctx, text, config.bubbleWidth - 52);
        const lineHeight = config.textSize * 1.35;

        let maxLineWidth = 0;
        lines.forEach(line => {
            const w = ctx.measureText(line.trim()).width;
            if (w > maxLineWidth) maxLineWidth = w;
        });

        const bubblePaddingX = 30;
        const bubblePaddingY = 24;
        const bubbleW = Math.max(maxLineWidth + (bubblePaddingX * 2), 180);
        const bubbleH = (lines.length * lineHeight) + (bubblePaddingY * 2);

        const bubbleX = config.textX - bubblePaddingX;
        const bubbleY = config.textY - bubblePaddingY;
        const radius = 35;

        // 5. Draw Bottom Profile Picture (PP Chat Bawah)
        const chatPPY = bubbleY + (bubbleH / 2);
        ctx.save();
        ctx.beginPath();
        ctx.arc(config.chatPPX, chatPPY, config.chatPPRadius, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(userAvatarImage, config.chatPPX - config.chatPPRadius, chatPPY - config.chatPPRadius, config.chatPPRadius * 2, config.chatPPRadius * 2);
        ctx.restore();

        // 6. Draw dynamic chat bubble card
        function drawRoundedRect(ctx, x, y, width, height, radius, fillStyle) {
            ctx.save();
            ctx.fillStyle = fillStyle;
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + width - radius, y);
            ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
            ctx.lineTo(x + width, y + height - radius);
            ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
            ctx.lineTo(x + radius, y + height);
            ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        drawRoundedRect(ctx, bubbleX, bubbleY, bubbleW, bubbleH, radius, config.bubbleBgColor);

        // 7. Draw Chat Text
        ctx.fillStyle = config.textColor;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        lines.forEach((line, index) => {
            ctx.fillText(line.trim(), config.textX, config.textY + (index * lineHeight));
        });

        // 8. Draw Action Menu Card
        const menuX = 90; 
        const menuY = bubbleY + bubbleH + 28; 
        const menuW = 565; 
        const menuH = 580; 
        const menuRadius = 40; 

        drawRoundedRect(ctx, menuX, menuY, menuW, menuH, menuRadius, '#ffffff');

        const menuItems = [
            { text: "Balas", color: "#000000" },
            { text: "Teruskan", color: "#000000" },
            { text: "Salin", color: "#000000" },
            { text: "Terjemahkan", color: "#000000" },
            { text: "Hapus untuk saya", color: "#000000" },
            { text: "Laporkan", color: "#ea4335" }
        ];

        const itemHeight = 90; 
        const labelX = menuX + 130;

        menuItems.forEach((item, index) => {
            const centerY = menuY + 25 + (index * itemHeight) + (itemHeight / 2);
            ctx.fillStyle = item.color;
            ctx.font = "500 34px sans-serif";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText(item.text, labelX, centerY);
        });

        ctx.restore();
        // --- SELESAI PROSES DRAWING ---

        // Konversi hasil canvas langsung menjadi buffer gambar PNG
        const buffer = canvas.toBuffer('image/png');

        // Set Header untuk otomatis langsung menampilkan/mengunduh gambar di browser
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `inline; filename="tiktok-chat-${Date.now()}.png"`);
        return res.send(buffer);

    } catch (error) {
        console.error(error);
        res.setHeader('Content-Type', 'application/json');
        return res.status(500).send(JSON.stringify({
            status: false,
            creator: "ryyn",
            message: "Terjadi kesalahan internal pada pemrosesan gambar canvas server."
        }, null, 2));
    }
});

module.exports = app;
