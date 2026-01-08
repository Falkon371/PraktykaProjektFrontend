import React, { useEffect, useState } from "react";
import {  
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Stack,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from "@mui/material";
import axios from "axios";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useTheme } from '@mui/material/styles';

const NewItem = ({ field, handleChange, removeItem, role }) => {

  const calcKwotaaPremii = (procent, koszt) => {
  if (koszt === 0) return 0;

  const rzeczywistyProcent = parseFloat(procent) === 0 ? 100 : parseFloat(procent);

  return ((rzeczywistyProcent / 100) * koszt).toFixed(2);
};

  const kwota = calcKwotaaPremii(field.map(item => parseFloat(item.value)), field.map(item => parseFloat(item.valueKoszt)));

  return (
    <Stack spacing={2} mt={2}>
      {field.map((item, index) => (
        <Paper key={index} elevation={3} sx={{ p: 2 }}>
          <Stack direction="row" spacing={2} alignItems="center" >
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
              sx={{ maxWidth: 150 }}
              label={`Koszt usługi ${index + 1}`}
              value={item.valueKoszt}
              onChange={(e) => handleChange(index, "valueKoszt", e.target.value)}
              //InputProps={{ readOnly: role === "user" }}
            />

            <TextField
              variant="outlined"
              type="number"
              sx={{ maxWidth: 150 }}
              label={`Procent premii z usługi ${index + 1}`}
              value={item.value}
              onChange={(e) => handleChange(index, "value", e.target.value)}
              //InputProps={{ readOnly: role === "user" }}
            />

            <FormControl sx={{ width: 400}}>
              <InputLabel id={`select-label-${index}`}>Typ</InputLabel>
              <Select
                labelId={`select-label-${index}`}
                
                value={item.typ || ""}
                label="Typ"
                onChange={(e) => handleChange(index, "typ", e.target.value)}
              >
                <MenuItem value="A">Pr. wprowadzający</MenuItem>
                <MenuItem value="B">Pr. wykonujący</MenuItem>
              </Select>
            </FormControl>

            <TextField
              variant="outlined"
              type="number"
              sx={{ maxWidth: 150 }}
              label={`Kwota premii ${index + 1}`}
              value={calcKwotaaPremii(item.value, item.valueKoszt)}
              InputProps={{
                readOnly: true,
              }}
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

const PremieCz2 = () => {
  const [data, setData] = useState([]);
  const [proc, setProc ] = useState([{name: "", proc: ""}]);
  const [selected, setSelected] = useState("");
  const [obecnyEmail, setObecnyEmail] = useState("");
  const [mapa, setMapa] = useState(new Map());
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [miesiacDane, setMiesiacDane] = useState();
  const [setYear, setCurrentYear] = useState(new Date().getFullYear)

  const theme = useTheme();

  useEffect(() => {
      const handleRoleChange = () => {
        setRole(localStorage.getItem("role"));
      };
  
      window.addEventListener("roleChange", handleRoleChange);
      return () => window.removeEventListener("roleChange", handleRoleChange);
    }, []);

  const [field, setField] = useState(() => {
    const stored = localStorage.getItem("nowePremie");
    return stored ? JSON.parse(stored) : [{ name: "", value: "", valueKoszt: "", typ: "" }];
  });

const sendData = () => {
  const isValid = field.every(
    (item) =>
      item.name.trim() !== "" &&
      item.value !== "" &&
      !isNaN(item.value) &&
      item.valueKoszt !== "" &&
      !isNaN(item.valueKoszt) &&
      item.typ !== ""
  );

  if (!isValid) {
    console.error("Wszystkie pola muszą być wypełnione poprawnie.");
    return;
  }

  axios
        .post("http://localhost:8081/pracownicy/miesiacDane", { month: currentMonth })
        .then((res) => {
          setMiesiacDane(res.data);
          console.log("Zaktualizowane dane miesiąca:", res.data);
        })
        .catch((error) => {
          console.error("Błąd przy pobieraniu danych miesiąca:", error);
        });

  axios
    .post("http://localhost:8081/pracownicy/input", field)
    .then((response) => {
      console.log("Dane zostały wysłane pomyślnie:", response.data);

  axios
    .get("http://localhost:8081/pracownicy/idkMan")
    .then((res) => {
      console.log("Zaktualizowane dane:", res.data);
      setData(res.data);
    })
    .catch((err) => {
      console.error("Błąd przy ponownym pobieraniu danych:", err);
    });
    })
    .catch((error) => {
      console.error("Wystąpił błąd podczas wysyłania danych:", error);
    });

  console.log("Wysłane dane:", field);
  };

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
  

  console.log(field);

  useEffect(() => {
    axios
      .get("http://localhost:8081/pracownicy/idkMan")
      .then((response) => {
        console.log("Odpowiedź z serwera:", response.data);
        setData(response.data);
      })
      .catch((error) => {
        console.error("Wystąpił błąd podczas pobierania danych:", error);
      });
  }, []);

  const handleChange = (index, key, value) => {
    const updFields = [...field];
    updFields[index][key] = value;
    setField(updFields);
  }

  const calcPerc = (val, valKoszt) => {
      if(valKoszt === 0) {
        return 0;
      }else{
        return ((val / valKoszt) * 100).toFixed(2);
      }
    }
  
    useEffect(() => {
      const procField = field.map((item) => {
        const val = parseFloat(item.value);
        const koszt = parseFloat(item.valueKoszt);
        const proc = calcPerc(val, koszt);
        return { name: item.name, proc }
      })
      setProc(procField);
    }, [field]);

  const addItem = () => {
    setField([...field, { name: "", value: "", valueKoszt: "", typ: "" }]);
  };

  const removeItem = (indexRemove) => {
    if(role === "admin"){
      setField(field.filter((_, index) => index !== indexRemove))
    }
  }

  useEffect(() => {
    setSelected(localStorage.getItem("pozwoleniaUsługi"));
    setObecnyEmail(localStorage.getItem("email"));
    localStorage.setItem("nowePremie", JSON.stringify(field));
  }, [field]);

  const labels = Object.keys(data);           
  const values = Object.values(data); 

  const months = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
  ];

    console.log("Dane dla miesiąca:", { month: currentMonth });

  const handlePrevMonth = () => {
    setCurrentMonth((prev) => (prev === 0 ? 11 : prev - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => (prev === 11 ? 0 : prev + 1));
  }

  return (
    <Box sx={{maxWidth: 1000, mx: "auto", p: 2, mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Premie
      </Typography>

      <Typography variant="subtitle1" gutterBottom>
        Warunki obliczania premii
      </Typography>

      <NewItem field={field} handleChange={handleChange} removeItem={removeItem} role={role}/>

      <Stack direction="row" spacing={2} mt={2}>
        <Button variant="contained" color="primary" onClick={addItem}>
          +
        </Button>

        <Button variant="contained" color="primary" onClick={sendData}>
          Wyślij dane
        </Button>

      </Stack>

      <Divider sx={{ my: 4 }} />

      <Box sx={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 2,
        marginBottom: 4,
      }}>
        
          <Button sx={{
          backgroundColor: '#8FCFD1',
          color: 'white',
          minWidth: '40px',
          height: '40px',
          borderRadius: '50%',
          boxShadow: 2,
          '&:hover': {
            backgroundColor: '#75b5b7',
          },
        }} onClick={handlePrevMonth}><ArrowBackIcon/></Button>
          <Typography  variant="h6"
        sx={{
          width: '100px', 
          textAlign: 'center',
          fontWeight: 'bold',
          color: theme.palette.text.primary,
        }}>
            {months[currentMonth]}
          </Typography>

          <Button sx={{
          backgroundColor: '#8FCFD1',
          color: 'white',
          minWidth: '40px',
          height: '40px',
          borderRadius: '50%',
          boxShadow: 2,
          '&:hover': {
            backgroundColor: '#75b5b7',
          },
        }} onClick={handleNextMonth}> <ArrowForwardIcon/></Button>
        
      </Box>

    <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Box>
        <Paper elevation={3} sx={{ padding: 3, borderRadius: 3 }}>
              <Typography variant="h5" gutterBottom>
                Obliczone premie rejestratorów
              </Typography>
              {mapa.has(obecnyEmail) &&
                  Array.isArray(mapa.get(obecnyEmail)) &&
                  Object.entries(data)
                    .filter(([name]) => mapa.get(obecnyEmail).includes(name))
                    .map(([name, value]) => (
                      <Typography key={name}>
                        <strong>{name}:</strong> {value.toFixed(2)} zł
                      </Typography>
                    ))}

            </Paper>
      </Box>

    </Box>
  
    </Box>
  );
};

export default PremieCz2;
