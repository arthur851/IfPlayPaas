import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { buscarPartidaPorId, iniciarPartida } from "../services/partidaService"
import { recuperarSessaoPartida } from "../services/sessaoPartida"
export default function SalaEspera(){
    const location = useLocation()
    const navigate = useNavigate()
    const sessao = location.state?.partidaId ? location.state : recuperarSessaoPartida()
    const partidaId = sessao?.partidaId ?? sessao?.partida?.id
    const anfitriao = Boolean(sessao?.anfitriao)
    const [partida,setPartida] = useState(null)
    const [erro,setErro] = useState("")
    const [iniciando,setIniciando] = useState(false)
    useEffect(()=>{
        if(!partidaId) return
        let ativo = true
        async function atualizar(){
            try{
                const dados = await buscarPartidaPorId(partidaId)
                if(!ativo) return
                setPartida(dados)
                if(dados.status==="em_andamento"){
                    navigate("/jogar",{state:{...sessao,partidaId}})
                }else if(dados.status==="finalizada"){
                    navigate("/resultado",{state:{...sessao,partidaId}})
                }
            }catch(error){
                if(ativo) setErro(error.message)
            }
        }
        atualizar()
        const intervalo = setInterval(atualizar,2000)
        return ()=>{
            ativo = false
            clearInterval(intervalo)
        }
    },[partidaId,navigate])
    async function iniciar(){
        setIniciando(true)
        setErro("")
        try{
            await iniciarPartida(partidaId)
            navigate("/jogar",{state:{...sessao,partidaId}})
        }catch(error){
            setErro(error.message)
        }finally{
            setIniciando(false)
        }
    }
    if(!partidaId){
        return <section className="pagina"><h1>Partida não encontrada</h1><p>Entre novamente pelo código do jogo.</p></section>
    }
    return(
        <section className="pagina">
            <h1>Sala de espera</h1>
            <p>Código da sala: <strong>{partida?.codigo ?? sessao?.partida?.codigo ?? sessao?.codigo ?? "Carregando..."}</strong></p>
            <h2>Participantes ({partida?.participantes?.length ?? 0})</h2>
            <ul>
                {partida?.participantes?.map(participante=>(
                    <li key={participante.id}>{participante.nome_exibicao}</li>
                ))}
            </ul>
            {anfitriao ? (
                <button className="botao" onClick={iniciar} disabled={iniciando || !partida}>{iniciando ? "Iniciando..." : "Iniciar jogo"}</button>
            ) : (
                <p>Aguardando o anfitrião iniciar a partida...</p>
            )}
            {erro && <p className="erro">{erro}</p>}
        </section>
    )
}