import { Navigate, Outlet } from "react-router-dom"
import { autenticado } from "../services/authService"
export default function RotaProtegida(){
    return autenticado() ? <Outlet/> : <Navigate to="/login" replace/>
}