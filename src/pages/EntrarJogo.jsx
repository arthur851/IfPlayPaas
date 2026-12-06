import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { entrarPartida } from "../services/partidaService"
import { salvarSessaoPartida } from "../services/sessaoPartida"
export default function EntrarJogo(){
    const navigate = useNavigate()
    const [codigo,setCodigo] = useState("")
    const [nome,setNome] = useState("")
    const [erro,setErro] = useState("")
    const [enviando,setEnviando] = useState(false)
    async function entrar(evento){
        evento.preventDefault()
        setErro("")
        setEnviando(true)
        try{
            const dados = await entrarPartida(codigo.trim().toUpperCase(),nome.trim())
            const participante = dados.participante ?? dados
            const token_participante = dados.token_participante ?? participante.token_participante
            if(!participante.id || !token_participante){
                throw new Error("O servidor não retornou os dados de autenticação do participante.")
            }
            const sessao = {
                participante,
                partidaId:participante.id_partida,
                token_participante,
                anfitriao:false,
                codigo:codigo.trim().toUpperCase()
            }
            salvarSessaoPartida(sessao)
            navigate("/sala-espera",{state:sessao})
        }catch(error){
            setErro(error.message)
        }finally{
            setEnviando(false)
        }
    }
    return(
        <section className="form-box">
            <h1>Entrar em um jogo</h1>
            <p>Digite o código fornecido pelo organizador.</p>
            <form onSubmit={entrar}>
                <label htmlFor="codigo">Código do jogo</label>
                <input type="text" id="codigo" value={codigo} onChange={e=>setCodigo(e.target.value.toUpperCase())} required/>
                <label htmlFor="nome">Nome do participante</label>
                <input type="text" id="nome" value={nome} onChange={e=>setNome(e.target.value)} required/>
                {erro && <p className="erro">{erro}</p>}
                <button className="botao" type="submit" disabled={enviando}>{enviando ? "Entrando..." : "Entrar"}</button>
            </form>
        </section>
    )
}