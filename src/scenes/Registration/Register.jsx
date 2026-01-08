import {
  Box,
  Typography,
  TextField,
  Button,
  useTheme
} from "@mui/material";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Register() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [mess, setMess] = useState("");

  const [data, setData] = useState({
    email: "",
    password: "",
    name: "",
    userName: "",
  });

  const [error, setError] = useState({});

  const validateData = (name, value) => {
    switch (name) {
      case "email":
        if (
          !value.includes("@") ||
          !(
            value.endsWith(".com") ||
            value.endsWith(".pl") ||
            value.endsWith(".org")
          )
        )
          return "Email musi zawierać '@' oraz końcówkę .com/.pl/.org";
        break;
      case "password":
        if (value.length < 6)
          return "Hasło musi mieć co najmniej 6 znaków";
        break;
      case "name":
      case "userName":
        if (!value) return "To pole jest wymagane";
        break;
      default:
        return "";
    }
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));

    const errorMessage = validateData(name, value);

    setError((prev) => ({
      ...prev,
      [name]: errorMessage,
    }));
  };

  const validData = ({ email, password, name, userName }) => {
    if (
      !email.includes("@") ||
      !(
        email.endsWith(".com") ||
        email.endsWith(".pl") ||
        email.endsWith(".org")
      )
    )
      return false;
    if (password.length < 6) return false;
    if (!name) return false;
    if (!userName) return false;
    return true;
  };

  const sendData = () => {
    const isValid = validData(data);
    if (!isValid) {
      console.error("Wszystkie pola muszą być wypełnione poprawnie.");
      return;
    }

    axios
      .post("http://localhost:8081/auth/register", data)
      .then((response) => {
        console.log("Dane zostały wysłane pomyślnie", response.data);
        setMess(response.data)
      })
      .catch((error) => {
        if(error.response){
          setMess(error.data)
        }else{
          setMess("Błąd połączenia z serwerem")
        }
        console.error("Wystąpił błąd podczas wysyłania danych:", error);
      });
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      sx={{
        backgroundColor: theme.palette.background.default,
      }}
    >
      <Box
        sx={{
          width: "70%",
          padding: 4,
          borderRadius: 2,
          boxShadow: 3,
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Typography variant="h5" align="center" fontWeight="bold">
          Rejestracja
        </Typography>

        <TextField
          name="email"
          variant="outlined"
          fullWidth
          label="Wpisz e-mail"
          value={data.email}
          error={!!error.email}
          helperText={error.email}
          onChange={handleChange}
        />
        <TextField
          name="password"
          type="password"
          variant="outlined"
          fullWidth
          label="Wpisz hasło"
          value={data.password}
          error={!!error.password}
          helperText={error.password}
          onChange={handleChange}
        />
        <TextField
          name="name"
          variant="outlined"
          fullWidth
          label="Wpisz imię i nazwisko"
          value={data.name}
          error={!!error.name}
          helperText={error.name}
          onChange={handleChange}
        />
        <TextField
          name="userName"
          variant="outlined"
          fullWidth
          label="Wpisz nazwę użytkownika"
          value={data.userName}
          error={!!error.userName}
          helperText={error.userName}
          onChange={handleChange}
        />

        <Box display="flex" justifyContent="space-between" gap={2} mt={2}>
          <Link to="/login" style={{ textDecoration: "none", width: "100%" }}>
            <Button
              variant="outlined"
              sx={{
                width: "60%",
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                "&:hover": {
                  backgroundColor:
                    theme.palette.mode === "light"
                      ? "#f0f8ff"
                      : "#334a5e",
                },
              }}
            >
              Login
            </Button>
          </Link>

          <Button
            variant="contained"
            color="primary"
            onClick={sendData}
            fullWidth
            sx={{
              width: "60%",
              color: "#fff",
              backgroundColor: theme.palette.primary.main,
              "&:hover": {
                backgroundColor:
                  theme.palette.mode === "light"
                    ? "#75b5b7"
                    : "#5cacc4",
              },
            }}
          >
            Register
          </Button>
        </Box>
            {mess && (
            <Typography variant="body2" color="primary" align="center" sx={{ mt: 2 }}>
              {mess}
            </Typography>
          )}
      </Box>
    </Box>
  );
}

export default Register;
