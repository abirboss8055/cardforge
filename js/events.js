window.CardForge = window.CardForge || {};

(() => {
    const RATIOS = {
        '1:1':  { width: 1080, height: 1080, label: '1080x1080' },
        '9:16': { width: 1080, height: 1920, label: '1080x1920' },
        '16:9': { width: 1280, height: 720,  label: '1280x720' }
    };

    const EFFECT_OPTIONS = [
        { id: 'fireworks', label: 'Fireworks & Bokeh' },
        { id: 'lanterns',  label: 'Glowing Lanterns' },
        { id: 'hearts',    label: 'Floating Hearts' },
        { id: 'petals',    label: 'Drifting Petals' },
        { id: 'confetti',  label: 'Celebration Confetti' },
        { id: 'rays',      label: 'Light Rays & Sparks' },
        { id: 'diya',      label: 'Warm Embers & Orbs' },
        { id: 'snow',      label: 'Falling Snow' }
    ];

    const EVENTS = [
        {
            id: 'new-year',
            group: 'upcoming',
            name: 'New Year 2027',
            eyebrow: 'NEW YEAR CELEBRATION',
            dateLabel: 'Jan 1, 2027',
            month: 1,
            day: 1,
            recurring: true,
            title: 'Happy New Year 2027',
            message: 'Wishing you bold wins, good health, and bright days throughout the year ahead.',
            promoTitle: 'New Year Sale 2027',
            promoMessage: 'Ring in 2027 with special savings across the collection while stock lasts.',
            coupon: 'NEWYEAR27',
            cta: 'SHOP NOW',
            bg1: '#111520',
            bg2: '#2B2D31',
            accent: '#FFC93C',
            effect: 'fireworks',
            motif: 'stars'
        },
        {
            id: 'shab-e-barat',
            group: 'upcoming',
            name: 'Shab-e-Barat',
            eyebrow: 'NIGHT OF FORGIVENESS',
            dateLabel: 'Jan 24, 2027 (Tentative)',
            fixedDate: '2027-01-24',
            recurring: false,
            title: 'Shab-e-Barat Mubarak',
            message: 'May this blessed night bring peace, mercy, and countless blessings to you and your family.',
            promoTitle: 'Special Collection',
            promoMessage: 'Explore timeless essentials prepared ahead of the upcoming festive season.',
            coupon: 'PEACE27',
            cta: 'EXPLORE',
            bg1: '#0E1C28',
            bg2: '#1C2E3D',
            accent: '#F5C451',
            effect: 'lanterns',
            motif: 'crescent'
        },
        {
            id: 'valentines',
            group: 'upcoming',
            name: "Valentine's Day",
            eyebrow: 'FEBRUARY 14',
            dateLabel: 'Feb 14, 2027',
            month: 2,
            day: 14,
            recurring: true,
            title: "Happy Valentine's Day",
            message: 'Celebrating love, laughter, and every moment worth remembering together.',
            promoTitle: 'Valentine Gift Edit',
            promoMessage: 'Thoughtful gifts ready to wrap. Enjoy an extra discount on orders placed today.',
            coupon: 'LOVE14',
            cta: 'VIEW GIFTS',
            bg1: '#2D1119',
            bg2: '#5A1B2E',
            accent: '#FF8FA3',
            effect: 'hearts',
            motif: 'stars'
        },
        {
            id: 'shaheed-day',
            group: 'upcoming',
            name: 'Shaheed Day',
            eyebrow: '21 FEBRUARY TRIBUTE',
            dateLabel: 'Feb 21, 2027',
            month: 2,
            day: 21,
            recurring: true,
            title: 'অমর একুশে',
            message: 'Honoring the courage and sacrifice of the Language Movement heroes.',
            promoTitle: 'Ekushey Heritage',
            promoMessage: 'Classic monochrome and traditional pieces crafted for 21 February.',
            coupon: 'EKUSHEY21',
            cta: 'LEARN MORE',
            bg1: '#111214',
            bg2: '#222428',
            accent: '#E63946',
            effect: 'petals',
            motif: 'minimal'
        },
        {
            id: 'eid-fitr',
            group: 'upcoming',
            name: 'Eid-ul-Fitr',
            eyebrow: 'EID MUBARAK',
            dateLabel: 'Mar 8-12, 2027 (Tentative)',
            fixedDate: '2027-03-08',
            recurring: false,
            title: 'Eid Mubarak',
            message: 'Wishing you and your loved ones joy, gratitude, and a prosperous Eid celebration.',
            promoTitle: 'Eid Collection Drop',
            promoMessage: 'Fresh festive arrivals are live. Order early for guaranteed pre-Eid dispatch.',
            coupon: 'EID2027',
            cta: 'ORDER NOW',
            bg1: '#0B241E',
            bg2: '#154236',
            accent: '#F4C44E',
            effect: 'lanterns',
            motif: 'crescent'
        },
        {
            id: 'independence-day',
            group: 'upcoming',
            name: 'Independence Day',
            eyebrow: '26 MARCH',
            dateLabel: 'Mar 26, 2027',
            month: 3,
            day: 26,
            recurring: true,
            title: 'Happy Independence Day',
            message: 'Remembering the spirit, resilience, and pride of 26 March.',
            promoTitle: '26 March Special',
            promoMessage: 'Limited-time Independence Day offers running all week.',
            coupon: 'MARCH26',
            cta: 'SHOP OFFER',
            bg1: '#0B2A1E',
            bg2: '#113F2C',
            accent: '#EF4444',
            effect: 'confetti',
            motif: 'minimal'
        },
        {
            id: 'boishakh',
            group: 'upcoming',
            name: 'Pohela Boishakh',
            eyebrow: 'BENGALI NEW YEAR 1434',
            dateLabel: 'Apr 14, 2027',
            month: 4,
            day: 14,
            recurring: true,
            title: 'শুভ নববর্ষ',
            message: 'May the new Bengali year bring fresh energy, prosperity, and joyful gatherings.',
            promoTitle: 'Boishakh Edit',
            promoMessage: 'Festive red and cream staples ready for Pohela Boishakh celebrations.',
            coupon: 'BOISHAKH',
            cta: 'SHOP NOW',
            bg1: '#4A0E12',
            bg2: '#7F1D1D',
            accent: '#FDE68A',
            effect: 'petals',
            motif: 'alpona'
        },
        {
            id: 'eid-adha',
            group: 'upcoming',
            name: 'Eid-ul-Adha',
            eyebrow: 'EID MUBARAK',
            dateLabel: 'May 15-20, 2027 (Tentative)',
            fixedDate: '2027-05-15',
            recurring: false,
            title: 'Eid-ul-Adha Mubarak',
            message: 'May your sacrifices be honored and your home filled with warmth and togetherness.',
            promoTitle: 'Festive Eid Offer',
            promoMessage: 'Seasonal savings on new arrivals leading into Eid-ul-Adha.',
            coupon: 'ADHA27',
            cta: 'EXPLORE',
            bg1: '#0D2621',
            bg2: '#1A3E36',
            accent: '#FFC93C',
            effect: 'lanterns',
            motif: 'crescent'
        },
        {
            id: 'durga-puja',
            group: 'upcoming',
            name: 'Durga Puja',
            eyebrow: 'SHAROD SHUBHECHHA',
            dateLabel: 'Oct 9-10, 2027',
            fixedDate: '2027-10-09',
            recurring: false,
            title: 'Shubho Bijoya',
            message: 'Wishing you warmth, festive light, and lasting happiness during Durga Puja.',
            promoTitle: 'Puja Festive Sale',
            promoMessage: 'Celebrate the season with curated styles and special Puja pricing.',
            coupon: 'PUJA27',
            cta: 'SHOP NOW',
            bg1: '#3B0D14',
            bg2: '#6B181E',
            accent: '#FFB703',
            effect: 'diya',
            motif: 'alpona'
        },
        {
            id: 'victory-day',
            group: 'upcoming',
            name: 'Victory Day',
            eyebrow: '16 DECEMBER',
            dateLabel: 'Dec 16, 2027',
            month: 12,
            day: 16,
            recurring: true,
            title: 'Happy Victory Day',
            message: 'Saluting the bravery, sacrifice, and triumph remembered every 16 December.',
            promoTitle: 'Victory Day Offer',
            promoMessage: 'Celebrate 16 December with exclusive storewide markdowns.',
            coupon: 'VICTORY16',
            cta: 'SHOP NOW',
            bg1: '#09271C',
            bg2: '#13402D',
            accent: '#E63946',
            effect: 'rays',
            motif: 'minimal'
        },
        {
            id: 'christmas',
            group: 'upcoming',
            name: 'Christmas',
            eyebrow: 'SEASON GREETINGS',
            dateLabel: 'Dec 25, 2027',
            month: 12,
            day: 25,
            recurring: true,
            title: 'Merry Christmas',
            message: 'Wishing you a calm winter season filled with good company and bright memories.',
            promoTitle: 'Winter Holiday Sale',
            promoMessage: 'Year-end gifts and seasonal savings available for a limited time.',
            coupon: 'WINTER25',
            cta: 'SHOP GIFTS',
            bg1: '#16232E',
            bg2: '#243B4A',
            accent: '#FDE68A',
            effect: 'snow',
            motif: 'stars'
        },
        {
            id: 'birthday',
            group: 'evergreen',
            name: 'Birthday',
            eyebrow: 'MAKE A WISH',
            dateLabel: 'Custom Date',
            recurring: false,
            title: 'Happy Birthday',
            message: 'Here is to another year of great health, big milestones, and good times.',
            promoTitle: 'Birthday Special',
            promoMessage: 'Enjoy a birthday treat on us during your celebration week.',
            coupon: 'BDAY20',
            cta: 'CLAIM OFFER',
            bg1: '#1F1B3A',
            bg2: '#3B2C5F',
            accent: '#FFC93C',
            effect: 'confetti',
            motif: 'stars'
        },
        {
            id: 'wedding',
            group: 'evergreen',
            name: 'Wedding / Anniversary',
            eyebrow: 'TOGETHER FOREVER',
            dateLabel: 'Custom Date',
            recurring: false,
            title: 'Congratulations',
            message: 'Wishing you a lifetime of patience, partnership, and shared joy.',
            promoTitle: 'Bridal & Couple Edit',
            promoMessage: 'Curated gifts and attire tailored for unforgettable celebrations.',
            coupon: 'FOREVER',
            cta: 'VIEW EDIT',
            bg1: '#232026',
            bg2: '#3C323B',
            accent: '#E8C48B',
            effect: 'hearts',
            motif: 'minimal'
        },
        {
            id: 'promo',
            group: 'evergreen',
            name: 'Flash Sale / Promo',
            eyebrow: 'LIMITED TIME OFFER',
            dateLabel: 'Custom Deadline',
            recurring: false,
            title: 'Weekend Flash Sale',
            message: 'Up to 30% off featured picks. Lock in your favorites before the timer runs out.',
            promoTitle: 'Weekend Flash Sale',
            promoMessage: 'Up to 30% off featured picks. Lock in your favorites before the timer runs out.',
            coupon: 'FLASH30',
            cta: 'SHOP NOW',
            bg1: '#1B1D21',
            bg2: '#2B2D31',
            accent: '#FFC93C',
            effect: 'rays',
            motif: 'minimal'
        },
        {
            id: 'custom',
            group: 'evergreen',
            name: 'Custom Event',
            eyebrow: 'SPECIAL OCCASION',
            dateLabel: 'Any Date',
            recurring: false,
            title: 'You Are Invited',
            message: 'Edit the headline, colors, countdown, and particle animation to fit any occasion.',
            promoTitle: 'Special Announcement',
            promoMessage: 'Share your launch, event, or store offer with a custom countdown.',
            coupon: 'SAVE15',
            cta: 'GET STARTED',
            bg1: '#1E2024',
            bg2: '#2B2D31',
            accent: '#FFC93C',
            effect: 'fireworks',
            motif: 'stars'
        }
    ];

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function toIsoDate(d) {
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }

    function getNextOccurrence(ev, now = new Date()) {
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        if (ev.recurring && ev.month && ev.day) {
            let candidate = new Date(now.getFullYear(), ev.month - 1, ev.day, 0, 0, 0);
            if (candidate < todayStart) {
                candidate = new Date(now.getFullYear() + 1, ev.month - 1, ev.day, 0, 0, 0);
            }
            return candidate;
        }
        if (ev.fixedDate) {
            const [y, m, d] = ev.fixedDate.split('-').map(Number);
            return new Date(y, m - 1, d, 0, 0, 0);
        }
        return null;
    }

    function getDaysUntil(targetDate, now = new Date()) {
        if (!targetDate) return null;
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        return Math.round((targetDate - todayStart) / 86400000);
    }

    function getSortedEvents(groupFilter = 'upcoming', now = new Date()) {
        if (groupFilter === 'evergreen') {
            return EVENTS.filter(e => e.group === 'evergreen').map(ev => ({
                ...ev,
                nextDate: null,
                daysLeft: null
            }));
        }
        return EVENTS
            .filter(e => e.group === 'upcoming')
            .map(ev => {
                const nextDate = getNextOccurrence(ev, now);
                const daysLeft = getDaysUntil(nextDate, now);
                return { ...ev, nextDate, daysLeft };
            })
            .filter(ev => ev.daysLeft === null || ev.daysLeft >= 0)
            .sort((a, b) => (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999));
    }

    function getEventById(id) {
        return EVENTS.find(e => e.id === id) || EVENTS[0];
    }

    function getDefaultUpcomingEvent(now = new Date()) {
        const list = getSortedEvents('upcoming', now);
        return list[0] || EVENTS[0];
    }

    window.CardForge.RATIOS = RATIOS;
    window.CardForge.EFFECT_OPTIONS = EFFECT_OPTIONS;
    window.CardForge.EVENTS = EVENTS;
    window.CardForge.getEventById = getEventById;
    window.CardForge.getNextOccurrence = getNextOccurrence;
    window.CardForge.getSortedEvents = getSortedEvents;
    window.CardForge.getDefaultUpcomingEvent = getDefaultUpcomingEvent;
    window.CardForge.toIsoDate = toIsoDate;
})();