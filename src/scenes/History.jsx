import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Divider,
  Grid,
  Button,
  IconButton
} from "@mui/material";
import axios from "axios";
import { useTheme } from '@mui/material/styles';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

function History() {
  const theme = useTheme();
  const [groupedData, setGroupedData] = useState({});
  const [pracData, setPracData] = useState({});

  console.log("Grouped Data:", groupedData);

  useEffect(() => {
    Promise.all([
      axios.get("http://localhost:8081/patients/histpremie"),
      axios.get("http://localhost:8081/patients/histWarPremie")
    ])
      .then(([premieRes, warunkiRes]) => {
        const premieData = premieRes.data;
        const warunkiData = warunkiRes.data;
        const combined = [...premieData, ...warunkiData];

        const grouped = combined.reduce((acc, item) => {
          const fullTimestamp = item.czas;
          if (!acc[fullTimestamp]) {
            acc[fullTimestamp] = [];
          }
          acc[fullTimestamp].push(item);
          return acc;
        }, {});

        setGroupedData(grouped);
      })
      .catch((error) => {
        console.error("Błąd podczas pobierania danych:", error);
      });
  }, []);

    useEffect(() => {
    Promise.all([
      axios.get("http://localhost:8081/pracownicy/histpremie"),
      axios.get("http://localhost:8081/pracownicy/histWarPremie")
    ])
      .then(([premieRes, warunkiRes]) => {
        const premieData = premieRes.data;
        const warunkiData = warunkiRes.data;
        const combined = [...premieData, ...warunkiData];

        const grouped = combined.reduce((acc, item) => {
          const fullTimestamp = item.czas;
          if (!acc[fullTimestamp]) {
            acc[fullTimestamp] = [];
          }
          acc[fullTimestamp].push(item);
          return acc;
        }, {});

        setPracData(grouped);
      })
      .catch((error) => {
        console.error("Błąd podczas pobierania danych:", error);
      });
  }, []);

  const handleDelete = async(timestamp) => {
    try{
      await axios.delete(`http://localhost:8081/patients/deleteByTimestamp/${encodeURIComponent(timestamp)}`);
      const updatedData = { ...groupedData };
      delete updatedData[timestamp];
      setGroupedData(updatedData); 
    }catch (error) {
      console.error("Błąd podczas usuwania danych:", error);
    }
  }

    const handleDelete2 = async(timestamp) => {
    try{
      await axios.delete(`http://localhost:8081/pracownicy/deleteByTimestamp/${encodeURIComponent(timestamp)}`);
      const updatedData = { ...pracData };
      delete updatedData[timestamp];
      setPracData(updatedData); 
    }catch (error) {
      console.error("Błąd podczas usuwania danych:", error);
    }
  }

  console.log("Pracownicy Data:", pracData);

 return (
  <Box p={{ xs: 2, sm: 3, md: 4 }}>
    <Typography variant="h4" fontWeight="bold" gutterBottom>
      Historia premii pacjentów
    </Typography>

    <Grid container spacing={4}>
      {/* Pacjenci */}
      <Grid item xs={12} md={6}>
        {Object.entries(groupedData).map(([timestamp, items]) => (
          <Paper key={timestamp} elevation={4} sx={{ p: 2.5, borderRadius: 3 }}>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                  <Typography variant="h6" color="primary" fontWeight="bold">
                    Czas zapisu: {timestamp.substring(0, 10)}
                  </Typography>
                  <IconButton onClick={() => handleDelete(timestamp)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </AccordionSummary>

              <AccordionDetails>
                {items.map((item, index) => (
                  (item.premia || item.wartosc) && (
                    <Box key={index} sx={{ mb: 2 }}>
                      {item.premia && (
                        <Typography variant="body1">
                          <strong>Imię:</strong> {item.name} — <strong>{item.premia} zł</strong>
                        </Typography>
                      )}
                      {item.wartosc && (
                        <Typography variant="body2" color="text.secondary">
                          Warunek: {item.warunek} — {item.wartosc} zł
                        </Typography>
                      )}
                      {index < items.length - 1 && <Divider sx={{ mt: 1.5 }} />}
                    </Box>
                  )
                ))}
              </AccordionDetails>
            </Accordion>
          </Paper>
        ))}
      </Grid>

      {/* Pracownicy */}
      <Grid item xs={12} md={6}>
        {Object.entries(pracData).map(([timestamp, items]) => (
          <Paper key={timestamp} elevation={4} sx={{ p: 2.5, borderRadius: 3 }}>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                  <Typography variant="h6" color="primary" fontWeight="bold">
                    Czas zapisu: {timestamp.substring(0, 10)}
                  </Typography>
                  <IconButton onClick={() => handleDelete2(timestamp)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </AccordionSummary>

              <AccordionDetails>
                {items.map((item, index) => (
                  (item.premia || item.value) && (
                    <Box key={index} sx={{ mb: 2 }}>
                      {item.premia && (
                        <Typography variant="body1">
                          <strong>Imię:</strong> {item.imie} — <strong>{item.premia} zł</strong>
                        </Typography>
                      )}
                      {item.value && (
                        <Typography variant="body2" color="text.secondary">
                          Warunek: {item.name} — {item.value}% — {item.valueKoszt} zł — 
                          {item.typ.includes("A") ? " Pr. wprowadzający" : " Pr. wykonujący"}
                        </Typography>
                      )}
                      {index < items.length - 1 && <Divider sx={{ mt: 1.5 }} />}
                    </Box>
                  )
                ))}
              </AccordionDetails>
            </Accordion>
          </Paper>
        ))}
      </Grid>
    </Grid>
  </Box>
);
}

export default History;
