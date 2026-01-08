import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Stack,
  Divider,
  Grid
} from "@mui/material";
import axios from "axios";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useTheme } from '@mui/material/styles';
import "react-datepicker/dist/react-datepicker.css";

const NewItem = ({ field, handleChange, removeItem, role }) => {
  return (
    <Stack spacing={2} mt={2}>
      {field.map((item, index) => (
        <Paper key={index} elevation={3} sx={{ p: 2 }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              variant="outlined"
              fullWidth
              label={`Warunek ${index + 1}`}
              value={item.name}
              onChange={(e) => handleChange(index, "name", e.target.value)}
              //InputProps={{ readOnly: role === "user" }}
            />
            <TextField
              variant="outlined"
              type="number"
              fullWidth
              label={`Premia dla rejestratora ${index + 1}`}
              value={item.valueRes}
              onChange={(e) => handleChange(index, "valueRes", e.target.value)}
              //InputProps={{ readOnly: role === "user" }}

            />
            <Button
              variant="outlined"
              color="error"
              onClick={() => removeItem(index)}
            >
              Usuń
            </Button>
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
};

const Premie = () => {
  const [selected, setSelected] = useState("");
  const [obecnyEmail, setObecnyEmail] = useState("");
  const [mapa, setMapa] = useState(new Map());
  const [numbRejestrator, setNumRejestrator] = useState([]);
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());

  //const [selectedDate, setSelectedDate] = useState(new Date());

  const theme = useTheme();

  useEffect(() => {
    const handleRoleChange = () => {
      setRole(localStorage.getItem("role"));
    };

    window.addEventListener("roleChange", handleRoleChange);
    return () => window.removeEventListener("roleChange", handleRoleChange);
  }, []);

  const [field, setField] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("premie"));
      return Array.isArray(stored)
        ? stored
        : [{ name: "", valueRes: "" }];
    } catch (e) {
      return [{ name: "", valueRes: "" }];
    }
  });
  
  const months = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
];

  const [dane, setDane] = useState([]);
  const [miesiacDane, setMiesiacDane] = useState();

  console.log("Dane: ", dane);

  const handleChange = (index, key, value) => {
    const updFields = [...field];
    updFields[index][key] = value;
    setField(updFields);
  };

  const addItem = () => {
    setField([...field, { name: "", valueRes: "" }]);
  };

  const removeItem = (indexRemove) => {
    if(role === "admin"){
      setField(field.filter((_, index) => index !== indexRemove));
    }
  };

  const sendData = async () => {
    const isValidRes = field.every((item) => item.name && item.valueRes && !isNaN(item.valueRes));
    if (!isValidRes) {
      console.error("Wszystkie pola muszą być wypełnione poprawnie.");
      return;
    }

    const resFieldData = field.map(({ name, valueRes }) => ({ name: name.replace(/\s+/g, ""), value: valueRes }));

    console.log("Warunki",resFieldData)
    try {
    await axios.post(
      "http://localhost:8081/patients/inputRejestr",
      resFieldData
    );

    const ikResponse = await axios.get(
      "http://localhost:8081/patients/ikMan"
    );
    setDane({ ...ikResponse.data });

    const wtfResponse = await axios.get(
      "http://localhost:8081/patients/wtfMan"
    );
    setNumRejestrator(wtfResponse.data);

    } catch (error) {
      console.error(
        "Błąd:",
        error.response ? error.response.data : error.message
      );
    }
  
  };

  useEffect(() => {
    axios.post("http://localhost:8081/patients/miesiacDane", { month: currentMonth })
      .then((response) => {
        setMiesiacDane(response.data);
        console.log("Dane dla miesiąca:", response.data);
      })
      .catch((error) => {
        console.error("Błąd podczas pobierania danych dla miesiąca:", error.response ? error.response.data : error.message);
      });  
  }, [currentMonth]); 

  console.log("Numery rejestratorów: ", numbRejestrator);

  useEffect(() => {
    setSelected(localStorage.getItem("pozwolenia"));
    localStorage.setItem("premie", JSON.stringify(field));
    setObecnyEmail(localStorage.getItem("email"));

  }, [field]);

    useEffect(() => {
    if (selected) {
      try {
        const obj = JSON.parse(selected);
        const map = new Map(Object.entries(obj));
        setMapa(map)
        console.log("Pozwolenia: ", map);
        console.log("Obecny email: ", obecnyEmail);
      } catch (e) {
        console.error("Niepoprawny JSON w selected:", selected);
      }
    }
  }, [selected]);

  console.log("Months: ", {month: currentMonth})

  const handlePrevMonth = () => {
    setCurrentMonth((prev) => (prev === 0 ? 11 : prev - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => (prev === 11 ? 0 : prev + 1));
  }

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", p: 2, mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Premie
      </Typography>

      <Typography variant="subtitle1" gutterBottom>
        Warunki obliczania premii dla rejestratorów (muszą być oddzielone przecinkiem)
      </Typography>

      <NewItem field={field} handleChange={handleChange} removeItem={removeItem} role={role} />

      <Stack direction="row" spacing={2} mt={2}>
        <Button variant="contained" sx={{color: theme.palette.text.another}} onClick={addItem} >
          +
        </Button>

        <Button variant="contained" onClick={sendData} sx={{color: theme.palette.text.another}}>
          Wyślij dane
        </Button>
      </Stack>

      <Divider sx={{ my: 4 }} />

    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 2,
        marginBottom: 4,
      }}
    >
      
     <Button
        onClick={handlePrevMonth}
        sx={{
          backgroundColor: theme.palette.primary.main,
          color: 'white',
          minWidth: '40px',
          height: '40px',
          borderRadius: '50%',
          boxShadow: 2,
          '&:hover': {
            backgroundColor: '#75b5b7',
          },
        }}
      >
        <ArrowBackIcon />
      </Button>
      
      <Typography
        variant="h6"
        sx={{
          width: '100px', 
          textAlign: 'center',
          fontWeight: 'bold',
          color: theme.palette.text.primary,
        }}
      >
        {months[currentMonth]}
      </Typography>
      
      <Button
        onClick={handleNextMonth}
        sx={{
          backgroundColor: theme.palette.primary.main,
          color: 'white',
          minWidth: '40px',
          height: '40px',
          borderRadius: '50%',
          boxShadow: 2,
          '&:hover': {
            backgroundColor: '#75b5b7',
          },
        }}
      >
        <ArrowForwardIcon />
      </Button>
      </Box>

      <Box sx={{ padding: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12}>
            <Paper elevation={3} sx={{ padding: 3, borderRadius: 3 }}>
              <Typography variant="h5" gutterBottom>
                Obliczone premie rejestratorów
              </Typography>
              {mapa.has(obecnyEmail) &&
                  Array.isArray(mapa.get(obecnyEmail)) &&
                  Object.entries(dane)
                    .filter(([name]) => mapa.get(obecnyEmail).includes(name))
                    .map(([name, value]) => (
                      <Typography key={name}>
                        <strong>{name}:</strong> {value} zł
                      </Typography>
                    ))}

            </Paper>
          </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ padding: 3, borderRadius: 3 }}>
            <Typography variant="h5" gutterBottom>Liczby Rejestracji</Typography>
            {mapa.has(obecnyEmail) &&
                  Array.isArray(mapa.get(obecnyEmail)) &&
                  Object.entries(numbRejestrator)
                    .filter(([name]) => mapa.get(obecnyEmail).includes(name))
                    .map(([name, value]) => (
                      <Typography key={name}>
                        <strong>{name}:</strong> {value} 
                      </Typography>
                    ))}

          </Paper>
        </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default Premie;