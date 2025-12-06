
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
    document.getElementById('unsupported').style.display = 'block';
    document.getElementById('startBtn').disabled = true;
}


const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
}


const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const textarea = document.getElementById('textarea');
const status = document.getElementById('status');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const notesList = document.getElementById('notesList');


let isListening = false;
let finalTranscript = '';
let notes = [];


function loadNotesFromStorage() {
    const savedNotes = localStorage.getItem('speechNotes');
    if (savedNotes) {
        try {
            notes = JSON.parse(savedNotes);
        } catch (e) {
            console.error('Error loading notes:', e);
            notes = [];
        }
    }
}


function saveNotesToStorage() {
    try {
        localStorage.setItem('speechNotes', JSON.stringify(notes));
    } catch (e) {
        console.error('Error saving notes:', e);
    }
}


if (recognition) {
    recognition.onstart = () => {
        isListening = true;
        status.textContent = '🎤 Listening...';
        status.className = 'status listening';
        startBtn.disabled = true;
        stopBtn.disabled = false;
    };

    recognition.onend = () => {
        isListening = false;
        status.textContent = 'Ready to listen';
        status.className = 'status idle';
        startBtn.disabled = false;
        stopBtn.disabled = true;
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        status.textContent = `Error: ${event.error}`;
        status.className = 'status error';
        isListening = false;
        startBtn.disabled = false;
        stopBtn.disabled = true;
    };

    recognition.onresult = (event) => {
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }
        
        textarea.value = finalTranscript + interimTranscript;
        updateSaveButton();
    };
}

startBtn.addEventListener('click', () => {
    if (recognition && !isListening) {
        finalTranscript = textarea.value;
        recognition.start();
    }
});

stopBtn.addEventListener('click', () => {
    if (recognition && isListening) {
        recognition.stop();
    }
});

clearBtn.addEventListener('click', () => {
    textarea.value = '';
    finalTranscript = '';
    updateSaveButton();
});

saveBtn.addEventListener('click', () => {
    const text = textarea.value.trim();
    if (text) {
        const note = {
            id: Date.now(),
            text: text,
            timestamp: new Date().toLocaleString()
        };
        notes.unshift(note);
        saveNotesToStorage();
        renderNotes();
        textarea.value = '';
        finalTranscript = '';
        updateSaveButton();
        status.textContent = '✅ Note saved!';
        status.className = 'status listening';
        setTimeout(() => {
            status.textContent = 'Ready to listen';
            status.className = 'status idle';
        }, 2000);
    }
});

clearAllBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to delete all notes?')) {
        notes = [];
        saveNotesToStorage();
        renderNotes();
    }
});

function updateSaveButton() {
    saveBtn.disabled = !textarea.value.trim();
}

function renderNotes() {
    if (notes.length === 0) {
        notesList.innerHTML = '<div class="empty-state">No saved notes yet. Start speaking and save your first note!</div>';
        clearAllBtn.style.display = 'none';
    } else {
        clearAllBtn.style.display = 'block';
        notesList.innerHTML = notes.map(note => `
            <div class="note-item">
                <div>
                    <div class="note-content">${note.text}</div>
                    <div class="note-time">${note.timestamp}</div>
                </div>
                <button class="delete-note-btn" onclick="deleteNote(${note.id})">Delete</button>
            </div>
        `).join('');
    }
}

function deleteNote(id) {
    notes = notes.filter(note => note.id !== id);
    saveNotesToStorage();
    renderNotes();
}


loadNotesFromStorage();
renderNotes();
updateSaveButton();


textarea.addEventListener('input', updateSaveButton);
















