import { createTheme } from "@mui/material/styles";

const designToken = (mode) => ({
    palette: {
        mode, 
        ...(mode === "light" ? {
            background: {
            default: '#ffffff',
            paper: '#f5f5f5',
          },
          text: {
            primary: '#222',
            another: '#fff'
          },
          primary: {
            main: '#6495ED',
          },
        }
      : {
          background: {
            default: '#222',
            paper: '#333',
          },
          text: {
            primary: '#fff',
            another: '#222'
          },
          primary: {
            main: '#FFD700',
          },
        })
    },
})

export default designToken;
