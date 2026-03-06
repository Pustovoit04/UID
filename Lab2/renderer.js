let currentFilePath = null;
let isModified = false;

const editor = document.getElementById("editor");
const stats = document.getElementById("stats");
const statusText = document.getElementById("statusText");
const windowTitle = document.getElementById("windowTitle");
const saveModal = document.getElementById("saveModal");
const welcomeScreen = document.getElementById("welcomeScreen");

// Event Listeners
document.getElementById('btnNew').onclick = newFile;
document.getElementById('btnOpen').onclick = openFile;
document.getElementById('btnSave').onclick = saveFile;
document.getElementById('btnExit').onclick = exitApp;

function showEditor() {
    welcomeScreen.classList.add("hidden");
    editor.classList.remove("hidden");
    editor.focus();
}

function updateStats() {
    const text = editor.value;
    stats.textContent = `${text.length} симв. | ${text.split('\n').length} рядк.`;
}

function updateTitle() {
    const name = currentFilePath ? currentFilePath.split(/[\\/]/).pop() : "Новий документ";
    windowTitle.textContent = isModified ? `● ${name}` : name;
}

editor.addEventListener("input", () => {
    isModified = true;
    updateStats();
    updateTitle();
    statusText.textContent = "Редагування";
});

async function saveFile() {
    const result = await window.api.saveFile({
        path: currentFilePath,
        content: editor.value
    });
    if (result) {
        currentFilePath = result;
        isModified = false;
        updateTitle();
        statusText.textContent = "Збережено";
    }
}

function clearEditor() {
    showEditor();
    editor.value = "";
    currentFilePath = null;
    isModified = false;
    updateStats();
    updateTitle();
    statusText.textContent = "Новий файл";
}

async function doOpenFile() {
    const result = await window.api.openFile();
    if (result) {
        showEditor();
        currentFilePath = result.path;
        editor.value = result.content;
        isModified = false;
        updateStats();
        updateTitle();
        statusText.textContent = "Файл відкрито";
    }
}

function showSaveModal(callback) {
    saveModal.style.display = "block";
    document.getElementById("yesBtn").onclick = () => { saveModal.style.display = "none"; callback("yes"); }
    document.getElementById("noBtn").onclick = () => { saveModal.style.display = "none"; callback("no"); }
    document.getElementById("cancelBtn").onclick = () => { saveModal.style.display = "none"; callback("cancel"); }
}

async function newFile() {
    if (isModified) showSaveModal(async (c) => { 
        if (c === "yes") { await saveFile(); clearEditor(); } 
        else if (c === "no") clearEditor(); 
    });
    else clearEditor();
}

async function openFile() {
    if (isModified) showSaveModal(async (c) => { 
        if (c === "yes") { await saveFile(); await doOpenFile(); } 
        else if (c === "no") await doOpenFile(); 
    });
    else await doOpenFile();
}

function exitApp() {
    if (!isModified) window.close();
    else showSaveModal(async (c) => { 
        if (c === "yes") { await saveFile(); window.close(); } 
        else if (c === "no") window.close(); 
    });
}