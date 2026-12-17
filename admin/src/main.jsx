import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import AdminContextProvider from './context/AdminContext.jsx'
import AppContextProvider from './context/AppContext.jsx'
import TutorContextProvider from './context/TutorContext.jsx'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <AdminContextProvider>
                <TutorContextProvider>
                    <AppContextProvider>
                        <App />
                    </AppContextProvider>
                </TutorContextProvider>
            </AdminContextProvider>
        </BrowserRouter>
    </StrictMode>,
)