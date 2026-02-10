async function sendMessage() {
    const input = document.getElementById("userInput");
    const chatBox = document.getElementById("chat-box");
    const welcomeScreen = document.getElementById("welcome-screen");
    const sendBtn = document.getElementById("sendBtn");

    const message = input.value.trim();
    if (!message) return;

    // Hide welcome screen and show chat
    welcomeScreen.style.display = "none";
    chatBox.classList.add("active");

    // Add user message
    addMessage(message, "user");
    input.value = "";
    autoResize(input);
    sendBtn.disabled = true;

    // Show typing indicator
    const typingId = showTypingIndicator();

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        // Remove typing indicator
        removeTypingIndicator(typingId);

        // Add bot response
        addMessage(data.reply, "bot");

    } catch (err) {
        removeTypingIndicator(typingId);
        addMessage("Sorry, I'm having trouble connecting. Please try again.", "bot");
    }

    sendBtn.disabled = false;
}

function escapeHtml(s) {
    var div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
}

function simpleMarkdownToHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\n/g, "<br>");
}

function renderMessageContent(text, sender) {
    if (sender !== "bot") {
        return escapeHtml(text).replace(/\n/g, "<br>");
    }
    var parts = [];
    var regex = /```(\w*)\n?([\s\S]*?)```/g;
    var lastIndex = 0;
    var m;
    while ((m = regex.exec(text)) !== null) {
        if (m.index > lastIndex) {
            parts.push({ type: "text", value: text.slice(lastIndex, m.index) });
        }
        parts.push({ type: "code", lang: m[1] || "text", value: m[2].replace(/\n$/, "") });
        lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
        parts.push({ type: "text", value: text.slice(lastIndex) });
    }
    if (parts.length === 0) {
        return simpleMarkdownToHtml(text);
    }
    var html = "";
    for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === "text") {
            html += "<span class=\"msg-text\">" + simpleMarkdownToHtml(parts[i].value) + "</span>";
        } else {
            var id = "code-" + Date.now() + "-" + i;
            var lang = parts[i].lang ? escapeHtml(parts[i].lang) : "code";
            var code = escapeHtml(parts[i].value);
            html += "<div class=\"code-block\">" +
                "<div class=\"code-block-header\">" +
                "<span class=\"code-lang\">" + lang + "</span>" +
                "<button type=\"button\" class=\"copy-code-btn\" data-code-id=\"" + id + "\" title=\"Copy code\">Copy</button>" +
                "</div>" +
                "<pre><code id=\"" + id + "\">" + code + "</code></pre>" +
                "</div>";
        }
    }
    return html;
}

function addMessage(text, sender) {
    const chatBox = document.getElementById("chat-box");

    const messageDiv = document.createElement("div");
    messageDiv.className = "message message-" + sender;

    const contentDiv = document.createElement("div");
    contentDiv.className = "message-content";
    if (sender === "bot") {
        contentDiv.innerHTML = renderMessageContent(text, sender);
        contentDiv.querySelectorAll(".copy-code-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var id = btn.getAttribute("data-code-id");
                var el = document.getElementById(id);
                if (!el) return;
                var code = el.textContent;
                navigator.clipboard.writeText(code).then(function () {
                    var t = btn.textContent;
                    btn.textContent = "Copied!";
                    btn.classList.add("copied");
                    setTimeout(function () {
                        btn.textContent = t;
                        btn.classList.remove("copied");
                    }, 1500);
                });
            });
        });
    } else {
        contentDiv.textContent = text;
    }

    messageDiv.appendChild(contentDiv);
    chatBox.appendChild(messageDiv);

    var scrollEl = document.getElementById("chat-container") || chatBox;
    scrollEl.scrollTop = scrollEl.scrollHeight;
}

function showTypingIndicator() {
    const chatBox = document.getElementById("chat-box");
    const typingDiv = document.createElement("div");
    typingDiv.className = "message message-bot";
    typingDiv.id = "typing-" + Date.now();

    const indicator = document.createElement("div");
    indicator.className = "typing-indicator";
    indicator.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;

    typingDiv.appendChild(indicator);
    chatBox.appendChild(typingDiv);
    var scrollEl = document.getElementById("chat-container") || chatBox;
    scrollEl.scrollTop = scrollEl.scrollHeight;

    return typingDiv.id;
}

function removeTypingIndicator(id) {
    const indicator = document.getElementById(id);
    if (indicator) {
        indicator.remove();
    }
}

function selectQuestion(element) {
    const questionText = element.querySelector(".question-text").textContent;
    document.getElementById("userInput").value = questionText;
    sendMessage();
}

function selectQuickPrompt(text) {
    document.getElementById("userInput").value = text;
    sendMessage();
}

function clearChat() {
    const chatBox = document.getElementById("chat-box");
    const welcomeScreen = document.getElementById("welcome-screen");

    chatBox.innerHTML = "";
    chatBox.classList.remove("active");
    welcomeScreen.style.display = "flex";
}

function handleKeyPress(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function autoResize(textarea) {
    textarea.style.height = "auto";
    textarea.style.height = textarea.scrollHeight + "px";
}

// Auto-resize textarea as user types
document.getElementById("userInput").addEventListener("input", function() {
    autoResize(this);
});

// Dark mode toggle (black background when clicked)
function toggleDark() {
    document.body.classList.toggle("dark");
    var isDark = document.body.classList.contains("dark");
    try {
        localStorage.setItem("novachat-dark", isDark ? "1" : "0");
    } catch (e) {}
}

(function applySavedTheme() {
    try {
        if (localStorage.getItem("novachat-dark") === "1") {
            document.body.classList.add("dark");
        }
    } catch (e) {}
})();