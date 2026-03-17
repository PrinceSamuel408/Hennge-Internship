import { useState } from "react";

const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOlsicHJpbmNlc2FtdWVsNDA4QGdtYWlsLmNvbSJdLCJpc3MiOiJoZW5uZ2UtYWRtaXNzaW9uLWNoYWxsZW5nZSIsInN1YiI6ImNoYWxsZW5nZSJ9._dIchPHFbmzl1y95Hz_Ux4LlEiM84jXWfsFgrGEHaTY";
const API = "https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup";

function getPasswordErrors(p) {
  if (!p) return [];
  const e = [];
  if (p.length < 10) e.push("Password must be at least 10 characters long");
  if (p.length > 24) e.push("Password must be at most 24 characters long");
  if (/\s/.test(p)) e.push("Password cannot contain spaces");
  if (!/[0-9]/.test(p)) e.push("Password must contain at least one number");
  if (!/[A-Z]/.test(p)) e.push("Password must contain at least one uppercase letter");
  if (!/[a-z]/.test(p)) e.push("Password must contain at least one lowercase letter");
  return e;
}

function FocusInput({ id, type, value, onChange, ariaInvalid, placeholder }) {
  const [focused, setFocused] = useState(false);
  const invalid = ariaInvalid === "true";
  return (
    <input
      id={id}
      name={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      aria-invalid={ariaInvalid}
      style={{
        width: "100%",
        height: "46px",
        background: focused ? "rgba(139,92,246,0.06)" : "#0f0f1a",
        border: `1px solid ${invalid ? "rgba(244,63,94,0.55)" : focused ? "rgba(139,92,246,0.55)" : "rgba(255,255,255,0.08)"}`,
        borderRadius: "10px",
        padding: "0 14px",
        fontFamily: "monospace",
        fontSize: "13px",
        color: "#ede9fe",
        outline: "none",
        boxShadow: invalid
          ? "0 0 0 3px rgba(244,63,94,0.1)"
          : focused
          ? "0 0 0 3px rgba(139,92,246,0.12)"
          : "none",
        transition: "all .18s ease",
      }}
    />
  );
}

function CreateUserForm({ setUserWasCreated }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wasSubmitAttempted, setWasSubmitAttempted] = useState(false);

  const passwordErrors = getPasswordErrors(password);
  const isFormInvalid = username.trim() === "" || passwordErrors.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setWasSubmitAttempted(true);
    if (isFormInvalid || isSubmitting) return;
    setApiError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) { setUserWasCreated(true); return; }
      if (res.status === 401 || res.status === 403) {
        setApiError("Not authenticated to access this resource.");
        return;
      }
      if (res.status === 500) {
        const d = await res.json().catch(() => null);
        if (d?.errors?.includes("not_allowed"))
          setApiError("Sorry, the entered password is not allowed, please try a different one.");
        else
          setApiError("Something went wrong, please try again.");
        return;
      }
      setApiError("Something went wrong, please try again.");
    } catch {
      setApiError("Something went wrong, please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0c0c14",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "monospace",
    }}>
      <div style={{
        width: "400px",
        background: "#13131e",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: "20px",
        padding: "36px",
        position: "relative",
        boxShadow: "0 20px 50px rgba(0,0,0,.5), 0 40px 80px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,0.05)",
      }}>
        {/* Top accent line */}
        <div style={{ position: "absolute", top: 0, left: "40px", right: "40px", height: "1px", background: "linear-gradient(90deg,transparent,#8b5cf6,transparent)" }} />
        {/* Corner accent */}
        <div style={{ position: "absolute", top: "-1px", right: "-1px", width: "56px", height: "56px", borderTop: "1px solid rgba(139,92,246,0.4)", borderRight: "1px solid rgba(139,92,246,0.4)", borderRadius: "0 20px 0 0", pointerEvents: "none" }} />

        {/* Header */}
        <div style={{ marginBottom: "28px" }}>
          <div style={{ fontSize: "10px", letterSpacing: ".18em", color: "#a78bfa", textTransform: "uppercase", marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ display: "inline-block", width: "14px", height: "1px", background: "#a78bfa" }} />
            Account Setup
          </div>
          <div style={{ fontSize: "26px", fontWeight: 800, color: "#f5f3ff", letterSpacing: "-0.02em", lineHeight: 1.1 }}>
            Create<br /><span style={{ color: "#a78bfa" }}>User</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <div style={{ marginBottom: "18px" }}>
            <label htmlFor="username" style={{ display: "block", fontSize: "10px", fontWeight: 500, letterSpacing: ".1em", textTransform: "uppercase", color: "#6b6880", marginBottom: "7px" }}>
              Username
            </label>
            <FocusInput
              id="username" type="text" value={username}
              onChange={(e) => setUsername(e.target.value)}
              ariaInvalid={wasSubmitAttempted && username.trim() === "" ? "true" : "false"}
              placeholder="Enter username"
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: "4px" }}>
            <label htmlFor="password" style={{ display: "block", fontSize: "10px", fontWeight: 500, letterSpacing: ".1em", textTransform: "uppercase", color: "#6b6880", marginBottom: "7px" }}>
              Password
            </label>
            <FocusInput
              id="password" type="password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              ariaInvalid={passwordErrors.length > 0 ? "true" : "false"}
              placeholder="Enter password"
            />

            {/* Validation errors */}
            {passwordErrors.length > 0 && (
              <ul style={{ marginTop: "10px", padding: "12px 14px", background: "rgba(244,63,94,0.05)", border: "1px solid rgba(244,63,94,0.18)", borderRadius: "10px", listStyle: "none", boxShadow: "0 4px 16px rgba(244,63,94,0.08)" }}>
                <div style={{ fontSize: "9px", fontWeight: 500, letterSpacing: ".14em", textTransform: "uppercase", color: "rgba(244,63,94,0.55)", marginBottom: "7px" }}>Requirements</div>
                {passwordErrors.map((err) => (
                  <li key={err} style={{ fontSize: "12px", color: "rgba(244,63,94,0.85)", padding: "2px 0 2px 14px", position: "relative", lineHeight: 1.5 }}>
                    <span style={{ position: "absolute", left: 0, color: "#f43f5e", fontWeight: 700, fontSize: "13px", lineHeight: "1.2" }}>×</span>
                    {err}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* API error */}
          {apiError && (
            <div style={{ margin: "14px 0", padding: "11px 14px", background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: "10px", fontSize: "12px", color: "#f43f5e", display: "flex", alignItems: "center", gap: "9px" }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", minWidth: "18px", height: "18px", borderRadius: "50%", background: "rgba(244,63,94,0.2)", border: "1px solid rgba(244,63,94,0.3)", fontSize: "10px", fontWeight: 700, flexShrink: 0 }}>!</span>
              {apiError}
            </div>
          )}

          {/* Submit */}
          <div style={{ marginTop: "24px" }}>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: "100%", height: "50px",
                background: isSubmitting ? "rgba(139,92,246,0.5)" : "#8b5cf6",
                border: "none", borderRadius: "12px",
                fontSize: "14px", fontWeight: 700,
                color: "white", letterSpacing: ".03em",
                cursor: isSubmitting ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "9px",
                boxShadow: "0 2px 0 rgba(0,0,0,.3),0 4px 0 rgba(0,0,0,.2),0 8px 20px rgba(139,92,246,0.28),inset 0 1px 0 rgba(255,255,255,0.18)",
                transition: "all .15s ease",
              }}
            >
              {isSubmitting && (
                <span style={{ width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin .7s linear infinite", flexShrink: 0 }} />
              )}
              {isSubmitting ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>

        <div style={{ marginTop: "20px", textAlign: "center", fontSize: "10px", letterSpacing: ".1em", color: "#2e2c3f", textTransform: "uppercase" }}>
          Secured · HENNGE Challenge
        </div>
      </div>
    </div>
  );
}

function App() {
  const [userWasCreated, setUserWasCreated] = useState(false);

  if (userWasCreated) {
    return (
      <div style={{ minHeight: "100vh", background: "#0c0c14", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "400px", background: "#13131e", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", padding: "48px 36px", boxShadow: "0 20px 50px rgba(0,0,0,.5)", position: "relative" }}>
          <div style={{ position: "absolute", top: 0, left: "40px", right: "40px", height: "1px", background: "linear-gradient(90deg,transparent,#10b981,transparent)" }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
            <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", color: "#10b981", boxShadow: "0 0 0 8px rgba(16,185,129,0.05)" }}>✓</div>
            <div style={{ fontSize: "20px", fontWeight: 800, color: "#10b981", letterSpacing: "-0.02em" }}>User Created</div>
            <div style={{ fontSize: "12px", color: "#6b6880", textAlign: "center", lineHeight: 1.6, fontFamily: "monospace" }}>Your account has been successfully created.</div>
          </div>
        </div>
      </div>
    );
  }

  return <CreateUserForm setUserWasCreated={setUserWasCreated} />;
}

export default App;
