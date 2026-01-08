import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  Grid, 
  Paper,
  Select,
  MenuItem,
  ListItemText,
} from "@mui/material";
import axios from "axios";
import Autocomplete from '@mui/material/Autocomplete';

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [userScores, setUserScores] = useState({});
  const [selectedEmails, setSelectedEmails] = useState({});
  const [selectedService, setSelectedService] = useState({});
  const [unikRej, setUnikRej] = useState([]);
  const [unikRejPracownik, setUnikRejPracownik] = useState([]);

  useEffect(() => {
    fetchUsers();
    fetchUserScores();
    fetchUnikRej();
  }, []);

  

  const fetchUsers = () => {
    axios.get("http://localhost:8081/auth/users")
      .then((response) => {
        setUsers(response.data);
      })
      .catch((error) => {
        console.error("Błąd podczas pobierania użytkowników:", error);
      });
  };

  const fetchUnikRej = () => {
    axios.get("http://localhost:8081/patients/unikRej")
      .then((response) => {
        setUnikRej(response.data);
      })
      .catch((error) => {
        console.error("Błąd podczas pobierania unikalnych rejestracji:", error);
      });

      axios.get("http://localhost:8081/pracownicy/unikRej")
      .then((response) => {
        setUnikRejPracownik(response.data);
      })
      .catch((error) => {
        console.error("Błąd podczas pobierania unikalnych rejestracji pracowników:", error);
      })
  }

  console.log(selectedService)

  const fetchUserScores = () => {
    const scoresFromStorage = localStorage.getItem("premie");
    try {
      const parsedScores = scoresFromStorage ? JSON.parse(scoresFromStorage) : {};
      setUserScores(parsedScores);
    } catch (error) {
      console.error("Błąd podczas parsowania danych z localStorage:", error);
    }
  };

  const saveData = () => {
    localStorage.setItem("pozwolenia", JSON.stringify(selectedEmails));
    localStorage.setItem("pozwoleniaUsługi", JSON.stringify(selectedService));
  };

  console.log("Selected Emails:", selectedEmails);
  console.log("Selected Service:", selectedService);

  const selectAllRej = (emails) => {
   setSelectedEmails((prev) => ({
      ...prev,
      [emails]: unikRej,
    })); 
  }

  const selectAllUslugi = (emails) =>{
    setSelectedService((prev) => ({
      ...prev,
      [emails]: unikRejPracownik
    }))
  }

  const handleChange = (email, value) => {
    setSelectedService((prev) => ({
        ...prev,
        [email]: value,
    }))
  }

  const handleChangeRej = (email, value) => {
    setSelectedEmails((prev) => ({
      ...prev,
      [email]: value,
    }))
  }

  return (
    <Box p={3}>
      <Typography variant="h3">Panel Administratora</Typography>
      <Typography variant="h5" mt={2}>Wybierz czyje premię będzie widzieć użytkownik</Typography>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 2,
          mt: 3,
        }}
      >
        <Paper elevation={3} sx={{ padding: 3, borderRadius: 3, width: "33%" }}>
          <Typography variant="h5" gutterBottom>User</Typography>
          {users.map((user) => (
            <FormControlLabel sx={{ display: "flex", alignItems: "center" }}
              key={user.email}
              control={
                <Checkbox
                  checked={selectedEmails?.hasOwnProperty(user.email)}
                  onChange={(e) => {
                    const updatedEmails = { ...selectedEmails };
                    const updatedService = { ...selectedService };
                    if (e.target.checked) {
                      updatedEmails[user.email] = [];
                      updatedService[user.email] = [];
                    } else {
                      delete updatedEmails[user.email];
                      delete updatedService[user.email];
                    }
                    setSelectedEmails(updatedEmails);
                    setSelectedService(updatedService);
                  }}
                />
              }
              label={user.email}
            />
          ))}
        </Paper>

        <Paper elevation={3} sx={{ padding: 3, borderRadius: 3, width: "33%" }}>
          <Typography variant="h5" gutterBottom>Uprawnienia Deklaracje</Typography>
          {Object.keys(selectedEmails).map((email) => (
            <Box key={email} mt={2}>
                <Autocomplete 
                multiple
                options={unikRej}
                value={selectedEmails[email] || []}
                sx={{ width: "100%" }}
                renderInput={(params) => <TextField {...params} label="User" />}
                onChange={(_, value) => handleChangeRej(email, value)}
                />
                <Button variant="outlined" onClick={() => selectAllRej(email)} sx={{ marginLeft: 1 }}>
                  all
                </Button>
            </Box>
            
          ))}
        </Paper>

        <Paper elevation={3} sx={{ padding: 3, borderRadius: 3, width: "33%" }}>
          <Typography variant="h5" gutterBottom>Uprawnienia Usługi</Typography>
          {Object.keys(selectedEmails).map((email) => (
            <Box key={email} mt={2}>
                <Autocomplete 
                multiple
                options={unikRejPracownik}
                value={selectedService[email] || []}
                sx={{ width: "100%" }}
                renderInput={(params) => <TextField {...params} label="User" />}
                onChange={(_, value) => handleChange(email, value)}
                />
                <Button variant="outlined" onClick={() => selectAllUslugi(email)} sx={{ marginLeft: 1 }}>
                all
          </Button>
            </Box>
          ))}
          
        </Paper>
        
      </Box>

      <Box mt={3}>
        <Button variant="contained" color="primary" onClick={saveData}>
          Zapisz dane
        </Button>
      </Box>
    </Box>
  );
}

export default AdminPanel;
