const desktop = document.querySelector(".desktop");
const siteContent = document.getElementById("site-content");
const address = document.getElementById("address");
const taskbarApps = document.getElementById("taskbar-apps");
const startMenu = document.getElementById("start-menu");

const windows = {
    browser: document.getElementById("browser"),
    files: document.getElementById("files"),
    messages: document.getElementById("messages"),
    trash: document.getElementById("trash")
};

const windowNames = {
    browser: "Internet",
    files: "My Files",
    messages: "Messages",
    trash: "Recycle Bin"
};

let openWindows = new Set(["browser"]);
let windowOrder = 10;

let historyList = ["/home"];
let historyPosition = 0;

let currentPath = "/home";
let hintLevel = 0;
let isSolved = false;

try {
    isSolved = localStorage.getItem("lastTabSolved") === "yes";
} catch (error) {
    isSolved = false;
}

function updateClock() {

    const now = new Date();

    const time = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    document.getElementById("clock").textContent = time;

    document.getElementById("taskbar-clock").textContent = time;
}

updateClock();

setInterval(updateClock, 1000);

function updateConnection() {

    document.getElementById("connection").textContent =
        isSolved ? "Recovered" : "Offline";

}

updateConnection();

function setActiveWindow(id) {

    const win = windows[id];

    if (!win) return;

    windowOrder++;

    win.style.zIndex = windowOrder;

}

function openWindow(id) {

    const win = windows[id];

    if (!win) return;

    win.classList.remove("hidden");

    openWindows.add(id);

    setActiveWindow(id);

    updateTaskbar();

}

function minimizeWindow(id) {

    const win = windows[id];

    if (!win) return;

    win.classList.add("hidden");

    updateTaskbar();

}

function closeWindow(id) {

    const win = windows[id];

    if (!win) return;

    win.classList.add("hidden");

    openWindows.delete(id);

    updateTaskbar();

}

document.querySelectorAll(".desktop-icon").forEach(icon => {

    icon.addEventListener("click", () => {

        openWindow(icon.dataset.window);

    });

});

document.querySelectorAll(".window").forEach(win => {

    const id = win.id;

    const closeButton = win.querySelector(".close");
    const minimizeButton = win.querySelector(".minimize");

    if (closeButton) {

        closeButton.addEventListener("click", () => {

            closeWindow(id);

        });

    }

    if (minimizeButton) {

        minimizeButton.addEventListener("click", () => {

            minimizeWindow(id);

        });

    }

});

function updateTaskbar() {

    taskbarApps.innerHTML = "";

    openWindows.forEach(id => {

        const button = document.createElement("button");

        button.className = "taskbar-app";

        button.textContent = windowNames[id];

        if (!windows[id].classList.contains("hidden")) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {

            const win = windows[id];

            if (win.classList.contains("hidden")) {

                openWindow(id);

            } else {

                minimizeWindow(id);

            }

        });

        taskbarApps.appendChild(button);

    });

}

updateTaskbar();

document.querySelector(".start-button").addEventListener("click", () => {

    startMenu.classList.toggle("open");

});

startMenu.addEventListener("click", event => {

    const button = event.target.closest("[data-open]");

    if (!button) return;

    openWindow(button.dataset.open);

    startMenu.classList.remove("open");

});

function restartMystery() {

    const answer = confirm(
        "Are you sure you want to restart the mystery?"
    );

    if (!answer) return;

    isSolved = false;
    hintLevel = 0;

    try {
        localStorage.removeItem("lastTabSolved");
    } catch (error) {
        console.log("Could not clear saved progress.");
    }

    updateConnection();

    historyList = ["/home"];
    historyPosition = 0;

    openWindow("browser");

    navigate("/home", false);

}

document.getElementById("restart-game").addEventListener("click", () => {

    startMenu.classList.remove("open");

    restartMystery();

});

document.querySelectorAll(".window").forEach(win => {

    const header = win.querySelector(".window-header");

    if (!header) return;

    header.addEventListener("pointerdown", event => {

        if (event.target.closest("button")) return;
        if (event.button !== 0) return;

        const desktopRect = desktop.getBoundingClientRect();
        const winRect = win.getBoundingClientRect();

        const startX = event.clientX;
        const startY = event.clientY;

        const startLeft = winRect.left - desktopRect.left;
        const startTop = winRect.top - desktopRect.top;

        win.style.left = startLeft + "px";
        win.style.top = startTop + "px";
        win.style.transform = "none";

        setActiveWindow(win.id);

        function moveWindow(e) {

            const maxLeft = Math.max(
                0,
                desktop.clientWidth - win.offsetWidth
            );

            const maxTop = Math.max(
                0,
                desktop.clientHeight - win.offsetHeight
            );

            let left = startLeft + e.clientX - startX;
            let top = startTop + e.clientY - startY;

            left = Math.max(0, Math.min(maxLeft, left));
            top = Math.max(0, Math.min(maxTop, top));

            win.style.left = left + "px";
            win.style.top = top + "px";

        }

        function stopMoving() {

            document.removeEventListener("pointermove", moveWindow);
            document.removeEventListener("pointerup", stopMoving);

        }

        document.addEventListener("pointermove", moveWindow);
        document.addEventListener("pointerup", stopMoving);

    });

});

document.querySelectorAll(".window").forEach(win => {

    win.addEventListener("pointerdown", () => {

        setActiveWindow(win.id);

    });

});

const pages = {

    "/home": `
        <h2>Welcome back!</h2>

        <p>
            Welcome to the Northstar Community website.
            We are glad you stopped by.
        </p>

        <p>
            This website was last updated on
            <b>14 October 2005</b>.
        </p>

        <hr>

        <h3>Site News</h3>

        <p>
            The website has been archived.
            Some old information may still be available.
        </p>

        <p>
            Alex left some things behind on this computer.
            Maybe they are worth looking at.
        </p>

        <p class="small-text">
            Visitors: 001482
        </p>
    `,

    "/about": `
        <h2>About Northstar</h2>

        <p>
            Northstar Community started in 2001.
            It was a small website where people could
            share their interests and make friends.
        </p>

        <p>
            The website was managed by Alex and Maya.
        </p>

        <hr>

        <h3>Our Story</h3>

        <p>
            Over the years, many people became part
            of this little community.
        </p>

        <p>
            The website eventually became inactive,
            but its old pages were saved.
        </p>

        <p>
            Last recorded update: 14 October 2005.
        </p>
    `,

    "/guestbook": `
        <h2>Guestbook</h2>

        <p>Messages left by visitors of Northstar.</p>

        <hr>

        <h3>Alex</h3>

        <p>October 10, 2005</p>

        <p>
            I really hope this website stays online.
            There are so many good memories here.
        </p>

        <hr>

        <h3>Maya</h3>

        <p>October 12, 2005</p>

        <p>
            Thanks to everyone who visited.
            It was fun building this place.
        </p>

        <hr>

        <h3>Jamie</h3>

        <p>October 14, 2005</p>

        <p>
            I'll miss checking this site every day!
        </p>
    `,

    "/downloads": `
        <h2>Downloads</h2>

        <p>
            There used to be several downloads on this page.
        </p>

        <hr>

        <h3>Northstar Backup</h3>

        <p>
            The original backup is no longer available here.
        </p>

        <p>
            Alex moved the archive before the website went offline.
        </p>
    `,

    "/new-tab": `
        <h2>New Tab</h2>

        <p>
            This tab is currently empty.
        </p>

        <p>
            Type an address above to visit an archived page.
        </p>
    `

};

function normalisePath(value) {

    try {

        const url = new URL(value, "http://archive.local/");

        if (url.hostname !== "archive.local") {
            return "/not-found";
        }

        let path = url.pathname.toLowerCase();

        path = path.replace(/\/+$/, "");

        return path || "/home";

    } catch (error) {

        return "/not-found";

    }

}


function navigate(path, addToHistory = true) {

    const newPath = normalisePath(path);

    if (addToHistory) {

        historyList = historyList.slice(0, historyPosition + 1);

        historyList.push(newPath);

        historyPosition++;

    }

    renderPage(newPath);

}

function renderPage(path) {

    currentPath = path;

    address.value = "http://archive.local" + path;

    const tab = document.querySelector(".browser-tab");

    if (tab) {

        const pageName = path.replace("/", "");

        tab.textContent = pageName || "Home";

    }

    if (path === "/backup") {

        if (isSolved) {

            showFinalPage();

        } else {

            showBackupPuzzle();

        }

        return;

    }

    if (pages[path]) {

        siteContent.innerHTML = pages[path];

    } else {

        siteContent.innerHTML = `
            <h2>Page Not Found</h2>

            <p>
                Sorry, this page could not be found
                in the local archive.
            </p>

            <p>Check the address and try again.</p>

            <button type="button" data-route="/home">
                Return Home
            </button>
        `;

    }

}

document.getElementById("go").addEventListener("click", () => {

    navigate(address.value);

});

address.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        navigate(address.value);

    }

});


document.getElementById("back").addEventListener("click", () => {

    if (historyPosition > 0) {

        historyPosition--;

        renderPage(historyList[historyPosition]);

    }

});


document.getElementById("forward").addEventListener("click", () => {

    if (historyPosition < historyList.length - 1) {

        historyPosition++;

        renderPage(historyList[historyPosition]);

    }

});


document.getElementById("refresh").addEventListener("click", () => {

    renderPage(currentPath);

});


document.querySelector(".new-tab").addEventListener("click", () => {

    navigate("/new-tab");

});

document.querySelectorAll(".site-nav button").forEach(button => {

    button.addEventListener("click", () => {

        navigate("/" + button.dataset.page);

    });

});

siteContent.addEventListener("click", event => {

    const routeButton = event.target.closest("[data-route]");

    if (routeButton) {

        navigate(routeButton.dataset.route);

    }

});

const fileData = {

    "welcome.txt": `
        <h3>welcome.txt</h3>

        <p>Hello!</p>

        <p>
            This computer belongs to Alex.
            He helped manage the Northstar Community website.
        </p>

        <p>
            I hope someone finds these old files someday.
        </p>

        <p>- Alex</p>
    `,

    "readme.txt": `
        <h3>readme.txt</h3>

        <p><b>IMPORTANT:</b></p>

        <p>
            The old website backup was moved to
            <b>/backup</b>.
        </p>

        <p>
            It is protected with a password.
        </p>

        <p>
            Check the saved messages for more information.
        </p>

        <p>
            Open Internet and type /backup in the address bar.
        </p>
    `,

    "old_websites": `
        <h3>old_websites</h3>

        <p>Files from the original website:</p>

        <p>home.html</p>

        <p>about.html</p>

        <p>guestbook.html</p>

        <hr>

        <p>
            These pages are still available through
            the Internet application.
        </p>
    `

};


document.getElementById("file-list").addEventListener("click", event => {

    const fileButton = event.target.closest(".file-item");

    if (!fileButton) return;

    const fileName = fileButton.dataset.file;

    const viewer = document.getElementById("file-viewer");

    viewer.innerHTML = fileData[fileName] || "File not found.";

});

const messageData = {

    "alex": `
        <h3>Message from Alex</h3>

        <p>To Maya,</p>

        <p>
            I moved the backup page to /backup.
        </p>

        <p>
            The password is the date the website
            was last updated.
        </p>

        <p>
            Remember to write it in DDMMYYYY format.
        </p>

        <p>- Alex</p>
    `,

    "unknown": `
        <h3>Message from Unknown</h3>

        <p>
            Maya didn't delete Northstar.
        </p>

        <p>
            She wanted to keep the old posts and
            memories somewhere safe.
        </p>

        <p>
            I hope someone finds this archive.
        </p>

        <p>
            Maybe it isn't really the end.
        </p>
    `

};


document.getElementById("message-list").addEventListener("click", event => {

    const messageButton = event.target.closest(".message-item");

    if (!messageButton) return;

    const messageName = messageButton.dataset.message;

    const viewer = document.getElementById("message-viewer");

    viewer.innerHTML = messageData[messageName] || "Message not found.";

});

function showBackupPuzzle() {

    hintLevel = 0;

    siteContent.innerHTML = `
        <h2>Northstar Backup Archive</h2>

        <p>
            This archive is protected with a password.
        </p>

        <p>
            Alex left some information about it
            somewhere on this computer.
        </p>

        <hr>

        <h3>Enter Password</h3>

        <form id="backup-form">

            <label for="backup-password">
                Password:
            </label>

            <br><br>

            <input
                type="text"
                id="backup-password"
                placeholder="Enter password"
                maxlength="12"
                autocomplete="off"
            >

            <button type="submit">
                Unlock
            </button>

        </form>

        <br>

        <button id="hint-button" type="button">
            Need a hint?
        </button>

        <p id="password-feedback"></p>

        <p id="hint-text"></p>
    `;

    document.getElementById("backup-password").focus();

}

siteContent.addEventListener("submit", event => {

    if (event.target.id !== "backup-form") return;

    event.preventDefault();

    const input = document.getElementById("backup-password");

    const feedback = document.getElementById("password-feedback");

    const enteredPassword = input.value.replace(/\D/g, "");

    if (enteredPassword === "14102005") {

        isSolved = true;

        try {
            localStorage.setItem("lastTabSolved", "yes");
        } catch (error) {
            console.log("Could not save progress.");
        }

        updateConnection();

        showFinalPage();

    } else {

        feedback.textContent =
            "That password is incorrect. Check your clues and try again.";

        feedback.style.color = "#9b2222";

        input.value = "";

        input.focus();

    }

});

siteContent.addEventListener("click", event => {

    if (event.target.id !== "hint-button") return;

    const hintText = document.getElementById("hint-text");

    hintLevel++;

    if (hintLevel === 1) {

        hintText.textContent =
            "Hint 1: The password is a date. Look at the Northstar homepage.";

    } else if (hintLevel === 2) {

        hintText.textContent =
            "Hint 2: Find the date when the website was last updated.";

    } else {

        hintText.textContent =
            "Hint 3: Use 14 October 2005 in DDMMYYYY format.";

    }

});

function showFinalPage() {

    currentPath = "/backup";

    address.value = "http://archive.local/backup";

    const tab = document.querySelector(".browser-tab");

    if (tab) {
        tab.textContent = "Archive Restored";
    }

    siteContent.innerHTML = `
        <h2>Archive Restored!</h2>

        <p>
            The password worked.
            You have successfully opened the Northstar backup.
        </p>

        <hr>

        <h3>Maya's Final Note</h3>

        <p>
            Hello, whoever found this.
        </p>

        <p>
            If you're reading this, then someone finally
            found the old website.
        </p>

        <p>
            Northstar was never a huge website.
            It was just a little place where people
            shared their lives and made memories.
        </p>

        <p>
            Eventually everyone moved on.
            I didn't want all those memories to disappear,
            so I saved a copy of everything here.
        </p>

        <p>
            I hoped someone would find it someday.
        </p>

        <p>
            Looks like someone finally did.
        </p>

        <p>
            Thank you for visiting Northstar.
        </p>

        <p>- Maya</p>

        <hr>

        <h3>Mystery Completed!</h3>

        <p>
            You found the hidden backup and restored
            the Northstar Community archive.
        </p>

        <button type="button" data-route="/home">
            Return to Homepage
        </button>
    `;

}

renderPage("/home");