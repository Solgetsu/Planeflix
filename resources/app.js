const folderInput = document.getElementById("folderInput");
const videoPlayer = document.getElementById("videoPlayer");
const playlistEl = document.getElementById("playlist");
const nowPlaying = document.getElementById("nowPlaying");

let files = [];
let currentIndex = 0;

// -------------------------
// Load folder
// -------------------------
folderInput.addEventListener("change", (event) => {
    const selectedFiles = Array.from(event.target.files);

    files = selectedFiles
        .filter(file => file.name.toLowerCase().endsWith(".mp4"))
        .sort((a, b) =>
            a.name.localeCompare(b.name, undefined, {
                numeric: true,
                sensitivity: "base"
            })
        );

    if (files.length === 0) {
        alert("No MP4 files found.");
        return;
    }

    renderPlaylist();

    const lastIndex = parseInt(localStorage.getItem("lastIndex") || "0");
    currentIndex = Math.min(lastIndex, files.length - 1);

    playVideo(currentIndex);
});

// -------------------------
// Play video
// -------------------------
function playVideo(index) {
    if (!files[index]) return;

    currentIndex = index;

    const file = files[index];
    const url = URL.createObjectURL(file);

    videoPlayer.src = url;

    nowPlaying.textContent = `Playing: ${file.name}`;

    highlightActive();
    saveSession();

    videoPlayer.play().catch(() => {});

    // resume position
    const savedTime = localStorage.getItem(file.name);
    if (savedTime) {
        videoPlayer.currentTime = parseFloat(savedTime);
    }
}

// -------------------------
// Auto-next
// -------------------------
videoPlayer.addEventListener("ended", () => {
    nextEpisode();
});

// -------------------------
// Save progress
// -------------------------
setInterval(() => {
    if (!videoPlayer.src || !files[currentIndex]) return;

    const file = files[currentIndex];

    localStorage.setItem(file.name, videoPlayer.currentTime);
    localStorage.setItem("lastIndex", currentIndex);
}, 5000);

// -------------------------
// Playlist UI
// -------------------------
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
    document.querySelectorAll("#playlist li").forEach((li, i) => {
        li.classList.toggle("active", i === currentIndex);
    });
}

// -------------------------
// Session
// -------------------------
function saveSession() {
    localStorage.setItem("lastIndex", currentIndex);
}

// -------------------------
// Controls
// -------------------------
document.addEventListener("keydown", (event) => {
    if (event.target.tagName === "INPUT") return;

    switch (event.key.toLowerCase()) {
        case "u":
            skipToEnd();
            break;

        case "n":
            nextEpisode();
            break;

        case "i":
            previousEpisode();
            break;

        case "arrowright":
            skipForward(10);
            break;
    }
});

// -------------------------
// Control functions
// -------------------------
function skipToEnd() {
    if (!videoPlayer.src) return;
    videoPlayer.currentTime = Math.max(videoPlayer.duration - 0.5, 0);
}

function nextEpisode() {
    if (currentIndex + 1 < files.length) {
        playVideo(currentIndex + 1);
    }
}

function previousEpisode() {
    if (currentIndex - 1 >= 0) {
        playVideo(currentIndex - 1);
    }
}

function skipForward(seconds) {
    if (!videoPlayer.src) return;

    videoPlayer.currentTime = Math.min(
        videoPlayer.currentTime + seconds,
        videoPlayer.duration || Infinity
    );
}