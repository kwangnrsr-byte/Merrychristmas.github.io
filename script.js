
(() => {
    const $ = s => document.querySelector(s);
    const $$ = s => [...document.querySelectorAll(s)];

    const wishes = [
        'ขอให้บี๋มีความสุขในทุก ๆ วัน พบเจอแต่เรื่องราวดี ๆ มีรอยยิ้มเยอะ ๆ และไม่ว่าจะเจอเรื่องอะไร ขอให้ผ่านมันไปได้อย่างราบรื่นนะ ✨',
        'ขอให้บี๋สมหวังในทุก ๆ เรื่องที่ตั้งใจไว้ ไม่ว่าจะเป็นความฝันหรือเป้าหมายอะไร ขอให้ทุกอย่างค่อย ๆ สำเร็จอย่างที่หวัง 🤍',
        'ขอให้บี๋มีสุขภาพร่างกายแข็งแรง ทั้งกายและใจ ขอให้มีแต่คนรักและเอ็นดู และขอให้คริสต์มาสปีนี้เป็นอีกหนึ่งปีที่แสนพิเศษของบี๋นะ 🎄'
    ];

    let wishCount = 0;
    let audioCtx = null;
    let master = null;
    let musicTimer = null;
    let musicOn = false;

    // ==========================================
    // SNOWFALL EFFECT
    // ==========================================

    const snow = $('#snow');

    for (let i = 0; i < 58; i++) {
        const f = document.createElement('i');

        f.className = 'flake';
        f.textContent = i % 7 === 0 ? '✧' : '•';
        f.style.left = Math.random() * 100 + '%';
        f.style.fontSize = (5 + Math.random() * 9) + 'px';
        f.style.animationDuration = (9 + Math.random() * 17) + 's';
        f.style.animationDelay = (-Math.random() * 24) + 's';
        f.style.opacity = 0.2 + Math.random() * 0.65;

        snow.appendChild(f);
    }

    // ==========================================
    // SCENE NAVIGATION
    // ==========================================

    function go(from, to) {
        $(from).classList.remove('active');
        $(to).classList.add('active');

        if (to === '#santaScene') {
            const sleigh = $('#sleighFlight');

            sleigh.style.animation = 'none';
            void sleigh.offsetWidth;
            sleigh.style.animation = '';
        }

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    // ==========================================
    // CHRISTMAS BACKGROUND MUSIC
    // ==========================================

    function startAudio() {
        if (!audioCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;

            if (!AC) return;

            audioCtx = new AC();

            master = audioCtx.createGain();
            master.gain.value = 0.12;
            master.connect(audioCtx.destination);
        }

        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        if (musicOn) return;

        master.gain.setTargetAtTime(
            0.12,
            audioCtx.currentTime,
            0.08
        );

        musicOn = true;

        $('#soundToggle span').textContent = 'ปิดเสียง';
        $('#soundToggle').firstChild.textContent = '♫ ';

        const notes = [
            523.25, 659.25, 783.99, 659.25,
            587.33, 698.46, 880, 698.46,
            523.25, 659.25, 783.99, 1046.5
        ];

        let step = 0;

        const play = () => {
            if (!musicOn || !audioCtx) return;

            const t = audioCtx.currentTime;
            const n = notes[step % notes.length];

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'sine';
            osc.frequency.value = n;

            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.exponentialRampToValueAtTime(0.12, t + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);

            osc.connect(gain);
            gain.connect(master);

            osc.start(t);
            osc.stop(t + 1.15);

            // Soft background pad
            if (step % 4 === 0) {
                const pad = audioCtx.createOscillator();
                const pg = audioCtx.createGain();

                pad.type = 'triangle';
                pad.frequency.value = n / 2;

                pg.gain.setValueAtTime(0.0001, t);
                pg.gain.linearRampToValueAtTime(0.025, t + 0.3);
                pg.gain.linearRampToValueAtTime(0.0001, t + 1.7);

                pad.connect(pg);
                pg.connect(master);

                pad.start(t);
                pad.stop(t + 1.8);
            }

            step++;
        };

        play();

        musicTimer = setInterval(play, 720);
    }

    function stopAudio() {
        musicOn = false;

        if (musicTimer) {
            clearInterval(musicTimer);
        }

        if (master) {
            master.gain.setTargetAtTime(
                0.0001,
                audioCtx.currentTime,
                0.08
            );
        }

        $('#soundToggle span').textContent = 'เปิดเสียง';
        $('#soundToggle').firstChild.textContent = '♫ ';
    }

    // Sound toggle
    $('#soundToggle').addEventListener('click', () => {
        if (musicOn && audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
            return;
        }

        musicOn ? stopAudio() : startAudio();
    });

    // Attempt autoplay
    window.addEventListener('load', () => {
        startAudio();

        setTimeout(() => {
            if (!musicOn) {
                $('#soundToggle span').textContent = 'แตะเพื่อฟังเพลง';
            }
        }, 500);
    });

    // ==========================================
    // SANTA CHAT INTERACTION
    // ==========================================

    $$('.reply-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            startAudio();

            $('#chatReplies').innerHTML = '';

            const mine = document.createElement('div');

            mine.className = 'user-bubble';
            mine.textContent = btn.dataset.reply;

            $('#chatBody').appendChild(mine);

            const typing = document.createElement('div');

            typing.className = 'typing';
            typing.innerHTML = `
                <span></span>
                <span></span>
                <span></span>
                ซานต้ากำลังพิมพ์
            `;

            $('#chatBody').appendChild(typing);

            setTimeout(() => {
                typing.remove();

                const row = document.createElement('div');

                row.className = 'bubble-row left';

                row.innerHTML = `
                    <div class="mini-avatar">🎅🏻</div>
                    <div class="bubble-wrap">
                        <div class="bubble">
                            ไปกั๊นนนนนนนนนนนนนนน! ❄️
                        </div>
                        <small>ซานต้าส่งข้อความมา</small>
                    </div>
                `;

                $('#chatBody').appendChild(row);

                const next = document.createElement('button');

                next.className = 'reply-btn';
                next.textContent = 'ไปกันเลย! ✨';

                next.addEventListener('click', () => {
                    startAudio();
                    go('#chatScene', '#globeScene');
                });

                $('#chatReplies').append('');
                $('#chatReplies').appendChild(next);

            }, 1100);
        });
    });

    // ==========================================
    // WISH POPUP
    // ==========================================

    function closeWishPopup() {
        $('#wishPopup').classList.add('hidden');
    }

    $('#closeWishPopup').addEventListener('click', closeWishPopup);

    $('#wishPopup').addEventListener('click', e => {
        if (e.target.id === 'wishPopup') {
            closeWishPopup();
        }
    });

    // ==========================================
    // SHAKE SNOW GLOBE
    // ==========================================

    function shake() {
        if (
            wishCount >= 3 ||
            !$('#wishPopup').classList.contains('hidden')
        ) {
            return;
        }

        startAudio();

        const globe = $('#globe');

        globe.classList.remove('shaking');

        void globe.offsetWidth;

        globe.classList.add('shaking');

        setTimeout(() => {
            globe.classList.remove('shaking');
        }, 700);

        // Snow effect
        const snowFx = $('#globeSnow');

        snowFx.style.opacity = '.9';

        setTimeout(() => {
            snowFx.style.opacity = '.25';
        }, 800);

        // Display wish
        const wish = wishes[wishCount];

        $('#wishPopupText').textContent = wish;

        wishCount++;

        // Update progress
        $$('.wish-dot').forEach((dot, i) => {
            dot.classList.toggle('done', i < wishCount);
        });

        $('#wishProgress small').textContent = wishCount + ' / 3 คำอวยพร';

        $('#wishInside').style.opacity = '0';

        $('#shakeHint').textContent =
            wishCount < 3
                ? 'ยังมีคำอวยพรอีกนะ… ปิดข้อความแล้วเขย่าอีกครั้งสิ ✨'
                : 'ครบทั้ง 3 คำอวยพรแล้ว 🤍';

        setTimeout(() => {
            $('#wishPopup').classList.remove('hidden');
        }, 260);

        // All wishes completed
        if (wishCount === 3) {
            $('#shakeBtn').classList.add('hidden');
            $('#toSanta').classList.remove('hidden');
        }
    }

    $('#shakeBtn').addEventListener('click', shake);
    $('#globe').addEventListener('click', shake);

    $('#globe').addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            shake();
        }
    });

    // ==========================================
    // DEVICE MOTION INTERACTION
    // ==========================================

    let lastMotion = 0;

    window.addEventListener('devicemotion', e => {
        const a = e.accelerationIncludingGravity;

        if (!a || wishCount >= 3) return;

        const power =
            Math.abs(a.x || 0) +
            Math.abs(a.y || 0) +
            Math.abs(a.z || 0);

        if (power > 34 && Date.now() - lastMotion > 1800) {
            lastMotion = Date.now();
            shake();
        }
    });

    // ==========================================
    // SANTA SCENE
    // ==========================================

    $('#toSanta').addEventListener('click', () => {
        startAudio();
        go('#globeScene', '#santaScene');
    });

    // ==========================================
    // CHRISTMAS LETTER
    // ==========================================

    $('#openCard').addEventListener('click', () => {
        startAudio();
        $('#letterOverlay').classList.remove('hidden');
    });

    $('#closeLetter').addEventListener('click', () => {
        $('#letterOverlay').classList.add('hidden');
    });

    $('#letterOverlay').addEventListener('click', e => {
        if (e.target.id === 'letterOverlay') {
            e.currentTarget.classList.add('hidden');
        }
    });

    // Close popups with Escape
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            $('#letterOverlay').classList.add('hidden');
            closeWishPopup();
        }
    });

    // ==========================================
    // SANTA ARRIVAL SNOWFALL
    // ==========================================

    const arrival = $('#arrivalSnow');

    for (let i = 0; i < 24; i++) {
        const f = document.createElement('i');

        f.className = 'flake';
        f.textContent = '•';
        f.style.left = Math.random() * 100 + '%';
        f.style.fontSize = (4 + Math.random() * 6) + 'px';
        f.style.animationDuration = (5 + Math.random() * 8) + 's';
        f.style.animationDelay = (-Math.random() * 10) + 's';

        arrival.appendChild(f);
    }

})();
