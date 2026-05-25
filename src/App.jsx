  import React, { useState, useEffect } from "react";

const STUDENTS_KEY = "students";
const SESSION_KEY  = "student_session";

function getStudents() {
  return JSON.parse(localStorage.getItem(STUDENTS_KEY)) || [];
}
function saveStudents(students) {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
}
function saveSession(student) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(student));
}
function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY));
}
function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function validateSignup(form) {
  const errors = {};
  if (!form.name || form.name.trim().length < 2)
    errors.name = "Name must be at least 2 characters";
  if (!form.roll || form.roll.trim().length < 2)
    errors.roll = "Enter a valid roll number";
  if (!form.course || form.course.trim().length < 2)
    errors.course = "Enter your course name";
  if (!form.email || !form.email.includes("@") || !form.email.includes("."))
    errors.email = "Enter a valid email address";
  if (!form.password || form.password.length < 6)
    errors.password = "Password must be at least 6 characters";
  return errors;
}

function validateLogin(form) {
  const errors = {};
  if (!form.email || !form.email.includes("@"))
    errors.email = "Enter a valid email";
  if (!form.password)
    errors.password = "Password is required";
  return errors;
}

/* ═══════════════════════════════════════════
   SIGNUP PAGE
═══════════════════════════════════════════ */
function Signup({ setPage }) {
  const [form, setForm] = useState({
    name: "", roll: "", course: "", email: "", password: "",
  });
  const [errors, setErrors]   = useState({});
  const [touched, setTouched] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    const newErrors = validateSignup({ ...form, [name]: value });
    setErrors(prev => ({ ...prev, [name]: newErrors[name] || "" }));
    setTouched(prev => ({ ...prev, [name]: true }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validateSignup(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      setTouched({ name:true, roll:true, course:true, email:true, password:true });
      return;
    }
    const students = getStudents();
    if (students.find(s => s.email === form.email)) {
      alert("This email is already registered!");
      return;
    }
    const newStudent = {
      id: Date.now(),
      name: form.name.trim(),
      roll: form.roll.trim(),
      course: form.course.trim(),
      email: form.email.trim(),
      password: form.password,
    };
    saveStudents([...students, newStudent]);
    alert("Signup Successful!");
    setForm({ name:"", roll:"", course:"", email:"", password:"" });
    setErrors({});
    setTouched({});
    setPage("login");
  }

  const s = getStyles();
  const hasError = f => touched[f] && errors[f];
  const isOk     = f => touched[f] && !errors[f] && form[f];

  return (
    <div style={s.container}>
      <div style={s.crown}>
        <h1 style={s.crownTitle}>✦ Student Portal ✦</h1>
        <div style={s.crownLine}></div>
      </div>
      <div style={s.card}>
        <div style={s.goldBar}></div>
        <div style={s.cardHeader}>
          <div style={s.icon}>🎓</div>
          <h2 style={s.title}>Student Signup</h2>
          <p style={s.subtitle}>Create your account to get started</p>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          {[
            { id:"name",     type:"text",     label:"Full Name",      placeholder:"e.g. Surya Reddy" },
            { id:"roll",     type:"text",     label:"Roll Number",    placeholder:"e.g. CS2401" },
            { id:"course",   type:"text",     label:"Course",         placeholder:"e.g. B.Sc Computer Science" },
            { id:"email",    type:"email",    label:"Email Address",  placeholder:"e.g. surya@gmail.com" },
            { id:"password", type:"password", label:"Password",       placeholder:"Minimum 6 characters" },
          ].map(f => (
            <div key={f.id} style={s.field}>
              <label style={s.label}>{f.label}</label>
              <input
                type={f.type}
                name={f.id}
                placeholder={f.placeholder}
                value={form[f.id]}
                onChange={handleChange}
                style={{
                  ...s.input,
                  ...(hasError(f.id) ? s.inputErr : {}),
                  ...(isOk(f.id)     ? s.inputOk  : {}),
                }}
                required
              />
              {hasError(f.id) && <p style={s.errorMsg}>⚠ {errors[f.id]}</p>}
            </div>
          ))}
          <button type="submit" style={s.btnMain}>✦ Create Account</button>
        </form>
        <p style={s.linkRow}>
          Already have an account?{" "}
          <span style={s.link} onClick={() => setPage("login")}>Login here</span>
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LOGIN PAGE
═══════════════════════════════════════════ */
function Login({ setPage, setStudent }) {
  const [form, setForm]     = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    const errs = validateLogin({ ...form, [name]: value });
    setErrors(prev => ({ ...prev, [name]: errs[name] || "" }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validateLogin(form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    const found = getStudents().find(
      s => s.email === form.email && s.password === form.password
    );
    if (!found) { setErrors({ password: "Invalid email or password" }); return; }
    saveSession(found);
    setStudent(found);
    alert("Login Successful! Welcome " + found.name);
    setForm({ email: "", password: "" });
    setPage("dashboard");
  }

  const s = getStyles();

  return (
    <div style={s.container}>
      <div style={s.crown}>
        <h1 style={s.crownTitle}>✦ Student Portal ✦</h1>
        <div style={s.crownLine}></div>
      </div>
      <div style={s.card}>
        <div style={s.goldBar}></div>
        <div style={s.cardHeader}>
          <div style={s.icon}>🔑</div>
          <h2 style={s.title}>Student Login</h2>
          <p style={s.subtitle}>Welcome back! Sign in to continue</p>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input type="email" name="email" placeholder="Enter your email"
              value={form.email} onChange={handleChange}
              style={{ ...s.input, ...(errors.email ? s.inputErr : {}) }} required />
            {errors.email && <p style={s.errorMsg}>⚠ {errors.email}</p>}
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input type="password" name="password" placeholder="Enter your password"
              value={form.password} onChange={handleChange}
              style={{ ...s.input, ...(errors.password ? s.inputErr : {}) }} required />
            {errors.password && <p style={s.errorMsg}>⚠ {errors.password}</p>}
          </div>
          <button type="submit" style={s.btnMain}>✦ Sign In</button>
        </form>
        <p style={s.linkRow}>
          Don't have an account?{" "}
          <span style={s.link} onClick={() => setPage("signup")}>Sign up free</span>
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════ */
function Dashboard({ student, logout }) {
  const initials = student.name.split(" ").map(x => x[0]).join("").toUpperCase().slice(0, 2);
  const s = getStyles();

  return (
    <div style={s.container}>
      <div style={s.crown}>
        <h1 style={s.crownTitle}>✦ Student Portal ✦</h1>
        <div style={s.crownLine}></div>
      </div>
      <div style={s.card}>
        <div style={s.goldBar}></div>
        <div style={s.cardHeader}>
          <div style={s.avatar}>{initials}</div>
          <div style={s.badge}>✦ Welcome back!</div>
          <h2 style={s.title}>{student.name}</h2>
          <p style={s.subtitle}>Student Portal · Logged In</p>
        </div>
        <div style={s.divider}></div>
        <div style={s.infoGrid}>
          <div style={s.infoCard}>
            <p style={s.infoLabel}>Roll Number</p>
            <p style={s.infoValue}>{student.roll}</p>
          </div>
          <div style={s.infoCard}>
            <p style={s.infoLabel}>Course</p>
            <p style={s.infoValue}>{student.course}</p>
          </div>
          <div style={{ ...s.infoCard, gridColumn: "1 / -1" }}>
            <p style={s.infoLabel}>Email Address</p>
            <p style={s.infoValue}>{student.email}</p>
          </div>
        </div>
        <button onClick={logout} style={s.btnLogout}>⟵ Logout</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════ */
export default function App() {
  const [page, setPage]       = useState("signup");
  const [student, setStudent] = useState(null);

  useEffect(() => {
    const session = getSession();
    if (session) { setStudent(session); setPage("dashboard"); }
  }, []);

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `* { box-sizing: border-box; margin: 0; padding: 0; } body { font-family: Arial, sans-serif; background: #FFF8E1; min-height: 100vh; } button { transition: all 0.2s; } button:hover { opacity: 0.92; transform: translateY(-1px); }`;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  function logout() {
    clearSession();
    setStudent(null);
    setPage("login");
  }

  if (page === "signup")    return <Signup setPage={setPage} />;
  if (page === "login")     return <Login setPage={setPage} setStudent={setStudent} />;
  return <Dashboard student={student} logout={logout} />;
}

/* ═══════════════════════════════════════════
   STYLES — Cream & Gold Theme
═══════════════════════════════════════════ */
function getStyles() {
  return {
    container: {
      display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "center",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #FFFDF5 0%, #FFF8E1 50%, #FFFAED 100%)",
      padding: "32px 16px",
    },
    /* ── Bigger "Student Portal" title ── */
    crown: { textAlign: "center", marginBottom: "28px" },
    crownTitle: {
      fontSize: "28px", fontWeight: "700",
      letterSpacing: "3px", color: "#B8860B",
    },
    crownLine: {
      width: "60px", height: "2px",
      background: "linear-gradient(90deg, transparent, #C9A84C, transparent)",
      margin: "8px auto 0",
    },
    card: {
      width: "100%", maxWidth: "420px",
      background: "#FFFDF5",
      border: "1.5px solid #C9A84C",
      borderRadius: "16px",
      padding: "32px 28px 28px",
      boxShadow: "0 8px 40px rgba(184,134,11,0.28)",
      position: "relative", overflow: "hidden",
    },
    goldBar: {
      position: "absolute", top: 0, left: 0, right: 0, height: "4px",
      background: "linear-gradient(90deg, #B8860B, #F0C040, #B8860B)",
    },
    cardHeader: { textAlign: "center", marginBottom: "24px" },
    icon: {
      width: "56px", height: "56px",
      background: "linear-gradient(135deg, #F0C040, #B8860B)",
      borderRadius: "50%",
      display: "flex", alignItems: "center", justifyContent: "center",
      margin: "0 auto 12px", fontSize: "24px",
      boxShadow: "0 4px 12px rgba(184,134,11,0.35)",
    },
    avatar: {
      width: "72px", height: "72px",
      background: "linear-gradient(135deg, #F0C040, #B8860B)",
      borderRadius: "50%",
      display: "flex", alignItems: "center", justifyContent: "center",
      margin: "0 auto 12px",
      fontSize: "28px", fontWeight: "700", color: "#FFFDF5",
      boxShadow: "0 4px 16px rgba(184,134,11,0.4)",
    },
    badge: {
      display: "inline-flex",
      background: "#FAE79F", color: "#B8860B",
      border: "1px solid #C9A84C",
      borderRadius: "50px", padding: "4px 14px",
      fontSize: "12px", fontWeight: "600", marginBottom: "8px",
    },
    title:    { fontSize: "22px", fontWeight: "700", color: "#3B2A00", marginBottom: "2px" },
    subtitle: { fontSize: "13px", color: "#9A7435" },
    field:    { marginBottom: "16px" },
    label: {
      display: "block", fontSize: "12px", fontWeight: "600",
      color: "#6B4F12", marginBottom: "5px",
      letterSpacing: "0.5px", textTransform: "uppercase",
    },
    input: {
      width: "100%", padding: "11px 14px",
      border: "1.5px solid #C9A84C", borderRadius: "8px",
      background: "#FFF8E1", fontSize: "14px", color: "#3B2A00", outline: "none",
    },
    inputErr: { borderColor: "#c0392b", background: "#fff5f5" },
    inputOk:  { borderColor: "#27ae60", background: "#f5fff8" },
    errorMsg: { fontSize: "11px", color: "#c0392b", marginTop: "4px" },
    btnMain: {
      width: "100%", padding: "13px",
      background: "linear-gradient(135deg, #B8860B, #D4A017, #B8860B)",
      color: "#FFFDF5", fontSize: "15px", fontWeight: "700",
      border: "none", borderRadius: "10px", cursor: "pointer",
      letterSpacing: "1px", textTransform: "uppercase",
      boxShadow: "0 4px 16px rgba(184,134,11,0.4)", marginTop: "8px",
    },
    btnLogout: {
      width: "100%", padding: "11px", background: "transparent",
      color: "#6B4F12", fontSize: "13px", fontWeight: "600",
      border: "1.5px solid #C9A84C", borderRadius: "10px", cursor: "pointer",
    },
    linkRow: { textAlign: "center", marginTop: "14px", fontSize: "13px", color: "#9A7435" },
    link:    { color: "#B8860B", fontWeight: "700", cursor: "pointer" },
    divider: { height: "1px", background: "#FAE79F", margin: "20px 0" },
    infoGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" },
    infoCard: {
      background: "#FFF8E1", border: "1.5px solid #FAE79F",
      borderRadius: "10px", padding: "12px",
    },
    infoLabel: { fontSize: "11px", fontWeight: "600", color: "#9A7435", textTransform: "uppercase", marginBottom: "4px" },
    infoValue: { fontSize: "14px", fontWeight: "600", color: "#3B2A00" },
  };
}