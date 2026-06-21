/* ===========================================================
   SKY LINE — منطق المصادقة
=========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // لو المستخدم مسجل دخول أصلاً، رجّعه عالرئيسية
  if (Store.getCurrentUser()) {
    window.location.href = "index.html";
    return;
  }

  setupPasswordToggle();

  const loginForm = document.getElementById("loginForm");
  if (loginForm) setupLoginForm(loginForm);

  const signupForm = document.getElementById("signupForm");
  if (signupForm) setupSignupForm(signupForm);
});

function setupPasswordToggle() {
  document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = btn.previousElementSibling;
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.textContent = isPassword ? "إخفاء" : "إظهار";
    });
  });
}

function clearError(fieldEl) {
  fieldEl.classList.remove("has-error");
}
function setError(fieldEl) {
  fieldEl.classList.add("has-error");
}

function setupLoginForm(form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const emailField = document.getElementById("emailField");
    const passwordField = document.getElementById("passwordField");
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    [emailField, passwordField].forEach(clearError);

    let valid = true;
    if (!email || !email.includes("@")) {
      setError(emailField);
      valid = false;
    }
    if (!password) {
      setError(passwordField);
      valid = false;
    }
    if (!valid) return;

    const btn = document.getElementById("loginBtn");
    btn.disabled = true;
    btn.textContent = "جاري التحقق...";

    setTimeout(() => {
      const user = Store.findUserByEmail(email);
      if (!user || user.password !== password) {
        showToast("البريد الإلكتروني أو كلمة المرور غير صحيحة", "error");
        btn.disabled = false;
        btn.textContent = "تسجيل الدخول";
        return;
      }
      Store.setCurrentUser(user);
      showToast(`أهلاً فيك يا ${user.name.split(" ")[0]} 👋`, "success");
      setTimeout(() => {
        window.location.href = user.role === "admin" ? "admin-dashboard.html" : "index.html";
      }, 600);
    }, 500);
  });
}

function setupSignupForm(form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameField = document.getElementById("nameField");
    const emailField = document.getElementById("emailField");
    const passwordField = document.getElementById("passwordField");
    const confirmField = document.getElementById("confirmField");

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    [nameField, emailField, passwordField, confirmField].forEach(clearError);

    let valid = true;
    if (name.length < 2) {
      setError(nameField);
      valid = false;
    }
    if (!email || !email.includes("@")) {
      setError(emailField);
      valid = false;
    }
    if (password.length < 6) {
      setError(passwordField);
      valid = false;
    }
    if (confirmPassword !== password) {
      setError(confirmField);
      valid = false;
    }
    if (!valid) return;

    if (Store.findUserByEmail(email)) {
      setError(emailField);
      document.querySelector("#emailField .field-error").textContent =
        "هاد البريد الإلكتروني مستخدم من قبل";
      return;
    }

    const btn = document.getElementById("signupBtn");
    btn.disabled = true;
    btn.textContent = "جاري إنشاء الحساب...";

    setTimeout(() => {
      const newUser = {
        id: "u-" + Date.now(),
        name,
        email,
        password,
        role: "user",
      };
      Store.addUser(newUser);
      Store.setCurrentUser(newUser);
      showToast("تم إنشاء حسابك بنجاح 🎉", "success");
      setTimeout(() => (window.location.href = "index.html"), 600);
    }, 500);
  });
}
