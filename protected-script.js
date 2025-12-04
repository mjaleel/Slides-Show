// --- نسخة نظيفة للتجربة (بدون حماية) ---

const defaultSlides = [
    {
        title: "تجربة العرض",
        text: "إذا كنت ترى هذا النص، فالكود يعمل بنجاح!\n\n(اضغط السهم للتالي)",
        image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
        youtube: ""
    },
    {
        title: "الشريحة الثانية",
        text: "كل الأنظمة تعمل: الماوس، الكيبورد، والكاميرا.",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
        youtube: ""
    }
];

let slidesData = [];
let currentSlideIndex = 0;
let cooldownTime = 1500;
let isCooldown = false;
let selectedEditIndex = -1;
let audioCtx;

function init() {
    loadData();
    setupInputs();
    initAudio();
}

function setupInputs() {
    document.addEventListener('keydown', (e) => {
        if (document.getElementById('editor-panel').classList.contains('open')) return;
        if (e.key === 'ArrowRight' || e.key === ' ') changeSlide('next');
        if (e.key === 'ArrowLeft' || e.key === 'Backspace') changeSlide('prev');
    });
}

function renderSlides() {
    const container = document.getElementById('slides-container');
    container.innerHTML = '';
    
    slidesData.forEach((slide, index) => {
        const slideDiv = document.createElement('div');
        slideDiv.className = `slide ${index === currentSlideIndex ? 'active' : ''}`;
        slideDiv.style.backgroundImage = `url('${slide.image}')`;
        
        const formattedText = slide.text.replace(/\n/g, '<br>');
        
        let videoHTML = '';
        if (slide.youtube && slide.youtube.trim() !== '') {
            videoHTML = `
                <div class="video-wrapper">
                    <iframe src="https://www.youtube.com/embed/${slide.youtube}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>
            `;
        }

        slideDiv.innerHTML = `
            <div class="content">
                <h1>${slide.title}</h1>
                <p>${formattedText}</p>
                ${videoHTML}
            </div>
        `;
        container.appendChild(slideDiv);
    });
    updateProgressBar();
}

function updateProgressBar() {
    const max = Math.max(slidesData.length - 1, 1);
    const progress = (currentSlideIndex / max) * 100;
    document.getElementById('progress-bar').style.width = progress + '%';
}

function loadData() {
    const saved = localStorage.getItem('aiPresenterV4');
    slidesData = saved ? JSON.parse(saved) : [...defaultSlides];
    renderSlides();
}
function saveData() {
    localStorage.setItem('aiPresenterV4', JSON.stringify(slidesData));
}
function downloadConfig() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(slidesData));
    const a = document.createElement('a');
    a.href = dataStr; a.download = "presentation.json"; a.click();
}
function importConfig(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            slidesData = JSON.parse(e.target.result);
            saveData(); renderSlides(); renderSlidesList();
            alert("تم الاستيراد!");
        } catch (err) { alert("ملف غير صالح"); }
    };
    reader.readAsText(file);
}
function resetToDefaults() {
    if(confirm("استعادة الافتراضي؟")) {
        slidesData = [...defaultSlides]; saveData(); renderSlides(); renderSlidesList();
    }
}

function toggleEditor() {
    const panel = document.getElementById('editor-panel');
    panel.classList.toggle('open');
    if(panel.classList.contains('open')) renderSlidesList();
}
document.getElementById('settings-btn').addEventListener('click', toggleEditor);

function renderSlidesList() {
    const list = document.getElementById('slides-list-container');
    list.innerHTML = '';
    slidesData.forEach((slide, index) => {
        const div = document.createElement('div');
        div.className = `slide-list-item ${index === selectedEditIndex ? 'selected' : ''}`;
        div.innerHTML = `<span>${index + 1}. ${slide.title}</span>`;
        div.onclick = () => selectSlideForEdit(index);
        list.appendChild(div);
    });
}

function selectSlideForEdit(index) {
    selectedEditIndex = index;
    renderSlidesList();
    const s = slidesData[index];
    document.getElementById('edit-form').style.display = 'block';
    document.getElementById('edit-title').value = s.title;
    document.getElementById('edit-text').value = s.text;
    document.getElementById('edit-yt').value = s.youtube || "";
    document.getElementById('edit-img-url').value = s.image.startsWith('data:') ? '' : s.image;
    document.getElementById('edit-file-upload').value = '';
}

function addNewSlide() {
    slidesData.push({ title: "جديد", text: "...", image: defaultSlides[0].image, youtube: "" });
    saveData(); renderSlides(); renderSlidesList(); selectSlideForEdit(slidesData.length - 1);
}

function saveCurrentSlide() {
    if (selectedEditIndex === -1) return;
    const title = document.getElementById('edit-title').value;
    const text = document.getElementById('edit-text').value;
    const yt = document.getElementById('edit-yt').value;
    const url = document.getElementById('edit-img-url').value;
    const file = document.getElementById('edit-file-upload').files[0];

    const finish = (img) => {
        slidesData[selectedEditIndex] = { title, text, image: img, youtube: yt };
        saveData(); renderSlides(); renderSlidesList(); alert("تم الحفظ!");
    };

    if (file) {
        const r = new FileReader();
        r.onload = (e) => finish(e.target.result);
        r.readAsDataURL(file);
    } else {
        finish(url || slidesData[selectedEditIndex].image);
    }
}

function deleteCurrentSlide() {
    if (selectedEditIndex === -1 || slidesData.length <= 1) return;
    if (confirm("حذف؟")) {
        slidesData.splice(selectedEditIndex, 1);
        saveData(); selectedEditIndex = -1; document.getElementById('edit-form').style.display = 'none';
        if(currentSlideIndex >= slidesData.length) currentSlideIndex--;
        renderSlides(); renderSlidesList();
    }
}

function initAudio() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
}
function playSound(type) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    osc.frequency.setValueAtTime(type === 'next' ? 400 : 600, now);
    osc.frequency.exponentialRampToValueAtTime(type === 'next' ? 1000 : 200, now + 0.2);
    gain.gain.setValueAtTime(0.1, now); gain.gain.linearRampToValueAtTime(0, now + 0.2);
    osc.start(now); osc.stop(now + 0.2);
}

function changeSlide(dir) {
    if (isCooldown) return;
    if (dir === 'next' && currentSlideIndex < slidesData.length - 1) {
        currentSlideIndex++; playSound('next');
    } else if (dir === 'prev' && currentSlideIndex > 0) {
        currentSlideIndex--; playSound('prev');
    } else { return; }
    
    document.querySelectorAll('.slide').forEach((s, i) => {
        s.classList.toggle('active', i === currentSlideIndex);
    });
    updateProgressBar();
    
    isCooldown = true;
    setTimeout(() => isCooldown = false, cooldownTime);
}

// تعريف MediaPipe
const videoElement = document.getElementById('input-video');
const hands = new Hands({locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`});
hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });

hands.onResults((results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const lm = results.multiHandLandmarks[0];
        const tip = lm[8];
        const x = 1 - tip.x; const y = tip.y;
        
        const cursor = document.getElementById('cursor');
        cursor.style.display = 'block';
        cursor.style.left = (x * 100) + '%'; cursor.style.top = (y * 100) + '%';

        const zR = document.getElementById('zone-right');
        const zL = document.getElementById('zone-left');

        if (x > 0.85) { zR.classList.add('hovered'); if (!isCooldown) changeSlide('next'); }
        else { zR.classList.remove('hovered'); }
        
        if (x < 0.15) { zL.classList.add('hovered'); if (!isCooldown) changeSlide('prev'); }
        else { zL.classList.remove('hovered'); }
    } else {
        document.getElementById('cursor').style.display = 'none';
    }
});

const camera = new Camera(videoElement, {
    onFrame: async () => { await hands.send({image: videoElement}); },
    width: 640, height: 360
});

// بدء التطبيق
document.getElementById('start-btn').addEventListener('click', () => {
    init();
    document.getElementById('start-screen').style.opacity = 0;
    setTimeout(() => document.getElementById('start-screen').style.display = 'none', 500);
    camera.start();
});
