import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { cadastro } from "../services/authService"
export default function Cadastro(){
    const navigate = useNavigate()
    const [nome,setNome] = useState("")
    const [email,setEmail] = useState("")
    const [senha,setSenha] = useState("")
    const [confirmarSenha,setConfirmarSenha] = useState("")
    const [erro,setErro] = useState("")
    const [enviando,setEnviando] = useState(false)
    async function cadastrar(evento){
        evento.preventDefault()
        setErro("")
        if(senha !== confirmarSenha){
            setErro("As senhas não conferem.")
            return
        }
        setEnviando(true)
        try{
            await cadastro({nome,email,senha})
            navigate("/login")
        }catch(error){
            setErro(error.message)
        }finally{
            setEnviando(false)
        }
    }
    return(
        <section className="form-box">
            <h1>Criar conta</h1>
            <form onSubmit={cadastrar}>
                <label htmlFor="nome">Nome</label>
                <input type="text" id="nome" value={nome} onChange={e=>setNome(e.target.value)} required/>
                <label htmlFor="email">E-mail</label>
                <input type="email" id="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
                <label htmlFor="senha">Senha</label>
                <input type="password" id="senha" minLength={8} value={senha} onChange={e=>setSenha(e.target.value)} required/>
                <label htmlFor="confirmar-senha">Confirmar senha</label>
                <input type="password" id="confirmar-senha" minLength={8} value={confirmarSenha} onChange={e=>setConfirmarSenha(e.target.value)} required/>
                {erro && <p className="erro">{erro}</p>}
                <button className="botao" type="submit" disabled={enviando}>{enviando ? "Cadastrando..." : "Cadastrar"}</button>
            </form>
            <p>Já tem conta? <Link to="/login">Entrar</Link></p>
        </section>
    )
}