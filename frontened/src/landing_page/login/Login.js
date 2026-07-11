import React, { useState } from "react";
import axios from "axios";

function Login() {
  const [user, setUser] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:3000/login",
        user
      );

      console.log("Login Response:", res.data);

      // Save JWT Token
      localStorage.setItem("token", res.data.token);

      // Save User Details
      localStorage.setItem("user", JSON.stringify(res.data.user));

      console.log("Token Saved Successfully");

      // Redirect to Dashboard
      window.location.assign("http://localhost:3002");

    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.message || "Login Failed"
      );
    }
  };

  return (
    <div className="container mt-5">
      <div className="col-md-6 mx-auto">

        <h2 className="text-center mb-4">
          Login
        </h2>

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label>Email</label>

            <input
              type="email"
              name="email"
              className="form-control"
              value={user.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label>Password</label>

            <input
              type="password"
              name="password"
              className="form-control"
              value={user.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-success w-100"
          >
            Login
          </button>

        </form>

      </div>
    </div>
  );
}

export default Login;