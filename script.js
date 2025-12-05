// -----------------------------
// Login Handling
// -----------------------------
document.addEventListener("DOMContentLoaded", function() {
    let loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function(event) {
            event.preventDefault();
            let email = document.getElementById("email").value;
            let accountType = document.getElementById("accountType").value;

            if (!email.endsWith("@gmail.com") && !email.endsWith("@icloud.com")) {
                alert("Only Gmail or iCloud emails allowed.");
                return;
            }
            if (!accountType) {
                alert("Select an account type.");
                return;
            }

            // Save to localStorage
            localStorage.setItem("email", email);
            localStorage.setItem("accountType", accountType);

            // Redirect based on type
            if (accountType === "customer") {
                window.location.href = "customer-translation.html";
            } else if (accountType === "admin") {
                window.location.href = "admin-dashboard.html";
            }
        });
    }

    // -----------------------------
    // Customer Page Protection
    // -----------------------------
    if (window.location.pathname.includes("customer-translation.html")) {
        let email = localStorage.getItem("email");
        let type = localStorage.getItem("accountType");

        if (!email || type !== "customer") {
            alert("Only customers can access this page.");
            window.location.href = "login.html";
        }

        document.getElementById("userDisplay").textContent = email + " (Customer)";
    }

    // -----------------------------
    // Admin Page Protection
    // -----------------------------
    if (window.location.pathname.includes("admin-dashboard.html")) {
        let email = localStorage.getItem("email");
        let type = localStorage.getItem("accountType");

        if (!email || type !== "admin") {
            alert("Only admins can access this page.");
            window.location.href = "login.html";
        }

        document.getElementById("userDisplay").textContent = email + " (Admin)";
    }
});

// -----------------------------
// Logout Function
// -----------------------------
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}

// -----------------------------
// Simple Customer Translation
// -----------------------------
function translateText() {
    let textArea = document.getElementById("inputText");
    let outputArea = document.getElementById("outputText");
    let text = textArea.value.trim();

    if (!text) {
        alert("Enter text to translate.");
        return;
    }

    const riskyWords = ["payment", "liability", "termination", "fees"];
    let output = text;
    riskyWords.forEach(word => {
        let regex = new RegExp("\\b" + word + "\\b", "gi");
        output = output.replace(regex, `<span style="color:red;font-weight:bold">${word}</span>`);
    });

    outputArea.innerHTML = output;
}
// Save translation to history (localStorage)
let history = JSON.parse(localStorage.getItem("translationHistory")) || [];
history.push({
    text: text,
    language: document.getElementById("languageSelect").value
});
localStorage.setItem("translationHistory", JSON.stringify(history));
// premium
let premium = localStorage.getItem("premium") === "true";
if (!premium && text.split("\n").length > 5) {
    alert("Free users can translate only up to 5 lines. Upgrade to Premium for longer translations.");
    return;
}
// Example: add new user to localStorage
let users = JSON.parse(localStorage.getItem("users")) || [];
if (!users.some(u => u.email === email)) {
    users.push({email: email, type: accountType, premium: false});
    localStorage.setItem("users", JSON.stringify(users));
}
function generateRiskReport() {
    const riskyWords = ["payment", "liability", "termination", "fees"];
    const translations = JSON.parse(localStorage.getItem("translationHistory")) || [];
    
    let counts = {};
    riskyWords.forEach(word => counts[word] = 0);

    translations.forEach(item => {
        riskyWords.forEach(word => {
            let regex = new RegExp("\\b" + word + "\\b", "gi");
            let match = item.text.match(regex);
            if (match) counts[word] += match.length;
        });
    });

    // Render the table
    const table = document.getElementById("riskReportTable");
    // Clear previous rows except header
    table.innerHTML = `<tr>
        <th>Risky Term</th><th>Occurrences</th>
    </tr>`;
    riskyWords.forEach(word => {
        let row = table.insertRow();
        row.insertCell(0).innerText = word;
        row.insertCell(1).innerText = counts[word];
    });
}

// Call after loading translations
generateRiskReport();
async function downloadRiskReportPDF() {
    const riskyWords = ["payment", "liability", "termination", "fees"];
    const translations = JSON.parse(localStorage.getItem("translationHistory")) || [];
    
    let counts = {};
    riskyWords.forEach(word => counts[word] = 0);

    translations.forEach(item => {
        riskyWords.forEach(word => {
            let regex = new RegExp("\\b" + word + "\\b", "gi");
            let match = item.text.match(regex);
            if (match) counts[word] += match.length;
        });
    });

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 10;

    doc.setFontSize(16);
    doc.text("Redline Admin Risk Report", 10, y);
    y += 15;
    doc.setFontSize(12);

    riskyWords.forEach(word => {
        doc.setTextColor(255, 0, 0); // red for risky term
        doc.text(word + ": ", 10, y);
        doc.setTextColor(0, 0, 0); // black for count
        doc.text(counts[word].toString(), 50, y);
        y += 10;
        if (y > 280) { doc.addPage(); y = 10; }
    });

    doc.save("risk_report.pdf");
}
