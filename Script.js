const display = document.getElementById("display");
const historyList = document.getElementById("historyList");

// எண்களைச் சேர்த்தல்
function appendValue(value) {
    if (display.value === "Error") {
        display.value = "";
    }
    display.value += value;
}

// அனைத்தையும் அழித்தல்
function clearDisplay() {
    display.value = "";
}

// கடைசி எண்ணை அழித்தல்
function deleteLast() {
    display.value = display.value.slice(0, -1);
}

// Calculation History
function addToHistory(expression, result) {
    if (!historyList) return;

    const item = document.createElement("li");
    item.textContent = expression + " = " + result;

    historyList.prepend(item);
}

// History அழித்தல்
function clearHistory() {
    if (historyList) {
        historyList.innerHTML = "";
    }
}

// பாதுகாப்பான கணக்கீடு
function calculate() {
    try {
        const expression = display.value;

        if (expression.trim() === "") return;

        const result = evaluateExpression(expression);

        const finalResult = Number(
            result.toPrecision(12)
        ).toString();

        addToHistory(expression, finalResult);

        display.value = finalResult;

    } catch (error) {
        display.value = "Error";
    }
}

// Scientific Calculator
function scientific(type) {
    try {
        const value = evaluateExpression(display.value);

        let result;

        switch (type) {

            case "sin":
                result = Math.sin(value * Math.PI / 180);
                break;

            case "cos":
                result = Math.cos(value * Math.PI / 180);
                break;

            case "tan":
                if (Math.abs(Math.cos(value * Math.PI / 180)) < 1e-12) {
                    throw new Error("Undefined");
                }
                result = Math.tan(value * Math.PI / 180);
                break;

            case "sqrt":
                if (value < 0) throw new Error("Invalid");
                result = Math.sqrt(value);
                break;

            case "square":
                result = value * value;
                break;

            case "power":
                display.value += "**";
                return;

            case "log":
                if (value <= 0) throw new Error("Invalid");
                result = Math.log10(value);
                break;

            case "ln":
                if (value <= 0) throw new Error("Invalid");
                result = Math.log(value);
                break;

            case "factorial":
                if (!Number.isInteger(value) || value < 0 || value > 170) {
                    throw new Error("Invalid");
                }

                result = 1;

                for (let i = 2; i <= value; i++) {
                    result *= i;
                }
                break;

            default:
                throw new Error("Unknown function");
        }

        if (!Number.isFinite(result)) {
            throw new Error("Invalid result");
        }

        display.value = Number(
            result.toPrecision(12)
        ).toString();

    } catch (error) {
        display.value = "Error";
    }
}

// Keyboard Support
document.addEventListener("keydown", function(event) {

    const key = event.key;

    if (/^[0-9]$/.test(key)) {
        appendValue(key);
    }

    else if (["+", "-", "*", "/", ".", "%", "(", ")"].includes(key)) {
        appendValue(key);
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (key === "Backspace") {
        event.preventDefault();
        deleteLast();
    }

    else if (key === "Escape") {
        clearDisplay();
    }

});

// Safe Mathematical Expression Parser
function evaluateExpression(expression) {

    const tokens = [];
    let position = 0;

    while (position < expression.length) {

        const remaining = expression.slice(position);

        if (/^\s+/.test(remaining)) {
            position += remaining.match(/^\s+/)[0].length;
            continue;
        }

        const piMatch = remaining.match(/^Math\.PI\b|^PI\b/i);

        if (piMatch) {
            tokens.push(Math.PI);
            position += piMatch[0].length;
            continue;
        }

        const numberMatch = remaining.match(
            /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/
        );

        if (numberMatch) {
            tokens.push(Number(numberMatch[0]));
            position += numberMatch[0].length;
            continue;
        }

        const operatorMatch = remaining.match(/^\*\*|^[+\-*/%()]/);

        if (operatorMatch) {
            tokens.push(operatorMatch[0]);
            position += operatorMatch[0].length;
            continue;
        }

        throw new Error("Invalid input");
    }

    let index = 0;

    function peek() {
        return tokens[index];
    }

    function parseExpression() {
        let value = parseTerm();

        while (peek() === "+" || peek() === "-") {
            const operator = tokens[index++];
            const right = parseTerm();

            value = operator === "+"
                ? value + right
                : value - right;
        }

        return value;
    }

    function parseTerm() {
        let value = parseUnary();

        while (
            peek() === "*" ||
            peek() === "/" ||
            peek() === "%"
        ) {
            const operator = tokens[index++];
            const right = parseUnary();

            if (
                (operator === "/" || operator === "%") &&
                right === 0
            ) {
                throw new Error("Division by zero");
            }

            if (operator === "*") value *= right;
            if (operator === "/") value /= right;
            if (operator === "%") value %= right;
        }

        return value;
    }

    function parseUnary() {
        if (peek() === "+") {
            index++;
            return parseUnary();
        }

        if (peek() === "-") {
            index++;
            return -parseUnary();
        }

        return parsePower();
    }

    function parsePower() {
        let value = parsePrimary();

        if (peek() === "**") {
            index++;
            value = Math.pow(value, parseUnary());
        }

        return value;
    }

    function parsePrimary() {
        const token = tokens[index++];

        if (typeof token === "number") {
            return token;
        }

        if (token === "(") {
            const value = parseExpression();

            if (tokens[index++] !== ")") {
                throw new Error("Missing closing bracket");
            }

            return value;
        }

        throw new Error("Invalid expression");
    }

    if (tokens.length === 0) {
        throw new Error("Empty expression");
    }

    const result = parseExpression();

    if (index !== tokens.length) {
        throw new Error("Invalid expression");
    }

    if (!Number.isFinite(result)) {
        throw new Error("Invalid result");
    }

    return result;
}
