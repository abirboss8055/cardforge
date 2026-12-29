window.CardForge = window.CardForge || {};

window.CardForge.createRenderer = (canvas, getState) => {
    const ctx = canvas.getContext('2d');
    const EVENTS_API = window.CardForge;
    let rafId = null;
    let lastTime = 0;
    let elapsed = 0;
    let width = canvas.width;
    let height = canvas.height;
    let burstCooldown = 0;

    // Offscreen helper for clean crescent rendering over gradients
    const moonCanvas = document.createElement('canvas');
    moonCanvas.width = 220;
    moonCanvas.height = 220;

    const particles = [];
    const rockets = [];
    const stars = Array.from({ length: 48 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.72,
        r: 1 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2
    }));

    function seedAmbient(effect) {
        particles.length = 0;
        rockets.length = 0;
        const count = effect === 'snow' ? 60 : effect === 'confetti' ? 52 : 28;
        for (let i = 0; i < count; i++) {
            particles.push(createAmbientParticle(effect, true));
        }
    }

    function createAmbientParticle(effect, randomY = false) {
        const w = width;
        const h = height;
        const base = {
            x: Math.random() * w,
            y: randomY ? Math.random() * h : (effect === 'snow' || effect === 'confetti' || effect === 'petals' ? -24 : h + 24),
            vx: (Math.random() - 0.5) * 36,
            vy: 0,
            size: 6 + Math.random() * 10,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.2,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.45 + Math.random() * 0.5,
            hueOffset: Math.floor(Math.random() * 3)
        };
        if (effect === 'snow') {
            base.size = 2 + Math.random() * 5;
            base.vy = 28 + Math.random() * 55;
            base.vx = (Math.random() - 0.5) * 24;
        } else if (effect === 'lanterns' || effect === 'diya') {
            base.size = effect === 'lanterns' ? 12 + Math.random() * 14 : 4 + Math.random() * 9;
            base.vy = -(22 + Math.random() * 36);
            base.vx = (Math.random() - 0.5) * 14;
        } else if (effect === 'hearts') {
            base.size = 10 + Math.random() * 16;
            base.vy = -(34 + Math.random() * 44);
        } else if (effect === 'petals') {
            base.size = 8 + Math.random() * 12;
            base.vy = 36 + Math.random() * 52;
            base.vx = 18 + Math.random() * 24;
        } else if (effect === 'confetti') {
            base.size = 8 + Math.random() * 10;
            base.vy = 60 + Math.random() * 85;
            base.vx = (Math.random() - 0.5) * 40;
        } else if (effect === 'rays') {
            base.size = 2.5 + Math.random() * 4.5;
            base.vy = -(16 + Math.random() * 28);
        } else {
            // Fireworks bokeh dust
            base.size = 3 + Math.random() * 6;
            base.vy = -(8 + Math.random() * 16);
        }
        return base;
    }

    function launchFirework(x, targetY, accent) {
        rockets.push({
            x: x ?? width * (0.16 + Math.random() * 0.68),
            y: height + 10,
            vy: -(height * (0.68 + Math.random() * 0.25)),
            targetY: targetY ?? height * (0.14 + Math.random() * 0.34),
            accent
        });
    }

    function explodeFirework(x, y, accent) {
        const palette = [accent, '#FFFFFF', '#FDE68A', '#F97316'];
        const color = palette[Math.floor(Math.random() * palette.length)];
        const count = 34;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
            const speed = 90 + Math.random() * (Math.min(width, height) * 0.28);
            particles.push({
                spark: true,
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2.5 + Math.random() * 3.5,
                color,
                life: 0.9 + Math.random() * 0.65,
                maxLife: 1.55
            });
        }
    }

    function triggerBurst() {
        const s = getState();
        if (s.effect === 'fireworks') {
            explodeFirework(width * 0.28, height * 0.26, s.accent);
            explodeFirework(width * 0.72, height * 0.22, s.accent);
            explodeFirework(width * 0.5, height * 0.16, '#FFFFFF');
        } else if (s.effect === 'confetti') {
            for (let i = 0; i < 24; i++) particles.push(createAmbientParticle('confetti', false));
        }
    }

    function roundRectPath(x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function drawCrescent(cx, cy, radius, color) {
        const mCtx = moonCanvas.getContext('2d');
        mCtx.clearRect(0, 0, moonCanvas.width, moonCanvas.height);
        mCtx.fillStyle = color;
        mCtx.beginPath();
        mCtx.arc(110, 110, 68, 0, Math.PI * 2);
        mCtx.fill();
        mCtx.globalCompositeOperation = 'destination-out';
        mCtx.beginPath();
        mCtx.arc(134, 96, 56, 0, Math.PI * 2);
        mCtx.fill();
        mCtx.globalCompositeOperation = 'source-over';

        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.shadowColor = color;
        ctx.shadowBlur = 32;
        ctx.drawImage(moonCanvas, cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.restore();
    }

    function drawAlpona(cx, cy, radius, color) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(elapsed * 0.04);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.14;
        ctx.lineWidth = Math.max(2, radius * 0.01);
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.84, 0, Math.PI * 2);
        ctx.stroke();
        const petals = 16;
        for (let i = 0; i < petals; i++) {
            const a = (Math.PI * 2 * i) / petals;
            ctx.beginPath();
            ctx.ellipse(
                Math.cos(a) * radius * 0.92,
                Math.sin(a) * radius * 0.92,
                radius * 0.08,
                radius * 0.035,
                a,
                0,
                Math.PI * 2
            );
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawHeart(x, y, size, color, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size / 20, size / 20);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.bezierCurveTo(-12, -4, -18, -14, -8, -18);
        ctx.bezierCurveTo(-2, -20, 0, -14, 0, -12);
        ctx.bezierCurveTo(0, -14, 2, -20, 8, -18);
        ctx.bezierCurveTo(18, -14, 12, -4, 0, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function wrapLines(text, maxWidth, font, maxLines = 4) {
        if (!text) return [];
        ctx.font = font;
        const words = text.trim().split(/\s+/);
        const lines = [];
        let line = '';
        for (let i = 0; i < words.length; i++) {
            const test = line ? `${line} ${words[i]}` : words[i];
            if (ctx.measureText(test).width > maxWidth && line) {
                lines.push(line);
                line = words[i];
                if (lines.length === maxLines - 1) {
                    const rest = words.slice(i + 1).join(' ');
                    if (rest) {
                        let tail = `${line} ${rest}`;
                        while (ctx.measureText(tail + '...').width > maxWidth && tail.length > 4) {
                            tail = tail.slice(0, -1);
                        }
                        line = tail !== `${line} ${rest}` ? `${tail}...` : tail;
                    }
                    break;
                }
            } else {
                line = test;
            }
        }
        if (line) lines.push(line);
        return lines;
    }

    function parseTargetDate(dateStr) {
        if (!dateStr) return null;
        const parts = dateStr.split('-').map(Number);
        if (parts.length !== 3 || parts.some(isNaN)) return null;
        return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0);
    }

    function formatCountdown(dateStr) {
        const target = parseTargetDate(dateStr);
        if (!target) return null;
        const diff = target - new Date();
        if (diff <= 0) return { live: true, label: 'IT IS HERE' };
        const totalSec = Math.floor(diff / 1000);
        const days = Math.floor(totalSec / 86400);
        const hrs = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        const p = n => String(n).padStart(2, '0');
        return { live: false, label: `${days}d  :  ${p(hrs)}h  :  ${p(mins)}m  :  ${p(secs)}s` };
    }

    function updateParticles(dt, effect, accent) {
        if (effect === 'fireworks') {
            burstCooldown -= dt;
            if (burstCooldown <= 0) {
                launchFirework(undefined, undefined, accent);
                burstCooldown = 0.65 + Math.random() * 0.7;
            }
            for (let i = rockets.length - 1; i >= 0; i--) {
                const r = rockets[i];
                r.y += r.vy * dt;
                if (r.y <= r.targetY) {
                    explodeFirework(r.x, r.y, r.accent);
                    rockets.splice(i, 1);
                }
            }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            if (p.spark) {
                p.life -= dt;
                p.vy += 120 * dt;
                p.vx *= 0.985;
                p.vy *= 0.985;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                if (p.life <= 0) particles.splice(i, 1);
                continue;
            }

            p.phase += dt * 1.8;
            p.x += (p.vx + Math.sin(p.phase) * 18) * dt;
            p.y += p.vy * dt;
            p.rot += p.vrot * dt;

            if (p.vy > 0 && p.y > height + 30) {
                Object.assign(p, createAmbientParticle(effect, false));
            } else if (p.vy < 0 && p.y < -40) {
                Object.assign(p, createAmbientParticle(effect, false));
            }
            if (p.x < -30) p.x = width + 20;
            if (p.x > width + 30) p.x = -20;
        }
    }

    function drawBackgroundAndMotif(s) {
        const grad = ctx.createLinearGradient(0, 0, width * 0.3, height);
        grad.addColorStop(0, s.bg1);
        grad.addColorStop(1, s.bg2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Soft ambient accent halo
        const unit = Math.min(width, height);
        const halo = ctx.createRadialGradient(width * 0.5, height * 0.28, unit * 0.05, width * 0.5, height * 0.28, unit * 0.72);
        halo.addColorStop(0, `${s.accent}2B`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);

        // Sunburst rays
        if (s.effect === 'rays') {
            ctx.save();
            ctx.translate(width / 2, height * 0.44);
            ctx.rotate(elapsed * 0.06);
            ctx.fillStyle = `${s.accent}10`;
            for (let i = 0; i < 12; i++) {
                ctx.rotate((Math.PI * 2) / 12);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(-unit * 0.08, -unit * 1.4);
                ctx.lineTo(unit * 0.08, -unit * 1.4);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        }

        const ev = EVENTS_API.getEventById(s.eventId);
        if (ev.motif === 'stars' || s.effect === 'lanterns') {
            for (const st of stars) {
                const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2 + st.phase));
                ctx.fillStyle = `rgba(255,255,255,${twinkle.toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(st.x * width, st.y * height, st.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        if (ev.motif === 'crescent') {
            drawCrescent(width * 0.5, height * 0.2, unit * 0.14, s.accent);
        }
        if (ev.motif === 'alpona') {
            drawAlpona(width * 0.5, height * 0.5, unit * 0.46, s.accent);
        }
    }

    function drawParticles(s) {
        const swatches = [s.accent, '#FFFFFF', '#F87171', '#38BDF8'];

        // Rising firework rockets
        for (const r of rockets) {
            ctx.fillStyle = r.accent;
            ctx.beginPath();
            ctx.arc(r.x, r.y, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        for (const p of particles) {
            if (p.spark) {
                const a = Math.max(0, p.life / p.maxLife);
                ctx.save();
                ctx.globalAlpha = a;
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                continue;
            }

            if (s.effect === 'lanterns') {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(Math.sin(p.phase) * 0.08);
                ctx.globalAlpha = p.alpha * 0.78;
                ctx.shadowColor = s.accent;
                ctx.shadowBlur = 18;
                ctx.fillStyle = s.accent;
                roundRectPath(-p.size * 0.5, -p.size * 0.7, p.size, p.size * 1.3, p.size * 0.35);
                ctx.fill();
                ctx.fillStyle = '#FFF9DB';
                ctx.beginPath();
                ctx.arc(0, p.size * 0.12, p.size * 0.25, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            } else if (s.effect === 'hearts') {
                drawHeart(p.x, p.y, p.size, p.hueOffset === 0 ? '#FFFFFF' : s.accent, p.alpha * 0.72);
            } else if (s.effect === 'petals') {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.globalAlpha = p.alpha * 0.75;
                ctx.fillStyle = p.hueOffset === 0 ? '#FFFFFF' : s.accent;
                ctx.beginPath();
                ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            } else if (s.effect === 'confetti') {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.globalAlpha = p.alpha * 0.82;
                ctx.fillStyle = swatches[p.hueOffset % swatches.length];
                ctx.fillRect(-p.size / 2, -p.size * 0.22, p.size, p.size * 0.44);
                ctx.restore();
            } else if (s.effect === 'snow') {
                ctx.fillStyle = `rgba(255,255,255,${(p.alpha * 0.78).toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // diya / rays / fireworks ambient bokeh
                ctx.save();
                ctx.globalAlpha = p.alpha * 0.5;
                ctx.fillStyle = s.accent;
                ctx.shadowColor = s.accent;
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }
    }

    function drawFrameAndContent(s) {
        const unit = Math.min(width, height);
        const framePad = unit * 0.045;

        // Subtle inner border frame
        ctx.save();
        ctx.strokeStyle = `${s.accent}66`;
        ctx.lineWidth = Math.max(2, unit * 0.0028);
        roundRectPath(framePad, framePad, width - framePad * 2, height - framePad * 2, unit * 0.025);
        ctx.stroke();

        // Corner accent ticks
        ctx.strokeStyle = s.accent;
        ctx.lineWidth = Math.max(3, unit * 0.0045);
        const corner = unit * 0.055;
        const x1 = framePad, y1 = framePad, x2 = width - framePad, y2 = height - framePad;
        const corners = [
            [[x1 + corner, y1], [x1, y1], [x1, y1 + corner]],
            [[x2 - corner, y1], [x2, y1], [x2, y1 + corner]],
            [[x1 + corner, y2], [x1, y2], [x1, y2 - corner]],
            [[x2 - corner, y2], [x2, y2], [x2, y2 - corner]]
        ];
        corners.forEach(pts => {
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            ctx.lineTo(pts[1][0], pts[1][1]);
            ctx.lineTo(pts[2][0], pts[2][1]);
            ctx.stroke();
        });
        ctx.restore();

        // Typography layout anchored cleanly inside center box
        const centerX = width / 2;
        const safeW = width - framePad * 3.8;
        const ev = EVENTS_API.getEventById(s.eventId);

        let curY = s.ratio === '9:16' ? height * 0.22 : s.ratio === '16:9' ? height * 0.17 : height * 0.19;

        // Optional uploaded logo in Promo mode
        if (s.mode === 'promo' && s.logoImg && s.logoImg.complete && s.logoImg.naturalWidth > 0) {
            const maxLogoH = unit * 0.12;
            const aspect = s.logoImg.naturalWidth / s.logoImg.naturalHeight;
            const drawH = maxLogoH;
            const drawW = Math.min(safeW * 0.45, drawH * aspect);
            ctx.drawImage(s.logoImg, centerX - drawW / 2, curY - drawH * 0.65, drawW, drawH);
            curY += maxLogoH * 0.85;
        }

        // Eyebrow pill
        const eyebrow = (s.mode === 'promo' ? 'LIMITED TIME OFFER' : (ev.eyebrow || 'GREETING')).toUpperCase();
        const eyeFontSize = Math.round(unit * 0.022);
        ctx.font = `700 ${eyeFontSize}px Inter, sans-serif`;
        const eyeW = ctx.measureText(eyebrow).width + eyeFontSize * 2.1;
        const eyeH = eyeFontSize * 2.1;
        ctx.fillStyle = `${s.accent}24`;
        roundRectPath(centerX - eyeW / 2, curY - eyeH / 2, eyeW, eyeH, eyeH / 2);
        ctx.fill();
        ctx.strokeStyle = `${s.accent}99`;
        ctx.lineWidth = Math.max(1.5, unit * 0.002);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = s.accent;
        ctx.fillText(eyebrow, centerX, curY + 1);
        curY += unit * 0.085;

        // Recipient / Brand subtitle
        if (s.to && s.to.trim()) {
            const prefix = s.mode === 'promo' ? '' : 'TO: ';
            const toText = `${prefix}${s.to.trim().toUpperCase()}`;
            ctx.font = `600 ${Math.round(unit * 0.026)}px Inter, "Noto Sans Bengali", sans-serif`;
            ctx.fillStyle = '#E5E7EB';
            ctx.fillText(toText, centerX, curY, safeW);
            curY += unit * 0.068;
        }

        // Main Headline
        const titleText = s.title.trim() || ev.title;
        let titleSize = Math.round(unit * (s.ratio === '16:9' ? 0.095 : 0.085));
        ctx.font = `700 ${titleSize}px "Playfair Display", "Noto Sans Bengali", serif`;
        const titleLines = wrapLines(titleText, safeW, ctx.font, 2);
        if (titleLines.length > 1) {
            titleSize = Math.round(titleSize * 0.86);
            ctx.font = `700 ${titleSize}px "Playfair Display", "Noto Sans Bengali", serif`;
        }
        ctx.fillStyle = '#FFFFFF';
        const titleLineH = titleSize * 1.15;
        for (const line of titleLines) {
            ctx.fillText(line, centerX, curY + titleLineH * 0.28, safeW);
            curY += titleLineH;
        }

        // Accent divider line
        curY += unit * 0.02;
        ctx.fillStyle = s.accent;
        ctx.fillRect(centerX - unit * 0.075, curY, unit * 0.15, Math.max(3, unit * 0.0045));
        curY += unit * 0.062;

        // Message body
        const msgSize = Math.round(unit * (s.ratio === '16:9' ? 0.036 : 0.034));
        const msgFont = `400 ${msgSize}px Inter, "Noto Sans Bengali", sans-serif`;
        const msgLines = wrapLines(s.message, safeW * 0.9, msgFont, s.ratio === '9:16' ? 5 : 3);
        ctx.font = msgFont;
        ctx.fillStyle = '#E5E7EB';
        const msgLineH = msgSize * 1.48;
        for (const line of msgLines) {
            ctx.fillText(line, centerX, curY, safeW * 0.92);
            curY += msgLineH;
        }

        // Store Promo Coupon Box
        if (s.mode === 'promo' && s.coupon && s.coupon.trim()) {
            curY += unit * 0.032;
            const code = s.coupon.trim().toUpperCase();
            const codeFont = `800 ${Math.round(unit * 0.044)}px ui-monospace, SFMono-Regular, monospace`;
            ctx.font = codeFont;
            const boxW = Math.min(safeW * 0.72, Math.max(unit * 0.36, ctx.measureText(code).width + unit * 0.12));
            const boxH = unit * 0.11;

            ctx.save();
            ctx.fillStyle = 'rgba(0,0,0,0.34)';
            roundRectPath(centerX - boxW / 2, curY, boxW, boxH, unit * 0.018);
            ctx.fill();
            ctx.setLineDash([unit * 0.012, unit * 0.009]);
            ctx.strokeStyle = s.accent;
            ctx.lineWidth = Math.max(2, unit * 0.003);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#D1D5DB';
            ctx.font = `600 ${Math.round(unit * 0.017)}px Inter, sans-serif`;
            ctx.fillText('USE CODE', centerX, curY + boxH * 0.28);
            ctx.fillStyle = s.accent;
            ctx.font = codeFont;
            ctx.fillText(code, centerX, curY + boxH * 0.67);
            ctx.restore();
            curY += boxH + unit * 0.035;
        }

        // Countdown Pill
        if (s.showCountdown && s.targetDate) {
            const cd = formatCountdown(s.targetDate);
            if (cd) {
                const cdY = s.mode === 'promo' ? curY + unit * 0.03 : height - framePad - unit * (s.ratio === '16:9' ? 0.19 : 0.195);
                const cdText = cd.live ? cd.label : `${s.mode === 'promo' ? 'ENDS IN  ' : ''}${cd.label}`;
                const cdFont = `700 ${Math.round(unit * 0.028)}px ui-monospace, SFMono-Regular, monospace`;
                ctx.font = cdFont;
                const pillW = Math.min(safeW * 0.9, ctx.measureText(cdText).width + unit * 0.085);
                const pillH = unit * 0.068;

                ctx.fillStyle = 'rgba(0,0,0,0.38)';
                roundRectPath(centerX - pillW / 2, cdY - pillH / 2, pillW, pillH, pillH / 2);
                ctx.fill();
                ctx.strokeStyle = `${s.accent}80`;
                ctx.lineWidth = Math.max(1.5, unit * 0.0022);
                ctx.stroke();

                ctx.fillStyle = cd.live ? s.accent : '#FFFFFF';
                ctx.fillText(cdText, centerX, cdY + 1);
            }
        }

        // Footer CTA (Promo) or Signature (Personal)
        const footerY = height - framePad - unit * 0.085;
        if (s.mode === 'promo' && s.cta && s.cta.trim()) {
            const ctaText = s.cta.trim().toUpperCase();
            const ctaFont = `800 ${Math.round(unit * 0.026)}px Inter, sans-serif`;
            ctx.font = ctaFont;
            const btnW = Math.min(safeW * 0.65, ctx.measureText(ctaText).width + unit * 0.11);
            const btnH = unit * 0.072;
            ctx.fillStyle = s.accent;
            roundRectPath(centerX - btnW / 2, footerY - btnH / 2 - unit * 0.016, btnW, btnH, btnH / 2);
            ctx.fill();
            ctx.fillStyle = '#1E2024';
            ctx.fillText(ctaText, centerX, footerY - unit * 0.015);
            if (s.from && s.from.trim()) {
                ctx.fillStyle = '#D1D5DB';
                ctx.font = `500 ${Math.round(unit * 0.02)}px Inter, "Noto Sans Bengali", sans-serif`;
                ctx.fillText(s.from.trim(), centerX, footerY + unit * 0.044);
            }
        } else if (s.from && s.from.trim()) {
            ctx.fillStyle = '#9CA3AF';
            ctx.font = `600 ${Math.round(unit * 0.019)}px Inter, sans-serif`;
            ctx.fillText('WARM WISHES FROM', centerX, footerY - unit * 0.026);
            ctx.fillStyle = s.accent;
            ctx.font = `700 ${Math.round(unit * 0.032)}px Inter, "Noto Sans Bengali", sans-serif`;
            ctx.fillText(s.from.trim(), centerX, footerY + unit * 0.014, safeW);
        }
    }

    let lastEffect = null;

    function renderFrame(dt) {
        const s = getState();
        const r = EVENTS_API.RATIOS[s.ratio] || EVENTS_API.RATIOS['1:1'];
        if (canvas.width !== r.width || canvas.height !== r.height) {
            canvas.width = r.width;
            canvas.height = r.height;
            width = r.width;
            height = r.height;
            seedAmbient(s.effect);
            lastEffect = s.effect;
        }
        if (lastEffect !== s.effect) {
            seedAmbient(s.effect);
            lastEffect = s.effect;
        }

        elapsed += dt;
        updateParticles(dt, s.effect, s.accent);

        drawBackgroundAndMotif(s);
        drawParticles(s);
        drawFrameAndContent(s);
    }

    function loop(now) {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        renderFrame(dt);
        rafId = requestAnimationFrame(loop);
    }

    return {
        start() {
            if (rafId) return;
            lastTime = performance.now();
            rafId = requestAnimationFrame(loop);
        },
        stop() {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
        },
        triggerBurst,
        renderFrame
    };
};