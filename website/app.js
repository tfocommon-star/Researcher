const form = document.getElementById('research-form');
const runBtn = document.getElementById('run-btn');
const runBtnLabel = document.getElementById('run-btn-label');
const results = document.getElementById('results');
const logEl = document.getElementById('log');
const reportEl = document.getElementById('report');
const downloadLink = document.getElementById('download-link');
const copyBtn = document.getElementById('copy-btn');
const converter = new showdown.Converter();

form.addEventListener('submit', (event) => {
    event.preventDefault();
    startResearch();
});

copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(reportEl.innerText);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy to clipboard'; }, 1500);
});

function startResearch() {
    logEl.innerHTML = '';
    reportEl.innerHTML = '';
    downloadLink.hidden = true;
    results.hidden = false;
    runBtn.disabled = true;
    runBtnLabel.textContent = 'Researching…';

    appendLog('🤔 Thinking about research questions for the task…');

    const task = document.getElementById('task').value;
    const report_type = document.getElementById('report_type').value;
    const agent = document.querySelector('input[name="agent"]:checked').value;

    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const socket = new WebSocket(`${protocol}://${window.location.host}/ws`);

    socket.onopen = () => {
        socket.send('start ' + JSON.stringify({ task, report_type, agent }));
    };

    socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'logs') {
            appendLog(data.output);
        } else if (data.type === 'report') {
            reportEl.innerHTML += converter.makeHtml(data.output);
        } else if (data.type === 'path') {
            downloadLink.href = data.output;
            downloadLink.hidden = false;
            finishRun();
        }
    };

    socket.onerror = () => {
        appendLog('⚠️ Connection error — is the research server running?');
        finishRun();
    };

    socket.onclose = () => {
        finishRun();
    };
}

function appendLog(text) {
    const line = document.createElement('div');
    line.textContent = text;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
}

function finishRun() {
    runBtn.disabled = false;
    runBtnLabel.textContent = 'Start research';
}
