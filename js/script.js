document.addEventListener("DOMContentLoaded", () => {

// Màn chào: sau khi người dùng nhấn nút, chuyển vào trang chủ.
  document.body.classList.add("intro-open");
  const introScreen = document.getElementById("introScreen");
  const enterSite = document.getElementById("enterSite");
  if (introScreen && enterSite) {
    enterSite.addEventListener("click", () => {
      introScreen.classList.add("is-dismissed");
      document.body.classList.remove("intro-open");
      window.setTimeout(() => introScreen.remove(), 1100);
      document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
    });
  } else {
    document.body.classList.remove("intro-open");
  }

  // 1. Tạo hiệu ứng bong bóng tự nhiên như dòng khí thật dưới đáy biển:
  // Kết hợp hạt li ti tầng sâu, bong bóng đơn lẻ và các cụm bọt nhỏ nổi theo lực đẩy Ác-si-mét
  const bubblesContainer = document.querySelector(".bubbles-container");
  if (bubblesContainer) {
    bubblesContainer.innerHTML = "";

    function spawnNaturalBubble(leftPercent, size, customDelay = null) {
      const bubble = document.createElement("span");
      bubble.className = "bubble";

      // Bọt lớn nổi nhanh hơn bọt li ti; bọt nhỏ ở xa mờ dịu hơn tạo chiều sâu không gian
      const sizeRatio = Math.min(1, Math.max(0, (size - 4) / 26));
      const duration = 18 - sizeRatio * 8.5 + (Math.random() - 0.5) * 3.5; // 8s -> 20s
      const delay = customDelay !== null ? customDelay : -(Math.random() * duration);

      // Biên độ uốn lượn zig-zag mềm mại theo kích thước bọt
      const amp = 10 + sizeRatio * 24;
      const dir = Math.random() > 0.5 ? 1 : -1;
      const sway1 = dir * (amp * (0.6 + Math.random() * 0.6));
      const sway2 = -dir * (amp * (0.5 + Math.random() * 0.7));
      const sway3 = dir * (amp * (0.4 + Math.random() * 0.5));

      const maxOpacity = 0.42 + sizeRatio * 0.48 + (Math.random() * 0.08);
      const blurPx = size < 7 ? (Math.random() * 0.9).toFixed(2) : "0";

      bubble.style.width = `${size.toFixed(1)}px`;
      bubble.style.height = `${size.toFixed(1)}px`;
      bubble.style.left = `${Math.min(98.8, Math.max(1.2, leftPercent)).toFixed(2)}%`;
      bubble.style.setProperty("--sway1", `${sway1.toFixed(1)}px`);
      bubble.style.setProperty("--sway2", `${sway2.toFixed(1)}px`);
      bubble.style.setProperty("--sway3", `${sway3.toFixed(1)}px`);
      bubble.style.setProperty("--max-opacity", `${Math.min(0.94, maxOpacity).toFixed(2)}`);
      if (blurPx !== "0") {
        bubble.style.filter = `blur(${blurPx}px)`;
      }
      bubble.style.animationDuration = `${duration.toFixed(2)}s`;
      bubble.style.animationDelay = `${delay.toFixed(2)}s`;

      bubblesContainer.appendChild(bubble);
      return { duration, delay };
    }

    // A. Lớp bọt li ti & bọt vừa phân tán tự nhiên khắp lòng biển (42 hạt)
    for (let i = 0; i < 42; i++) {
      const left = 1.5 + Math.random() * 97;
      const size = Math.random() > 0.35 ? (4 + Math.random() * 5.5) : (10 + Math.random() * 6);
      spawnNaturalBubble(left, size);
    }

    // B. 12 cụm bọt khí tự nhiên (mỗi cụm gồm 1 bọt chính 18-28px kèm 2-3 bọt vệ tinh nhỏ trôi nối tiếp)
    for (let c = 0; c < 12; c++) {
      const clusterLeft = ((c + 0.5) * (100 / 12)) + (Math.random() - 0.5) * 6.5;
      const mainSize = 18 + Math.random() * 11;
      const mainInfo = spawnNaturalBubble(clusterLeft, mainSize);

      const satellites = 2 + Math.floor(Math.random() * 2);
      for (let s = 0; s < satellites; s++) {
        const satOffset = (Math.random() - 0.5) * 2.8;
        const satSize = 5.5 + Math.random() * 7.5;
        const satDelay = mainInfo.delay + (0.25 + s * 0.35 + Math.random() * 0.3);
        spawnNaturalBubble(clusterLeft + satOffset, satSize, satDelay);
      }
    }
  }

  // 2. Menu trên điện thoại
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 3. Hệ thống âm thanh đại dương (ưu tiên file assets/audio/am-thanh-bien.mp3, tự động tạo tiếng sóng biển êm nếu chưa có file mp3)
  const bgAudio = document.getElementById("bgAudio");
  const audioToggleBtn = document.getElementById("audioToggleBtn");
  const audioStatusText = document.getElementById("audioStatusText");

  let audioCtx = null;
  let synthPlaying = false;
  let masterGain = null;

  function startOceanSynth() {
    if (synthPlaying) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    audioCtx = new AudioContext();
    const bufferSize = audioCtx.sampleRate * 4;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);

    // Tạo nhiễu hồng (pink noise) mô phỏng tiếng nước sâu & sóng biển
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;

    // LFO tạo nhịp sóng vỗ dập dìu mỗi ~7 giây
    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.55;

    noise.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    noise.start();
    lfo.start();
    synthPlaying = true;
  }

  function stopOceanSynth() {
    if (audioCtx && synthPlaying) {
      audioCtx.close();
      audioCtx = null;
      synthPlaying = false;
    }
  }

  function setAudioUI(isPlaying) {
    if (!audioStatusText || !audioToggleBtn) return;
    if (isPlaying) {
      audioStatusText.textContent = "Âm thanh biển: Đang phát";
      audioToggleBtn.textContent = "Tắt âm";
    } else {
      audioStatusText.textContent = "Âm thanh biển: Đang tắt";
      audioToggleBtn.textContent = "Bật âm";
    }
  }

  function playOceanAudio() {
    if (!bgAudio) return;
    bgAudio.volume = 0.65;
    bgAudio.play().then(() => {
      setAudioUI(true);
      localStorage.setItem("oceanAudioOn", "1");
    }).catch(() => {
      // Nếu file am-thanh-bien.mp3 chưa có hoặc bị lỗi đường dẫn, dùng âm thanh sóng biển tổng hợp
      startOceanSynth();
      if (synthPlaying) {
        setAudioUI(true);
        localStorage.setItem("oceanAudioOn", "1");
      }
    });
  }

  function pauseOceanAudio() {
    if (bgAudio && !bgAudio.paused) {
      bgAudio.pause();
    }
    stopOceanSynth();
    setAudioUI(false);
    localStorage.setItem("oceanAudioOn", "0");
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener("click", () => {
      const isCurrentlyPlaying = (bgAudio && !bgAudio.paused) || synthPlaying;
      if (isCurrentlyPlaying) {
        pauseOceanAudio();
      } else {
        playOceanAudio();
      }
    });
  }


const images = document.querySelectorAll(".gallery img");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");

const closeBtn = document.querySelector(".close");
const prevBtn = document.querySelector(".prev");
const nextBtn = document.querySelector(".next");

let currentIndex = 0;

// Mở ảnh
images.forEach((img, index) => {
    img.addEventListener("click", () => {
        currentIndex = index;
        showImage();
        lightbox.style.display = "flex";
    });
});

// Hiển thị ảnh hiện tại
function showImage() {
    lightboxImg.src = images[currentIndex].src;
}

// Đóng ảnh
closeBtn.addEventListener("click", () => {
    lightbox.style.display = "none";
});

// Ảnh tiếp theo
nextBtn.addEventListener("click", () => {
    currentIndex++;

    if (currentIndex >= images.length) {
        currentIndex = 0;
    }

    showImage();
});

// Ảnh trước đó
prevBtn.addEventListener("click", () => {
    currentIndex--;

    if (currentIndex < 0) {
        currentIndex = images.length - 1;
    }

    showImage();
});

// Đóng khi nhấn ra ngoài ảnh
lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
        lightbox.style.display = "none";
    }
});

// Điều khiển bằng bàn phím
document.addEventListener("keydown", (e) => {
    if (lightbox.style.display === "flex") {
        if (e.key === "Escape") {
            lightbox.style.display = "none";
        }

        if (e.key === "ArrowRight") {
            nextBtn.click();
        }

        if (e.key === "ArrowLeft") {
            prevBtn.click();
        }
    }
});


  // Tự động phát nhạc ngay khi người dùng chạm/click lần đầu vào trang (hoặc giữ trạng thái khi chuyển trang)
  const unlockAutoPlay = () => {
    if (localStorage.getItem("oceanAudioOn") !== "0") {
      const isCurrentlyPlaying = (bgAudio && !bgAudio.paused) || synthPlaying;
      if (!isCurrentlyPlaying) {
        playOceanAudio();
      }
    }
    document.removeEventListener("click", unlockAutoPlay);
    document.removeEventListener("touchstart", unlockAutoPlay);
  };

  if (localStorage.getItem("oceanAudioOn") === "1") {
    playOceanAudio();
  }
  document.addEventListener("click", unlockAutoPlay, { once: true });
  document.addEventListener("touchstart", unlockAutoPlay, { once: true });
});
