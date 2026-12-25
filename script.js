
const result = document.getElementById("result");
const history = document.getElementById("history");
const buttons = document.querySelectorAll(".buttons button");

const calculationHistoryBox =
    document.getElementById("calculationHistory");

const angleModeButton = document.getElementById("angleMode");
const themeToggle = document.getElementById("themeToggle");

const scientificToggle =
    document.getElementById("scientificToggle");

const scientificPanel =
    document.getElementById("scientificPanel");

const inverseToggle =
    document.getElementById("inverseToggle");

const scientificButtons =
    document.querySelectorAll(".scientific-buttons button");

let expression = "";
let degreeMode = true;
let inverseMode = false;
let calculationHistory = [];


// =====================================
// 1. WELCOME MESSAGE
// =====================================

history.textContent = "Welcome to Ashfaq Project";
result.value = "0";


// =====================================
// 2. ANGLE MODE - DEG / RAD
// =====================================

function updateAngleMode() {

    const modeLabel = degreeMode ? "DEG" : "RAD";

    angleModeButton.textContent = modeLabel;

    const scientificRadButton =
        document.querySelector('.scientific-buttons button[data-sci="rad"]');

    if (scientificRadButton) {
        scientificRadButton.textContent = modeLabel;
    }
}

function toggleAngleMode() {

    degreeMode = !degreeMode;

    updateAngleMode();

    history.textContent = degreeMode
        ? "Degree Mode"
        : "Radian Mode";

    if (expression.trim()) {
        updateDisplay();
    }
}

angleModeButton.addEventListener("click", toggleAngleMode);


// =====================================
// 3. SCIENTIFIC KEYPAD
// =====================================

scientificToggle.addEventListener("click", () => {

    const isExpanded = !scientificPanel.hidden;

    scientificPanel.hidden = isExpanded;

    scientificToggle.textContent = isExpanded ? "▼" : "▲";

    scientificToggle.setAttribute(
        "aria-expanded",
        String(!isExpanded)
    );

    scientificToggle.title = isExpanded
        ? "Show Scientific Functions"
        : "Hide Scientific Functions";
});


// =====================================
// 4. INVERSE MODE
// =====================================

function updateInverseButtons() {

    const labels = inverseMode
        ? {
            sqrt: "x²",
            pi: "π",
            power: "xʸ",
            factorial: "!",
            sin: "sin⁻¹",
            cos: "cos⁻¹",
            tan: "tan⁻¹",
            inverse: "Inv",
            e: "eˣ",
            ln: "10ˣ",
            log: "log"
        }
        : {
            sqrt: "√",
            pi: "π",
            power: "xʸ",
            factorial: "!",
            sin: "sin",
            cos: "cos",
            tan: "tan",
            inverse: "Inv",
            e: "e",
            ln: "ln",
            log: "log"
        };

    scientificButtons.forEach(button => {

        const type = button.dataset.sci;

        if (labels[type]) {
            button.textContent = labels[type];
        }
    });

    updateAngleMode();

    inverseToggle.classList.toggle("active", inverseMode);

    inverseToggle.setAttribute(
        "aria-pressed",
        String(inverseMode)
    );
}

inverseToggle.addEventListener("click", () => {

    inverseMode = !inverseMode;

    updateInverseButtons();

    history.textContent = inverseMode
        ? "Inverse Functions Enabled"
        : "Normal Scientific Functions";
});


// =====================================
// 5. FACTORIAL
// =====================================

function factorial(number) {

    if (
        !Number.isInteger(number) ||
        number < 0 ||
        number > 170
    ) {
        throw new Error("Invalid factorial");
    }

    let answer = 1;

    for (let i = 2; i <= number; i++) {
        answer *= i;
    }

    return answer;
}


// =====================================
// 6. AUTOMATIC BRACKET CLOSING
// =====================================

function completeParentheses(input) {

    let openBrackets = 0;

    for (const character of input) {

        if (character === "(") {
            openBrackets++;
        }

        if (character === ")") {
            openBrackets--;
        }
    }

    if (openBrackets < 0) {
        throw new Error("Invalid brackets");
    }

    return input + ")".repeat(openBrackets);
}


// =====================================
// 7. EXPRESSION PREPARATION
// =====================================

function prepareExpression(input) {

    let exp = input;

    // Basic operators
    exp = exp.replace(/×/g, "*")
             .replace(/÷/g, "/")
             .replace(/−/g, "-")
             .replace(/xʸ/g, "**")
             .replace(/\^/g, "**");

    // Exponential functions
    // Convert before normal Euler's number

    exp = exp.replace(/eˣ\(/g, "exp(");
    exp = exp.replace(/10ˣ\(/g, "tenpow(");

    // Constants
    exp = exp.replace(/π/g, "Math.PI");

    exp = exp.replace(
        /(^|[^A-Za-z])e(?=$|[^A-Za-z])/g,
        "$1Math.E"
    );

    // Multiplication after Pi

    exp = exp.replace(
        /(Math\.PI)(?=\d|\()/g,
        "$1*"
    );

    // Multiplication after Euler's number

    exp = exp.replace(
        /(Math\.E)(?=\d|\(|Math\.PI)/g,
        "$1*"
    );

    // Multiplication between constants

    exp = exp.replace(
        /(Math\.PI|Math\.E)(?=Math\.PI|Math\.E)/g,
        "$1*"
    );

    // Square root

    exp = exp.replace(/√\(/g, "sqrt(");

    exp = exp.replace(
        /√(\d+(?:\.\d+)?)/g,
        "sqrt($1)"
    );

    // Square

    exp = exp.replace(
        /(\d+(?:\.\d+)?|\))²/g,
        "($1)**2"
    );

    // Inverse trigonometry

    exp = exp.replace(/sin⁻¹/g, "asin");
    exp = exp.replace(/cos⁻¹/g, "acos");
    exp = exp.replace(/tan⁻¹/g, "atan");

    // Factorial

    exp = exp.replace(
        /(\d+(?:\.\d+)?|\([^()]*\))!/g,
        "factorial($1)"
    );

    // Implicit multiplication before constants

    exp = exp.replace(
        /(\d|\))(?=Math\.PI|Math\.E)/g,
        "$1*"
    );

    // Number or closing bracket before opening bracket

    exp = exp.replace(
        /(\d|\))(?=\()/g,
        "$1*"
    );

    // Closing bracket before numbers, constants and functions

    exp = exp.replace(
        /\)(?=\d|Math\.PI|Math\.E|sqrt\(|sin\(|cos\(|tan\(|log\(|ln\(|asin\(|acos\(|atan\()/g,
        ")*"
    );

    // Number or closing bracket before functions

    exp = exp.replace(
        /(\d|\))(?=sin\(|cos\(|tan\(|log\(|ln\(|sqrt\(|asin\(|acos\(|atan\()/g,
        "$1*"
    );

    // Degree mode: normal trigonometry

    if (degreeMode) {

        exp = exp.replace(
            /\bsin\(([^()]*)\)/g,
            "sin(($1)*Math.PI/180)"
        );

        exp = exp.replace(
            /\bcos\(([^()]*)\)/g,
            "cos(($1)*Math.PI/180)"
        );

        exp = exp.replace(
            /\btan\(([^()]*)\)/g,
            "tan(($1)*Math.PI/180)"
        );

        // Inverse functions return degrees

        exp = exp.replace(
            /\basin\(([^()]*)\)/g,
            "(asin($1)*180/Math.PI)"
        );

        exp = exp.replace(
            /\bacos\(([^()]*)\)/g,
            "(acos($1)*180/Math.PI)"
        );

        exp = exp.replace(
            /\batan\(([^()]*)\)/g,
            "(atan($1)*180/Math.PI)"
        );
    }

    // Mathematical functions
    // Inverse functions before normal functions

    exp = exp.replace(/\bsqrt\(/g, "Math.sqrt(")
             .replace(/\basin\(/g, "Math.asin(")
             .replace(/\bacos\(/g, "Math.acos(")
             .replace(/\batan\(/g, "Math.atan(")
             .replace(/\bsin\(/g, "Math.sin(")
             .replace(/\bcos\(/g, "Math.cos(")
             .replace(/\btan\(/g, "Math.tan(")
             .replace(/\blog\(/g, "Math.log10(")
             .replace(/\bln\(/g, "Math.log(")
             .replace(/\bexp\(/g, "Math.exp(")
             .replace(/\btenpow\(/g, "10**(");

    return exp;
}


// =====================================
// 8. CALCULATE
// =====================================

function calculate() {

    const completedExpression =
        completeParentheses(expression);

    let exp = prepareExpression(completedExpression);

    if (!/^[0-9+\-*/().,%\sA-Za-z]*$/.test(exp)) {
        throw new Error("Invalid characters");
    }

    const checkExp = exp.replace(
        /Math\.PI|Math\.E|Math\.sqrt|Math\.sin|Math\.cos|Math\.tan|Math\.asin|Math\.acos|Math\.atan|Math\.log10|Math\.log|Math\.exp|factorial/g,
        ""
    );

    if (/[A-Za-z]/.test(checkExp)) {
        throw new Error("Invalid function");
    }

    const answer = Function(
        "factorial",
        '"use strict"; return (' + exp + ')'
    )(factorial);

    if (!Number.isFinite(answer)) {
        throw new Error("Invalid result");
    }

    return {
        answer,
        completedExpression
    };
}


// =====================================
// 9. SAVE CALCULATION HISTORY
// =====================================

function saveHistory(expressionText, answer) {

    calculationHistory.unshift(
        expressionText + " = " + answer
    );

    calculationHistory = calculationHistory.slice(0, 10);

    calculationHistoryBox.innerHTML = "";

    calculationHistory.forEach(item => {

        const historyItem = document.createElement("div");

        historyItem.className = "history-item";

        historyItem.textContent = item;

        calculationHistoryBox.appendChild(historyItem);
    });
}


// =====================================
// 10. LIVE ANSWER PREVIEW
// =====================================

function updateDisplay() {

    // Show expression in the small history area

    history.textContent = expression || "Welcome to Ashfaq Project";

    if (!expression.trim()) {
        result.value = "0";
        return;
    }

    try {

        // Calculate automatically without pressing equals

        const calculation = calculate();

        const previewAnswer = Number(
            calculation.answer.toFixed(10)
        );

        // Show live answer in the main result screen

        result.value = previewAnswer;

    } catch (error) {

        // Keep the last valid preview while expression
        // is incomplete, such as 5 + or sin(

    }
}


// =====================================
// 11. BASIC CALCULATOR BUTTONS
// =====================================

function handleCalculatorButton(value) {

    if (value === "AC") {

        expression = "";

        result.value = "0";

        history.textContent = "Cleared";

        return;
    }

    if (value === "DEL") {

        expression = expression.slice(0, -1);

        updateDisplay();

        return;
    }

    if (value === "=") {

        try {

            if (!expression.trim()) {
                return;
            }

            const calculation = calculate();

            const answer = calculation.answer;

            const completedExpression =
                calculation.completedExpression;

            const finalAnswer = Number(
                answer.toFixed(10)
            );

            saveHistory(completedExpression, finalAnswer);

            result.value = finalAnswer;

            history.textContent = "Calculation Complete";

            expression = String(finalAnswer);

        } catch (error) {

            result.value = "Error";

            expression = "";

            history.textContent = "Invalid Calculation";

            console.error(error);
        }

        return;
    }

    const functions = {

        "sin": "sin(",
        "cos": "cos(",
        "tan": "tan(",
        "log": "log(",
        "√": "√("

    };

    if (functions[value]) {

        expression += functions[value];

    } else {

        expression += value;
    }

    updateDisplay();
}


buttons.forEach(button => {

    button.addEventListener("click", () => {

        handleCalculatorButton(
            button.textContent.trim()
        );
    });
});


// =====================================
// 12. SCIENTIFIC BUTTON ACTIONS
// =====================================

scientificButtons.forEach(button => {

    button.addEventListener("click", () => {

        const type = button.dataset.sci;

        if (type === "inverse") {
            return;
        }

        if (type === "rad") {

            toggleAngleMode();

            return;
        }

        const scientificFunctions = {

            sqrt: inverseMode ? "²" : "√(",
            pi: "π",
            power: "xʸ",
            factorial: "!",
            sin: inverseMode ? "sin⁻¹(" : "sin(",
            cos: inverseMode ? "cos⁻¹(" : "cos(",
            tan: inverseMode ? "tan⁻¹(" : "tan(",

            e: inverseMode ? "eˣ(" : "e",

            ln: inverseMode ? "10ˣ(" : "ln(",
            log: "log("

        };

        if (scientificFunctions[type]) {

            expression += scientificFunctions[type];

            updateDisplay();
        }
    });
});


// =====================================
// 13. DARK / LIGHT MODE
// =====================================

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-mode");

    const lightMode =
        document.body.classList.contains("light-mode");

    themeToggle.textContent = lightMode ? "🌙" : "☀️";
});


// =====================================
// 14. KEYBOARD SUPPORT
// =====================================

document.addEventListener("keydown", function(event) {

    const key = event.key;

    let buttonValue = null;

    if (/^[0-9]$/.test(key)) {
        buttonValue = key;
    }

    const keyMap = {

        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷",
        ".": ".",
        "%": "%",
        "(": "(",
        ")": ")",
        "^": "xʸ",

        "Enter": "=",
        "=": "=",

        "Backspace": "DEL",
        "Escape": "AC",
        "Delete": "AC"

    };

    if (keyMap[key]) {
        buttonValue = keyMap[key];
    }

    if (buttonValue !== null) {

        event.preventDefault();

        const targetButton = Array.from(buttons).find(
            button => button.textContent.trim() === buttonValue
        );

        if (targetButton) {
            targetButton.click();
        }
    }
});


// =====================================
// 15. INITIAL SETTINGS
// =====================================

scientificPanel.hidden = true;

scientificToggle.textContent = "▼";

scientificToggle.setAttribute("aria-expanded", "false");

inverseMode = false;

updateInverseButtons();

updateAngleMode();
