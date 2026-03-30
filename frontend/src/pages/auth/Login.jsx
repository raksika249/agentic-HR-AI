import { useState } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Paper,
  Box,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import Loader from "../../components/common/Loader";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await loginUser({ email, password });

      // Expected backend response:
      // {
      //   success: true,
      //   role: "HR" | "Manager" | "Employee",
      //   token: "JWT_TOKEN",
      //   firstLogin: true/false
      // }

      const { role, token, isFirstLogin } = response.data;

    if (!token) {
    setError("Login failed");
    return;
    }

      // Save token + role in context
      login(token, role);

      // Role-based redirection
      if (role === "HR") {
        navigate("/hr-dashboard");
      } else if (role === "Manager") {
        navigate("/manager-dashboard");
      } else if (role === "Employee") {
        if (isFirstLogin) {
          navigate("/employee-first-login");
        } else {
          navigate("/employee-dashboard");
        }
      } else {
        setError("Invalid role received from server");
      }

    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={4} sx={{ padding: 4, marginTop: 10 }}>
        <Typography variant="h5" align="center" gutterBottom>
          LOGIN
        </Typography>

        <Box component="form" onSubmit={handleLogin}>
          <TextField
            label="Email"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ marginTop: 2 }}
            disabled={loading}
          >
            {loading ? <Loader /> : "LOGIN"}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}