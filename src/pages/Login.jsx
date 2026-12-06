import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { login } from "../services/authService"
export default function Login(){
    const navigate = useNavigate()
    const [email,setEmail] = useState("")
    const [senha,setSenha] = useState("")
    const [erro,setErro] = useState("")
    const [enviando,setEnviando] = useState(false)
    async function entrar(evento){
        evento.preventDefault()
        setErro("")
        setEnviando(true)
        try{
            await login({email,senha})
            navigate("/dashboard")
        }catch(error){
            setErro(error.message)
        }finally{
            setEnviando(false)
        }
    }
    return(
        <section className="form-box">
            <h1>Entrar no ifPlay</h1>
            <form onSubmit={entrar}>
                <label>E-mail</label>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
                <label>Senha</label>
                <input type="password" value={senha} onChange={e=>setSenha(e.target.value)} required/>
                {erro && <p className="erro">{erro}</p>}
                <button className="botao" type="submit" disabled={enviando}>{enviando ? "Entrando..." : "Entrar"}</button>
            </form>
            <p><Link to="/recuperar-senha">Esqueci minha senha</Link></p>
            <p>Não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
        </section>
    )
}