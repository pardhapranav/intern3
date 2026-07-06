document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements - Checker Section
    const passwordInput = document.getElementById("password-input");
    const toggleVisibility = document.getElementById("toggle-visibility");
    const eyeIcon = document.getElementById("eye-icon");
    const strengthFill = document.getElementById("strength-fill");
    const strengthText = document.getElementById("strength-text");

    const critLength = document.getElementById("crit-length");
    const critUpper = document.getElementById("crit-upper");
    const critLower = document.getElementById("crit-lower");
    const critNumber = document.getElementById("crit-number");
    const critSpecial = document.getElementById("crit-special");

    // DOM Elements - Generator Section
    const lengthSlider = document.getElementById("length-slider");
    const lengthVal = document.getElementById("length-val");
    const generatedPassword = document.getElementById("generated-password");
    const copyBtn = document.getElementById("copy-btn");
    const generateBtn = document.getElementById("generate-btn");

    const genUppercase = document.getElementById("gen-uppercase");
    const genLowercase = document.getElementById("gen-lowercase");
    const genNumbers = document.getElementById("gen-numbers");
    const genSymbols = document.getElementById("gen-symbols");

    // 1. Password Visibility Toggle
    toggleVisibility.addEventListener("click", () => {
        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            eyeIcon.classList.replace("fa-eye", "fa-eye-slash");
        } else {
            passwordInput.type = "password";
            eyeIcon.classList.replace("fa-eye-slash", "fa-eye");
        }
    });

    // 2. Real-time Analysis Feature
    passwordInput.addEventListener("input", () => {
        const val = passwordInput.value;
        
        // Define Evaluation Checks
        const checks = {
            length: val.length >= 8,
            upper: /[A-Z]/.test(val),
            lower: /[a-z]/.test(val),
            number: /[0-9]/.test(val),
            special: /[^A-Za-z0-9]/.test(val)
        };

        // UI Update for rules list
        updateCriterionUI(critLength, checks.length);
        updateCriterionUI(critUpper, checks.upper);
        updateCriterionUI(critLower, checks.lower);
        updateCriterionUI(critNumber, checks.number);
        updateCriterionUI(critSpecial, checks.special);

        // Calculate score
        if (val.length === 0) {
            updateMeter("none", "Empty");
            return;
        }

        let passedCount = Object.values(checks).filter(Boolean).length;

        // Force 'Weak' classification if extremely short despite criteria matches
        if (val.length < 5) {
            updateMeter("weak", "Too Short");
        } else if (passedCount <= 2) {
            updateMeter("weak", "Weak");
        } else if (passedCount === 3) {
            updateMeter("fair", "Fair");
        } else if (passedCount === 4) {
            updateMeter("good", "Good");
        } else if (passedCount === 5) {
            updateMeter("strong", "Strong & Secure");
        }
    });

    function updateCriterionUI(element, isValid) {
        const icon = element.querySelector(".status-icon");
        if (isValid) {
            element.classList.add("valid");
            element.classList.remove("invalid");
            icon.classList.replace("fa-circle-xmark", "fa-circle-check");
        } else {
            element.classList.remove("valid");
            element.classList.add("invalid");
            icon.classList.replace("fa-circle-check", "fa-circle-xmark");
        }
    }

    function updateMeter(type, statusString) {
        // Clear old structural classes
        strengthFill.className = "";
        strengthFill.classList.add(`fill-${type}`);
        strengthText.textContent = statusString;
        
        // Color-match textual indicator dynamically
        if(type === 'none') strengthText.style.color = 'var(--text-muted)';
        if(type === 'weak') strengthText.style.color = 'var(--color-weak)';
        if(type === 'fair') strengthText.style.color = 'var(--color-fair)';
        if(type === 'good') strengthText.style.color = 'var(--color-good)';
        if(type === 'strong') strengthText.style.color = 'var(--color-strong)';
    }

    // 3. Password Generation Logic
    lengthSlider.addEventListener("input", (e) => {
        lengthVal.textContent = e.target.value;
    });

    const charsetMap = {
        upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        lower: "abcdefghijklmnopqrstuvwxyz",
        numbers: "0123456789",
        symbols: "!@#$%^&*()_+~`|}{[]:;?><,./-="
    };

    generateBtn.addEventListener("click", () => {
        let allowedPool = "";
        if (genUppercase.checked) allowedPool += charsetMap.upper;
        if (genLowercase.checked) allowedPool += charsetMap.lower;
        if (genNumbers.checked) allowedPool += charsetMap.numbers;
        if (genSymbols.checked) allowedPool += charsetMap.symbols;

        if (!allowedPool) {
            generatedPassword.value = "Select at least 1 option!";
            return;
        }

        let targetLength = parseInt(lengthSlider.value);
        let passwordOutput = "";
        
        for (let i = 0; i < targetLength; i++) {
            const randomIndex = Math.floor(Math.random() * allowedPool.length);
            passwordOutput += allowedPool[randomIndex];
        }

        generatedPassword.value = passwordOutput;
        
        // Auto-fill into analyzer field to seamlessly check its parameters
        passwordInput.value = passwordOutput;
        passwordInput.dispatchEvent(new Event("input"));
    });

    // 4. Clipboard Functional Feature
    copyBtn.addEventListener("click", () => {
        const textToCopy = generatedPassword.value;
        if (!textToCopy || textToCopy === "Select at least 1 option!") return;

        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalIcon = copyBtn.innerHTML;
            copyBtn.innerHTML = `<i class="fa-solid fa-check" style="color: var(--color-strong)"></i>`;
            setTimeout(() => {
                copyBtn.innerHTML = originalIcon;
            }, 1800);
        });
    });
});