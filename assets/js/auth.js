import { createUserWithEmailAndPassword, deleteUser, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { get, ref, runTransaction, set } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { auth, db } from "./firebase-client.js";

function normalizedEmployeeId(employeeId) {
  return employeeId.trim().toLowerCase();
}

function employeeEmail(employeeId) {
  return `${normalizedEmployeeId(employeeId)}@staff.operations-system-mgt.com`;
}

async function saveEmployeeProfile(user, employee) {
  const employeeId = normalizedEmployeeId(employee.emp_id);
  const claim = await runTransaction(ref(db, `employeeIds/${employeeId}`), current => {
    if (current === null || current === user.uid) return user.uid;
    return;
  });

  if (!claim.committed) {
    throw new Error("អត្តលេខនេះមិនមានក្នុងបញ្ជីអនុញ្ញាត ឬបានប្រើរួចហើយ។ សូមទាក់ទងអ្នកគ្រប់គ្រង។");
  }

  const profile = {
    emp_id: employee.emp_id.trim(),
    name: employee.name || "បុគ្គលិក",
    department: employee.department || "General",
    timestamp: employee.timestamp || new Date().toISOString()
  };
  try {
    await set(ref(db, `employees/${user.uid}`), profile);
  } catch (error) {
    await runTransaction(ref(db, `employeeIds/${employeeId}`), current => current === user.uid ? null : undefined);
    throw error;
  }
  return profile;
}

// បង្ហាញការជូនដំណឹង
window.showNotification = function (message, type = "danger") {
  const alertBox = document.getElementById("alertBox");
  if (!alertBox) return;

  alertBox.textContent = message;
  alertBox.className = "mb-4 p-3 rounded-xl text-xs font-medium transition-all duration-200 ";

  if (type === "danger") {
    alertBox.classList.add("bg-red-50", "text-red-700", "border", "border-red-200");
  } else if (type === "success") {
    alertBox.classList.add("bg-emerald-50", "text-emerald-700", "border", "border-emerald-200");
  } else {
    alertBox.classList.add("bg-blue-50", "text-blue-700", "border", "border-blue-200");
  }

  alertBox.classList.remove("hidden");
  clearTimeout(window.__alertTimer);
  window.__alertTimer = setTimeout(() => {
    alertBox.classList.add("hidden");
  }, 3500);
};

// ប្តូររវាងផ្ទាំង Login និង Signup
window.switchTab = function (mode) {
  const loginBtn = document.getElementById("tabLoginBtn");
  const signupBtn = document.getElementById("tabSignupBtn");
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const formTitle = document.getElementById("formTitle");
  const formSubtitle = document.getElementById("formSubtitle");

  if (mode === "login") {
    if (loginBtn) loginBtn.className = "flex-1 py-2.5 text-sm font-semibold rounded-xl relative z-10 transition-colors text-white";
    if (signupBtn) signupBtn.className = "flex-1 py-2.5 text-sm font-semibold rounded-xl relative z-10 transition-colors text-slate-600 dark:text-slate-400";
    if (loginForm) loginForm.classList.remove("hidden");
    if (signupForm) signupForm.classList.add("hidden");
    if (formTitle) formTitle.textContent = "ស្វាគមន៍មកកាន់ប្រព័ន្ធ";
    if (formSubtitle) formSubtitle.textContent = "សូមបញ្ចូលអត្តលេខបុគ្គលិកដើម្បីចូលប្រើប្រាស់";
  } else {
    if (signupBtn) signupBtn.className = "flex-1 py-2.5 text-sm font-semibold rounded-xl relative z-10 transition-colors text-white";
    if (loginBtn) loginBtn.className = "flex-1 py-2.5 text-sm font-semibold rounded-xl relative z-10 transition-colors text-slate-600 dark:text-slate-400";
    if (signupForm) signupForm.classList.remove("hidden");
    if (loginForm) loginForm.classList.add("hidden");
    if (formTitle) formTitle.textContent = "បង្កើតគណនីថ្មី";
    if (formSubtitle) formSubtitle.textContent = "សូមបំពេញព័ត៌មានខាងក្រោមដើម្បីចុះឈ្មោះ";
  }
};

// បើកទំព័រ home.html ពេល Login ជោគជ័យ
function openHomePage(userData) {
  window.showNotification(`ចូលប្រព័ន្ធជោគជ័យ! ស្វាគមន៍ ${userData.name}`, "success");
  sessionStorage.setItem("currentUser", JSON.stringify(userData));

  setTimeout(() => {
    const homeUrl = new URL("database.html", window.location.href);
    if (window.parent !== window) {
      window.parent.location.href = homeUrl.href;
    } else {
      window.location.href = homeUrl.href;
    }
  }, 1000);
}

// Sign in with Firebase Authentication and migrate legacy employee accounts on first login.
window.handleLogin = async function (e) {
  e.preventDefault();
  const empIdInput = document.getElementById("loginEmpId").value.trim();
  const passwordInput = document.getElementById("loginPassword").value.trim();

  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(empIdInput)) {
    window.showNotification("អត្តលេខអាចប្រើតែអក្សរ លេខ _ និង - ប៉ុណ្ណោះ។", "danger");
    return;
  }

  try {
    const { user } = await signInWithEmailAndPassword(auth, employeeEmail(empIdInput), passwordInput);
    const snapshot = await get(ref(db, `employees/${user.uid}`));
    const profile = snapshot.val();
    if (!profile) throw new Error("មិនឃើញព័ត៌មានបុគ្គលិក។ សូមទាក់ទងអ្នកគ្រប់គ្រង។");
    openHomePage({ ...profile, empId: profile.emp_id, id: user.uid });
  } catch (error) {
    console.error(error);
    window.showNotification("មានបញ្ហាក្នុងការតភ្ជាប់ទៅកាន់ Firebase: " + error.message, "danger");
  }
};

// Create an authenticated account only for employee IDs approved in the database rules.
window.handleSignup = async function (e) {
  e.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const empId = document.getElementById("signupEmpId").value.trim();
  const dept = document.getElementById("signupDept").value;
  const pass = document.getElementById("signupPassword").value;
  const confirmPass = document.getElementById("signupConfirmPassword").value;

  if (pass !== confirmPass) {
    window.showNotification("ពាក្យសម្ងាត់ទាំងពីរមិនត្រូវគ្នាទេ!", "danger");
    return;
  }

  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(empId)) {
    window.showNotification("អត្តលេខអាចប្រើតែអក្សរ លេខ _ និង - ប៉ុណ្ណោះ។", "danger");
    return;
  }

  let createdUser = null;
  try {
    const credential = await createUserWithEmailAndPassword(auth, employeeEmail(empId), pass);
    createdUser = credential.user;
    await saveEmployeeProfile(credential.user, {
      emp_id: empId,
      name,
      department: dept,
      timestamp: new Date().toISOString()
    });

    window.showNotification("បង្កើតគណនីបុគ្គលិកបានជោគជ័យ!", "success");
    setTimeout(() => {
      e.target.reset();
      window.switchTab("login");
    }, 1200);
  } catch (error) {
    if (createdUser) {
      try {
        await deleteUser(createdUser);
      } catch (cleanupError) {
        console.error(cleanupError);
      }
    }
    console.error(error);
    window.showNotification("មានបញ្ហាក្នុងការចុះឈ្មោះ: " + error.message, "danger");
  }
};
