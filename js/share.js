window.CardForge = window.CardForge || {};

window.CardForge.Share = (() => {
    let audioCtx = null;
    let muted = false;

    function toBase64Url(str) {
        const bytes = new TextEncoder().encode(str);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) {
            bin += String.fromCharCode(bytes[i]);
        }
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    function fromBase64Url(b64url) {
        let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) {
            bytes[i] = bin.charCodeAt(i);
        }
        return new TextDecoder().decode(bytes);
    }

    function encodeCard(s) {
        const payload = {
            e: s.eventId,
            md: s.mode,
            r: s.ratio,
            t: s.title,
            to: s.to,
            fr: s.from,
            m: s.message,
            dt: s.targetDate,
            sc: s.showCountdown ? 1 : 0,
            b1: s.bg1,
            b2: s.bg2,
            ac: s.accent,
            fx: s.effect
        };
        if (s.mode === 'promo') {
            payload.cp = s.coupon;
            payload.ct = s.cta;
        }
        return toBase64Url(JSON.stringify(payload));
    }

    function decodeCard(hashStr) {
        if (!hashStr || !hashStr.startsWith('#c=')) return null;
        try {
            const raw = hashStr.slice(3);
            const data = JSON.parse(fromBase64Url(raw));
            if (!data || typeof data !== 'object' || !data.e) return null;
            return data;
        } catch {
            return null;
        }
    }

    function playRevealChime() {
        if (muted) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            if (!audioCtx) audioCtx = new AudioCtx();
            if (audioCtx.state === 'suspended') audioCtx.resume();

            const notes = [523.25, 659.25, 783.99, 1046.5];
            const now = audioCtx.currentTime;
            notes.forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + idx * 0.09);
                gain.gain.setValueAtTime(0.001, now + idx * 0.09);
                gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.09 + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.09 + 0.85);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now + idx * 0.09);
                osc.stop(now + idx * 0.09 + 0.9);
            });
        } catch {
            // Audio unavailable
        }
    }

    function toggleMute() {
        muted = !muted;
        return muted;
    }

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function downloadImage(canvas, format, filename) {
        return new Promise((resolve) => {
            const mime = format === 'webp' ? 'image/webp' : 'image/png';
            canvas.toBlob((blob) => {
                if (blob) downloadBlob(blob, `${filename}.${format}`);
                resolve(Boolean(blob));
            }, mime, 0.94);
        });
    }

    function pickVideoFormat() {
        if (typeof MediaRecorder === 'undefined') return null;
        const candidates = [
            { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
            { mime: 'video/mp4', ext: 'mp4' },
            { mime: 'video/webm;codecs=vp9', ext: 'webm' },
            { mime: 'video/webm;codecs=vp8', ext: 'webm' },
            { mime: 'video/webm', ext: 'webm' }
        ];
        for (const c of candidates) {
            if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c.mime)) {
                return c;
            }
        }
        return { mime: '', ext: 'webm' };
    }

    function recordVideo(canvas, durationMs, onProgress, onBurst) {
        return new Promise((resolve, reject) => {
            if (!canvas.captureStream || typeof MediaRecorder === 'undefined') {
                reject(new Error('Video recording is not supported in this browser.'));
                return;
            }

            const chosen = pickVideoFormat();
            if (!chosen) {
                reject(new Error('No supported video codec found.'));
                return;
            }

            let stream;
            try {
                stream = canvas.captureStream(30);
            } catch {
                reject(new Error('Canvas capture is blocked in this browser.'));
                return;
            }

            const options = chosen.mime ? { mimeType: chosen.mime, videoBitsPerSecond: 4000000 } : {};
            let recorder;
            try {
                recorder = new MediaRecorder(stream, options);
            } catch {
                stream.getTracks().forEach(t => t.stop());
                reject(new Error('Could not initialize video recorder.'));
                return;
            }

            const chunks = [];
            recorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) chunks.push(e.data);
            };
            recorder.onerror = () => {
                stream.getTracks().forEach(t => t.stop());
                reject(new Error('Recording failed during capture.'));
            };
            recorder.onstop = () => {
                stream.getTracks().forEach(t => t.stop());
                const blob = new Blob(chunks, { type: chosen.mime || 'video/webm' });
                resolve({ blob, ext: chosen.ext });
            };

            if (onBurst) onBurst();
            recorder.start();

            const start = performance.now();
            const timer = setInterval(() => {
                const pct = Math.min(1, (performance.now() - start) / durationMs);
                if (onProgress) onProgress(pct);
                if (pct >= 1) {
                    clearInterval(timer);
                    if (recorder.state !== 'inactive') recorder.stop();
                }
            }, 120);
        });
    }

    return {
        encodeCard,
        decodeCard,
        playRevealChime,
        toggleMute,
        downloadBlob,
        downloadImage,
        recordVideo
    };
})();