(() => {
    const CF = window.CardForge;
    const Share = CF.Share;

    const initialEvent = CF.getDefaultUpcomingEvent();
    const initialDate = CF.getNextOccurrence(initialEvent);

    const state = {
        eventFilter: 'upcoming',
        eventId: initialEvent.id,
        mode: 'personal',
        ratio: '1:1',
        title: initialEvent.title,
        to: 'Friends & Family',
        from: '',
        message: initialEvent.message,
        coupon: initialEvent.coupon || 'SAVE20',
        cta: initialEvent.cta || 'SHOP NOW',
        showCountdown: true,
        targetDate: initialDate ? CF.toIsoDate(initialDate) : '',
        bg1: initialEvent.bg1,
        bg2: initialEvent.bg2,
        accent: initialEvent.accent,
        effect: initialEvent.effect,
        logoImg: null,
        isRecording: false
    };

    const els = {
        studioView: document.getElementById('studio-view'),
        receiverView: document.getElementById('receiver-view'),
        studioCanvasSlot: document.getElementById('studio-canvas-slot'),
        receiverCanvasSlot: document.getElementById('receiver-canvas-slot'),
        canvas: document.getElementById('card-canvas'),
        revealCurtain: document.getElementById('reveal-curtain'),
        revealEyebrow: document.getElementById('reveal-eyebrow'),
        revealTo: document.getElementById('reveal-to'),
        revealFrom: document.getElementById('reveal-from'),
        btnOpenCard: document.getElementById('btn-open-card'),
        btnReceiverSound: document.getElementById('btn-receiver-sound'),
        btnReceiverDl: document.getElementById('btn-receiver-dl'),
        btnReceiverBack: document.getElementById('btn-receiver-back'),

        nextEventBanner: document.getElementById('next-event-banner'),
        statusBadge: document.getElementById('status-badge'),
        btnPreviewReveal: document.getElementById('btn-preview-reveal'),
        eventGrid: document.getElementById('event-grid'),
        filterBtns: document.querySelectorAll('.ev-filter-btn'),
        modeBtns: document.querySelectorAll('.mode-btn'),
        ratioBtns: document.querySelectorAll('.ratio-btn'),

        inTitle: document.getElementById('in-title'),
        inTo: document.getElementById('in-to'),
        inFrom: document.getElementById('in-from'),
        lblTo: document.getElementById('lbl-to'),
        lblFrom: document.getElementById('lbl-from'),
        inMessage: document.getElementById('in-message'),
        promoFields: document.getElementById('promo-fields'),
        inCoupon: document.getElementById('in-coupon'),
        inCta: document.getElementById('in-cta'),
        inLogo: document.getElementById('in-logo'),
        btnUploadLogo: document.getElementById('btn-upload-logo'),
        btnRemoveLogo: document.getElementById('btn-remove-logo'),
        inShowCountdown: document.getElementById('in-show-countdown'),
        inDate: document.getElementById('in-date'),

        inEffect: document.getElementById('in-effect'),
        inBg1: document.getElementById('in-bg1'),
        inBg2: document.getElementById('in-bg2'),
        inAccent: document.getElementById('in-accent'),
        lblBg1: document.getElementById('lbl-bg1'),
        lblBg2: document.getElementById('lbl-bg2'),
        lblAccent: document.getElementById('lbl-accent'),
        btnResetTheme: document.getElementById('btn-reset-theme'),
        ratioMeta: document.getElementById('ratio-meta'),

        btnCopyLink: document.getElementById('btn-copy-link'),
        btnDlPng: document.getElementById('btn-dl-png'),
        btnDlWebp: document.getElementById('btn-dl-webp'),
        btnRecordVideo: document.getElementById('btn-record-video'),
        shareUrlBox: document.getElementById('share-url-box'),
        shareUrlInput: document.getElementById('share-url-input'),
        exportNote: document.getElementById('export-note')
    };

    const renderer = CF.createRenderer(els.canvas, () => state);

    function flashStatus(msg, active = true) {
        els.statusBadge.textContent = msg;
        els.statusBadge.className = active
            ? 'bg-[#FFC93C] text-[#2B2D31] px-3 py-2 rounded-lg font-bold'
            : 'bg-[#232529] border border-[#383A40] px-3 py-2 rounded-lg text-[#FFC93C] font-semibold';
        clearTimeout(flashStatus.t);
        flashStatus.t = setTimeout(() => {
            els.statusBadge.textContent = 'Ready';
            els.statusBadge.className = 'bg-[#232529] border border-[#383A40] px-3 py-2 rounded-lg text-[#FFC93C] font-semibold';
        }, 2000);
    }

    function populateEffectOptions() {
        els.inEffect.innerHTML = CF.EFFECT_OPTIONS
            .map(o => `<option value="${o.id}">${o.label}</option>`)
            .join('');
    }

    function renderEventBanner() {
        const nextEv = CF.getDefaultUpcomingEvent();
        const nextOcc = CF.getNextOccurrence(nextEv);
        const days = nextOcc ? Math.max(0, Math.round((nextOcc - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000)) : null;
        if (days === 0) {
            els.nextEventBanner.textContent = `Today: ${nextEv.name}`;
        } else if (days !== null) {
            els.nextEventBanner.textContent = `Next up: ${nextEv.name} (${days}d left)`;
        } else {
            els.nextEventBanner.textContent = 'All-season animated cards';
        }
    }

    function renderEventGrid() {
        const list = CF.getSortedEvents(state.eventFilter);
        els.eventGrid.innerHTML = list.map((ev, idx) => {
            const active = ev.id === state.eventId;
            const badge = state.eventFilter === 'upcoming' && idx === 0
                ? `<span class="text-[10px] font-mono font-bold text-[#2B2D31] bg-[#FFC93C] px-1.5 py-0.5 rounded">NEXT</span>`
                : ev.daysLeft !== null
                    ? `<span class="text-[10px] font-mono text-[#94969C]">${ev.daysLeft === 0 ? 'Today' : `${ev.daysLeft}d`}</span>`
                    : '';
            return `
                <button
                    type="button"
                    data-event-id="${ev.id}"
                    class="ev-card text-left p-3 rounded-lg border transition-colors ${
                        active
                            ? 'bg-[#1E2024] border-[#FFC93C] ring-1 ring-[#FFC93C]'
                            : 'bg-[#1E2024]/70 border-[#383A40] hover:border-[#94969C]'
                    }"
                >
                    <div class="flex items-center justify-between gap-1 mb-1">
                        <span class="w-3 h-3 rounded-full border border-white/20 shrink-0" style="background:${ev.accent};"></span>
                        ${badge}
                    </div>
                    <div class="text-xs font-bold text-white truncate">${ev.name}</div>
                    <div class="text-[10px] text-[#94969C] truncate mt-0.5">${ev.dateLabel}</div>
                </button>
            `;
        }).join('');
    }

    function syncFormFromState() {
        els.inTitle.value = state.title;
        els.inTo.value = state.to;
        els.inFrom.value = state.from;
        els.inMessage.value = state.message;
        els.inCoupon.value = state.coupon;
        els.inCta.value = state.cta;
        els.inShowCountdown.checked = state.showCountdown;
        els.inDate.value = state.targetDate;
        els.inEffect.value = state.effect;
        els.inBg1.value = state.bg1;
        els.inBg2.value = state.bg2;
        els.inAccent.value = state.accent;
        els.lblBg1.textContent = state.bg1.toUpperCase();
        els.lblBg2.textContent = state.bg2.toUpperCase();
        els.lblAccent.textContent = state.accent.toUpperCase();
        els.ratioMeta.textContent = (CF.RATIOS[state.ratio] || CF.RATIOS['1:1']).label;

        const isPromo = state.mode === 'promo';
        els.promoFields.classList.toggle('hidden', !isPromo);
        els.lblTo.textContent = isPromo ? 'Tagline / Audience (Optional)' : 'Recipient (To)';
        els.lblFrom.textContent = isPromo ? 'Brand Name / Website' : 'Sender (From)';

        els.modeBtns.forEach(b => {
            const act = b.dataset.mode === state.mode;
            b.className = act
                ? 'mode-btn px-3 py-1 rounded-md bg-[#FFC93C] text-[#2B2D31] text-xs font-bold transition-colors'
                : 'mode-btn px-3 py-1 rounded-md text-[#D9DADC] hover:text-white text-xs font-semibold transition-colors';
        });

        els.ratioBtns.forEach(b => {
            const act = b.dataset.ratio === state.ratio;
            b.className = act
                ? 'ratio-btn py-2 rounded-lg bg-[#FFC93C] text-[#2B2D31] text-xs font-bold transition-colors'
                : 'ratio-btn py-2 rounded-lg bg-[#1E2024] hover:bg-[#383A40] border border-[#383A40] text-[#D9DADC] text-xs font-semibold transition-colors';
        });
    }

    function applyEventPreset(eventId, preserveUserNames = true) {
        const ev = CF.getEventById(eventId);
        state.eventId = ev.id;
        state.bg1 = ev.bg1;
        state.bg2 = ev.bg2;
        state.accent = ev.accent;
        state.effect = ev.effect;

        if (state.mode === 'promo') {
            state.title = ev.promoTitle || ev.title;
            state.message = ev.promoMessage || ev.message;
            state.coupon = ev.coupon || 'SAVE20';
            state.cta = ev.cta || 'SHOP NOW';
        } else {
            state.title = ev.title;
            state.message = ev.message;
        }

        const nextOcc = CF.getNextOccurrence(ev);
        state.targetDate = nextOcc ? CF.toIsoDate(nextOcc) : '';
        state.showCountdown = Boolean(nextOcc);

        if (!preserveUserNames) {
            state.to = 'Friends & Family';
        }
        renderEventGrid();
        syncFormFromState();
        renderer.triggerBurst();
    }

    function buildShareUrl() {
        const base = window.location.href.split('#')[0];
        return `${base}#c=${Share.encodeCard(state)}`;
    }

    function openReceiverView(cardData = null) {
        if (cardData) {
            const ev = CF.getEventById(cardData.e);
            state.eventId = ev.id;
            state.mode = cardData.md === 'promo' ? 'promo' : 'personal';
            state.ratio = CF.RATIOS[cardData.r] ? cardData.r : '1:1';
            state.title = typeof cardData.t === 'string' ? cardData.t : ev.title;
            state.to = typeof cardData.to === 'string' ? cardData.to : '';
            state.from = typeof cardData.fr === 'string' ? cardData.fr : '';
            state.message = typeof cardData.m === 'string' ? cardData.m : ev.message;
            state.coupon = typeof cardData.cp === 'string' ? cardData.cp : '';
            state.cta = typeof cardData.ct === 'string' ? cardData.ct : 'SHOP NOW';
            state.targetDate = typeof cardData.dt === 'string' ? cardData.dt : '';
            state.showCountdown = cardData.sc === 1;
            state.bg1 = cardData.b1 || ev.bg1;
            state.bg2 = cardData.b2 || ev.bg2;
            state.accent = cardData.ac || ev.accent;
            state.effect = cardData.fx || ev.effect;
        }

        const ev = CF.getEventById(state.eventId);
        els.revealEyebrow.textContent = state.mode === 'promo' ? 'SPECIAL OFFER' : (ev.eyebrow || 'GREETING');
        els.revealTo.textContent = state.to ? state.to : state.title;
        els.revealFrom.textContent = state.from ? `From ${state.from}` : 'Tap below to reveal';

        els.receiverCanvasSlot.appendChild(els.canvas);
        els.revealCurtain.classList.remove('is-opening');
        els.studioView.classList.add('hidden');
        els.receiverView.classList.remove('hidden');
    }

    function exitReceiverView() {
        els.studioCanvasSlot.appendChild(els.canvas);
        els.receiverView.classList.add('hidden');
        els.studioView.classList.remove('hidden');
        if (window.location.hash.startsWith('#c=')) {
            history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        renderEventGrid();
        syncFormFromState();
    }

    // Event bindings
    els.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            state.eventFilter = btn.dataset.filter;
            els.filterBtns.forEach(b => {
                const act = b.dataset.filter === state.eventFilter;
                b.className = act
                    ? 'ev-filter-btn px-2.5 py-1 rounded-md bg-[#FFC93C] text-[#2B2D31] text-[11px] font-bold transition-colors'
                    : 'ev-filter-btn px-2.5 py-1 rounded-md bg-[#1E2024] hover:bg-[#383A40] border border-[#383A40] text-[#D9DADC] text-[11px] font-semibold transition-colors';
            });
            renderEventGrid();
        });
    });

    els.eventGrid.addEventListener('click', (e) => {
        const card = e.target.closest('button[data-event-id]');
        if (card) applyEventPreset(card.dataset.eventId);
    });

    els.modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (state.mode === btn.dataset.mode) return;
            state.mode = btn.dataset.mode;
            const ev = CF.getEventById(state.eventId);
            if (state.mode === 'promo') {
                state.title = ev.promoTitle || state.title;
                state.message = ev.promoMessage || state.message;
                state.coupon = ev.coupon || state.coupon;
                state.cta = ev.cta || state.cta;
                if (state.to === 'Friends & Family') state.to = 'Limited Drop';
            } else {
                state.title = ev.title;
                state.message = ev.message;
                if (state.to === 'Limited Drop') state.to = 'Friends & Family';
            }
            syncFormFromState();
        });
    });

    els.ratioBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            state.ratio = btn.dataset.ratio;
            syncFormFromState();
        });
    });

    els.inTitle.addEventListener('input', e => { state.title = e.target.value; });
    els.inTo.addEventListener('input', e => { state.to = e.target.value; });
    els.inFrom.addEventListener('input', e => { state.from = e.target.value; });
    els.inMessage.addEventListener('input', e => { state.message = e.target.value; });
    els.inCoupon.addEventListener('input', e => { state.coupon = e.target.value; });
    els.inCta.addEventListener('input', e => { state.cta = e.target.value; });
    els.inShowCountdown.addEventListener('change', e => { state.showCountdown = e.target.checked; });
    els.inDate.addEventListener('change', e => { state.targetDate = e.target.value; });
    els.inEffect.addEventListener('change', e => { state.effect = e.target.value; renderer.triggerBurst(); });

    els.inBg1.addEventListener('input', e => { state.bg1 = e.target.value; els.lblBg1.textContent = e.target.value.toUpperCase(); });
    els.inBg2.addEventListener('input', e => { state.bg2 = e.target.value; els.lblBg2.textContent = e.target.value.toUpperCase(); });
    els.inAccent.addEventListener('input', e => { state.accent = e.target.value; els.lblAccent.textContent = e.target.value.toUpperCase(); });

    els.btnResetTheme.addEventListener('click', () => {
        const ev = CF.getEventById(state.eventId);
        state.bg1 = ev.bg1;
        state.bg2 = ev.bg2;
        state.accent = ev.accent;
        state.effect = ev.effect;
        syncFormFromState();
        flashStatus('Theme Reset', false);
    });

    // Logo Upload
    els.btnUploadLogo.addEventListener('click', () => els.inLogo.click());
    els.inLogo.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                state.logoImg = img;
                els.btnRemoveLogo.classList.remove('hidden');
                els.btnUploadLogo.textContent = `Logo: ${file.name}`;
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });

    els.btnRemoveLogo.addEventListener('click', () => {
        state.logoImg = null;
        els.inLogo.value = '';
        els.btnRemoveLogo.classList.add('hidden');
        els.btnUploadLogo.textContent = 'Upload Brand Logo (PNG / SVG)';
    });

    // Exports
    function getExportName() {
        return `cardforge-${state.eventId}-${state.ratio.replace(':', 'x')}`;
    }

    els.btnCopyLink.addEventListener('click', async () => {
        const url = buildShareUrl();
        els.shareUrlInput.value = url;
        els.shareUrlBox.classList.remove('hidden');
        try {
            await navigator.clipboard.writeText(url);
            flashStatus('Link Copied');
        } catch {
            els.shareUrlInput.select();
            flashStatus('Copy URL Below');
        }
    });

    els.btnDlPng.addEventListener('click', async () => {
        const ok = await Share.downloadImage(els.canvas, 'png', getExportName());
        flashStatus(ok ? 'PNG Saved' : 'Export Failed');
    });

    els.btnDlWebp.addEventListener('click', async () => {
        const ok = await Share.downloadImage(els.canvas, 'webp', getExportName());
        flashStatus(ok ? 'WebP Saved' : 'Export Failed');
    });

    els.btnRecordVideo.addEventListener('click', async () => {
        if (state.isRecording) return;
        state.isRecording = true;
        els.btnRecordVideo.disabled = true;
        const origLabel = els.btnRecordVideo.textContent;
        els.exportNote.textContent = 'Recording animated loop... keep this tab visible.';

        try {
            const { blob, ext } = await Share.recordVideo(
                els.canvas,
                6000,
                (pct) => {
                    els.btnRecordVideo.textContent = `Recording ${Math.round(pct * 100)}%`;
                },
                () => renderer.triggerBurst()
            );
            Share.downloadBlob(blob, `${getExportName()}.${ext}`);
            flashStatus(`${ext.toUpperCase()} Saved`);
            els.exportNote.textContent = `Exported 6s .${ext.toUpperCase()} loop cleanly.`;
        } catch (err) {
            flashStatus('Video Unavailable', false);
            els.exportNote.textContent = err.message || 'Could not record video in this browser.';
        } finally {
            state.isRecording = false;
            els.btnRecordVideo.disabled = false;
            els.btnRecordVideo.textContent = origLabel;
        }
    });

    // Receiver Controls
    els.btnPreviewReveal.addEventListener('click', () => openReceiverView(null));
    els.btnOpenCard.addEventListener('click', () => {
        Share.playRevealChime();
        renderer.triggerBurst();
        els.revealCurtain.classList.add('is-opening');
    });
    els.btnReceiverSound.addEventListener('click', () => {
        const muted = Share.toggleMute();
        els.btnReceiverSound.textContent = `Sound: ${muted ? 'OFF' : 'ON'}`;
    });
    els.btnReceiverDl.addEventListener('click', () => Share.downloadImage(els.canvas, 'png', getExportName()));
    els.btnReceiverBack.addEventListener('click', exitReceiverView);

    // Boot
    populateEffectOptions();
    renderEventBanner();
    const incoming = Share.decodeCard(window.location.hash);
    if (incoming) {
        openReceiverView(incoming);
    } else {
        renderEventGrid();
        syncFormFromState();
    }
    renderer.start();
})();