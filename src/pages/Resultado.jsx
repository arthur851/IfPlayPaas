import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { buscarResultado } from "../services/partidaService"
import { recuperarSessaoPartida } from "../services/sessaoPartida"
export default function Resultado(){
    const location = useLocation()
    const sessao = location.state?.partidaId ? location.state : recuperarSessaoPartida()
    const partidaId = sessao?.partidaId ?? sessao?.partida?.id
    const [dados,setDados] = useState(null)
    const [erro,setErro] = useState("")
    useEffect(()=>{
        if(!partidaId) return
        let ativo = true
        buscarResultado(partidaId).then(resposta=>{
            if(ativo) setDados(resposta)
        }).catch(error=>{
            if(ativo) setErro(error.message)
        })
        return ()=>{ativo=false}
    },[partidaId])
    if(!partidaId){
        return <section className="pagina"><h1>Nenhuma partida selecionada</h1></section>
    }
    const participantes = dados?.ranking ?? dados?.participantes ?? dados?.partida?.participantes ?? []
    const ranking = [...participantes].sort((a,b)=>(b.pontuacao ?? 0)-(a.pontuacao ?? 0))
    const jogador = ranking.find(item=>item.id===sessao?.participante?.id)
    return(
        <section className="pagina resultado">
            <h1>Resultado do jogo</h1>
            {erro && <p className="erro">{erro}</p>}
            {!dados && !erro && <p>Carregando resultado...</p>}
            {dados && (
                <>
                    <h2>{dados.quiz?.titulo ?? dados.partida?.quiz?.titulo ?? "Classificação final"}</h2>
                    {jogador && <p>Sua pontuação: <strong>{jogador.pontuacao} pontos</strong></p>}
                    <h2>Ranking final</h2>
                    <div className="ranking">
                        {ranking.map((participante,indice)=>(
                            <article className="card" key={participante.id}>
                                <strong>{participante.posicao ?? indice+1}º lugar</strong>
                                <span>{participante.nome_exibicao}</span>
                                <span>{participante.pontuacao ?? 0} pontos</span>
                            </article>
                        ))}
                    </div>
                </>
            )}
            <Link className="botao" to="/">Página inicial</Link>
            <Link className="botao secundario" to="/ranking" state={{partidaId}}>Ver ranking</Link>
        </section>
    )
}