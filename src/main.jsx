import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import GraviiTVGrid from './GraviiTVGrid'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <GraviiTVGrid />
    </StrictMode>,
)
