import { useState } from "react";
import axios from "axios";

function App() {
  const [page, setPage] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);

  const baseURL = "http://localhost:5000";

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // REGISTER
  const register = async () => {
    try {
      const res = await axios.post(`${baseURL}/register`, form);
      alert(res.data.message);
      setPage("login");
    } catch (err) {
      alert(err.response?.data?.error || "Error");
    }
  };

  // LOGIN
  const login = async () => {
    try {
      const res = await axios.post(`${baseURL}/login`, form);
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      alert("Login successful");
    } catch (err) {
      alert(err.response?.data?.error || "Error");
    }
  };

  // GET PROFILE
  const getProfile = async () => {
    const res = await axios.get(`${baseURL}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setUser(res.data);
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  // DASHBOARD
  if (token) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Dashboard</h2>
        <button onClick={getProfile}>Load Profile</button>
        <button onClick={logout}>Logout</button>

        {user && (
          <div>
            <p><b>Name:</b> {user.name}</p>
            <p><b>Email:</b> {user.email}</p>
            <p><b>Balance:</b> ₦{user.balance || 0}</p>
          </div>
        )}
      </div>
    );
  }

  // LOGIN / REGISTER UI
  return (
    <div style={{ padding: 20 }}>
      <h2>{page === "login" ? "Login" : "Register"}</h2>

      {page === "register" && (
        <input
          name="name"
          placeholder="Name"
          onChange={handleChange}
        />
      )}
      <br />

      <input
        name="email"
        placeholder="Email"
        onChange={handleChange}
      />
      <br />

      <input
        name="password"
        type="password"
        placeholder="Password"
        onChange={handleChange}
      />
      <br /><br />

      {page === "login" ? (
        <>
          <button onClick={login}>Login</button>
          <p onClick={() => setPage("register")} style={{ cursor: "pointer" }}>
            Don't have an account? Register
          </p>
        </>
      ) : (
        <>
          <button onClick={register}>Register</button>
          <p onClick={() => setPage("login")} style={{ cursor: "pointer" }}>
            Already have an account? Login
          </p>
        </>
      )}
    </div>
  );
}

export default App;