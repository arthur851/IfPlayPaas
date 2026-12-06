import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"
import { buscarRanking } from "../services/partidaService"
import { recuperarSessaoPartida } from "../services/sessaoPartida"
export default function Ranking(){
    const location = useLocation()
    const sessao = location.state?.partidaId ? location.state : recuperarSessaoPartida()
    const partidaId = sessao?.partidaId ?? sessao?.partida?.id
    const [jogadores,setJogadores] = useState([])
    const [erro,setErro] = useState("")
    useEffect(()=>{
        if(!partidaId) return
        let ativo = true
        async function atualizar(){
            try{
                const dados = await buscarRanking(partidaId)
                if(!ativo) return
                setJogadores(Array.isArray(dados) ? dados : dados?.ranking ?? [])
            }catch(error){
                if(ativo) setErro(error.message)
            }
        }
        atualizar()
        const intervalo = setInterval(atualizar,3000)
        return ()=>{
            ativo = false
            clearInterval(intervalo)
        }
    },[partidaId])
    const ranking = [...jogadores].sort((a,b)=>(b.pontuacao ?? 0)-(a.pontuacao ?? 0))
    return(
        <section className="pagina">
            <h1>Ranking</h1>
            {!partidaId && <p>Nenhuma partida selecionada.</p>}
            {erro && <p className="erro">{erro}</p>}
            <div className="ranking">
                {ranking.map((jogador,indice)=>(
                    <article className="card" key={jogador.id ?? indice}>
                        <strong>{jogador.posicao ?? indice+1}º lugar</strong>
                        <span>{jogador.nome_exibicao ?? jogador.nome}</span>
                        <span>{jogador.pontuacao ?? 0} pontos</span>
                    </article>
                ))}
            </div>
            {partidaId && ranking.length===0 && !erro && <p>O ranking ainda está vazio.</p>}
        </section>
    )
}