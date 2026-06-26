const folderInput = document.getElementById("folderInput");
const videoPlayer = document.getElementById("videoPlayer");
const playlistEl = document.getElementById("playlist");
const nowPlaying = document.getElementById("nowPlaying");

let files = [];
let currentIndex = 0;

// ------------------------
// Load folder
// ------------------------
folderInput.addEventListener("change", (event) => {
    files = Array.from(event.target.files)
        .filter(f => f.type.startsWith("video"))
        .sort((a, b) =>
            a.name.localeCompare(b.name, undefined, {
                numeric: true,
                sensitivity: "base"
            })
        );
});

// ------------------------
// Play video
// ------------------------
function playVideo(index) {
    if (!files[index]) return;

    currentIndex = index;

    const file = files[index];
    const url = URL.createObjectURL(file);

    videoPlayer.src = url;
    videoPlayer.play();

    nowPlaying.textContent = `Playing: ${file.name}`;

    highlightActive();
    saveSession();

    // resume time
    const savedTime = localStorage.getItem(file.name);
    if (savedTime) {
        videoPlayer.currentTime = parseFloat(savedTime);
    }
}

// ------------------------
// Auto-next
// ------------------------
videoPlayer.addEventListener("ended", () => {
    if (currentIndex + 1 < files.length) {
        playVideo(currentIndex + 1);
    }
});

// ------------------------
// Save progress every 5 sec
// ------------------------
setInterval(() => {
    if (!videoPlayer.src) return;

    const file = files[currentIndex];
    if (!file) return;

    localStorage.setItem(file.name, videoPlayer.currentTime);
    saveSession();
}, 5000);

// ------------------------
// Playlist UI
// ------------------------
function renderPlaylist() {
    playlistEl.innerHTML = "";

    files.forEach((file, index) => {
        const li = document.createElement("li");
        li.textContent = file.name;

        li.addEventListener("click", () => {
            playVideo(index);
        });

        playlistEl.appendChild(li);
    });

    highlightActive();
}

function highlightActive() {
    document.querySelectorAll("li").forEach((li, i) => {
        li.classList.toggle("active", i === currentIndex);
    });
}

// ------------------------
// Save / restore session
// ------------------------
function saveSession() {
    if (!files[currentIndex]) return;

    localStorage.setItem("lastIndex", currentIndex);
    localStorage.setItem("hasSession", "true");
}

function restoreLastSession() {
    const hasSession = localStorage.getItem("hasSession");
    const lastIndex = localStorage.getItem("lastIndex");

    if (hasSession && lastIndex !== null) {
        currentIndex = parseInt(lastIndex);
    }
}