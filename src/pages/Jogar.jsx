import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { buscarPartidaPorId, avancarPergunta, encerrarPartida } from "../services/partidaService"
import { enviarResposta, buscarMinhasRespostas } from "../services/respostaService"
import { recuperarSessaoPartida, salvarSessaoPartida } from "../services/sessaoPartida"
export default function Jogar({ onResponder }){
    const location = useLocation()
    const navigate = useNavigate()
    const sessao = location.state?.partidaId ? location.state : recuperarSessaoPartida()
    const partidaId = sessao?.partidaId ?? sessao?.partida?.id ?? sessao?.participante?.id_partida
    const participante = sessao?.participante
    const anfitriao = Boolean(sessao?.anfitriao)
    const [partida,setPartida] = useState(null)
    const [respostas,setRespostas] = useState(sessao?.respostas ?? {})
    const [resultado,setResultado] = useState(null)
    const [erro,setErro] = useState("")
    const [carregando,setCarregando] = useState(true)
    const [enviando,setEnviando] = useState(false)
    const [avancando,setAvancando] = useState(false)
    const [tempoRestante,setTempoRestante] = useState(0)
    const indiceAtualRef = useRef(null)
    const enviandoRef = useRef(false)
    const perguntas = partida?.quiz?.perguntas ?? []
    const indice = Number(partida?.pergunta_atual ?? 0)
    const pergunta = perguntas[indice]
    const progresso = partida?.progresso_rodada
    const podeAvancar = Boolean(progresso?.podeAvancar)
    const tempoLimite = Number(pergunta?.tempo_limite ?? 30)
    const respostaAtual = pergunta ? respostas[pergunta.id] : null
    const respondido = Boolean(respostaAtual)
    const tempoEsgotado = Boolean(partida?.inicio_rodada && tempoLimite>0 && tempoRestante<=0)
    useEffect(()=>{
        if(!partidaId){
            setErro("Partida não informada.")
            setCarregando(false)
            return
        }
        let ativo = true
        async function sincronizar(){
            try{
                const dados = await buscarPartidaPorId(partidaId)
                if(!ativo) return
                if(dados.status==="finalizada"){
                    navigate("/resultado",{state:{...sessao,partidaId}})
                    return
                }
                setPartida(dados)
                const rodada = Number(dados.pergunta_atual ?? 0)
                if(indiceAtualRef.current !== rodada){
                    indiceAtualRef.current = rodada
                    setResultado(null)
                    setErro("")
                }
            }catch(error){
                if(ativo) setErro(error.message)
            }finally{
                if(ativo) setCarregando(false)
            }
        }
        sincronizar()
        const intervalo = setInterval(sincronizar,2000)
        return ()=>{
            ativo = false
            clearInterval(intervalo)
        }
    },[partidaId,navigate])
    useEffect(()=>{
        if(!partidaId || anfitriao || !participante?.id) return
        let ativo = true
        async function recuperarRespostas(){
            try{
                const dados = await buscarMinhasRespostas(partidaId)
                if(!ativo) return
                const registros = Array.isArray(dados) ? dados : dados?.respostas ?? []
                if(!Array.isArray(registros)) return
                setRespostas(anterior=>{
                    const novas = {...anterior}
                    registros.forEach(resposta=>{
                        if(resposta.id_pergunta) novas[resposta.id_pergunta] = resposta
                    })
                    return novas
                })
            }catch(error){
                if(ativo) setErro(error.message)
            }
        }
        recuperarRespostas()
        return ()=>{ativo=false}
    },[partidaId,anfitriao,participante?.id])
    useEffect(()=>{
        const anterior = recuperarSessaoPartida()
        if(!partidaId || !anterior) return
        salvarSessaoPartida({...anterior,respostas})
    },[partidaId,respostas])
    useEffect(()=>{
        function atualizarCronometro(){
            const inicio = new Date(partida?.inicio_rodada ?? "").getTime()
            if(!Number.isFinite(inicio) || tempoLimite<=0){
                setTempoRestante(0)
                return
            }
            const fim = inicio + tempoLimite*1000
            setTempoRestante(Math.max(0,Math.ceil((fim-Date.now())/1000)))
        }
        atualizarCronometro()
        const intervalo = setInterval(atualizarCronometro,250)
        return ()=>clearInterval(intervalo)
    },[partida?.inicio_rodada,tempoLimite])
    async function responder(alternativa,alternativaIndice){
        if(anfitriao || !participante?.id || respondido || enviandoRef.current || tempoEsgotado || !pergunta || !partida?.inicio_rodada) return
        const idPergunta = pergunta.id
        enviandoRef.current = true
        setEnviando(true)
        setErro("")
        try{
            const dados = await enviarResposta(partidaId,{
                id_participante:participante.id,
                id_pergunta:idPergunta,
                id_alternativa:alternativa.id,
                tempo_resposta_ms:Math.max(0,Date.now()-new Date(partida.inicio_rodada).getTime())
            })
            setRespostas(anterior=>({...anterior,[idPergunta]:dados}))
            setResultado(dados)
            onResponder?.({
                pergunta,
                alternativaIndice,
                correta:dados.correta,
                pontos:dados.pontos_obtidos
            })
        }catch(error){
            setErro(error.message)
        }finally{
            enviandoRef.current = false
            setEnviando(false)
        }
    }
    async function proxima(){
        if(!anfitriao || avancando || !podeAvancar || !pergunta) return
        setAvancando(true)
        setErro("")
        try{
            if(indice+1 < perguntas.length){
                await avancarPergunta(partidaId)
            }else{
                await encerrarPartida(partidaId)
                navigate("/resultado",{state:{...sessao,partidaId}})
            }
        }catch(error){
            setErro(error.message)
        }finally{
            setAvancando(false)
        }
    }
    if(carregando){
        return <section className="pagina"><p>Carregando perguntas...</p></section>
    }
    if(!partidaId || (!anfitriao && !participante?.id)){
        return <section className="pagina"><h1>Dados da partida não encontrados</h1><p>Entre novamente pelo código do jogo.</p></section>
    }
    if(!pergunta){
        return <section className="pagina"><h1>Pergunta indisponível</h1>{erro && <p className="erro">{erro}</p>}</section>
    }
    const dadosResposta = resultado ?? respostaAtual
    return(
        <section className="pagina jogo">
            <p>Pergunta {indice+1} de {perguntas.length}</p>
            <h1>{pergunta.enunciado}</h1>
            <div className="cronometro">
                <h2>{tempoLimite>0 ? `${Math.floor(tempoRestante/60)}:${String(tempoRestante%60).padStart(2,"0")}` : "Sem limite de tempo"}</h2>
                {tempoLimite>0 && <progress value={tempoRestante} max={tempoLimite}/>}
            </div>
            {anfitriao && progresso && (
                <div className="progresso-participantes">
                    <h3>Respostas da rodada</h3>
                    <p>{progresso.totalRespostas} de {progresso.totalParticipantes} participantes responderam.</p>
                    <progress value={progresso.totalRespostas} max={Math.max(1,progresso.totalParticipantes)}/>
                    {!podeAvancar && <p>Aguardando {progresso.pendentes} participante(s) ou o término do tempo.</p>}
                    {progresso.todosResponderam && <p>Todos responderam! Você já pode continuar.</p>}
                    {progresso.tempoEsgotado && !progresso.todosResponderam && <p>Tempo esgotado! Você já pode continuar.</p>}
                </div>
            )}
            {anfitriao && <p>Você está controlando as rodadas desta partida.</p>}
            <div className="respostas">
                {pergunta.alternativas?.map((alternativa,i)=>(
                    <button className="resposta" key={alternativa.id} disabled={anfitriao || respondido || enviando || tempoEsgotado || !partida.inicio_rodada} onClick={()=>responder(alternativa,i)}>{alternativa.texto}</button>
                ))}
            </div>
            {erro && <p className="erro">{erro}</p>}
            {!anfitriao && enviando && <p>Enviando resposta...</p>}
            {!anfitriao && respondido && (
                <div>
                    <h2>{dadosResposta?.correta ? "Resposta correta!" : "Resposta registrada!"}</h2>
                    <p>Pontos obtidos: {dadosResposta?.pontos_obtidos ?? 0}</p>
                    <p>Aguardando a próxima rodada...</p>
                </div>
            )}
            {!anfitriao && tempoEsgotado && !respondido && <p>Tempo esgotado! Aguarde a próxima rodada.</p>}
            {anfitriao && (
                <button className="botao" onClick={proxima} disabled={avancando || !podeAvancar}>
                    {avancando ? "Processando..." : !podeAvancar ? "Aguardando respostas..." : indice+1<perguntas.length ? "Próxima pergunta" : "Encerrar partida"}
                </button>
            )}
            {!anfitriao && <p>Pontuação inicial: {participante?.pontuacao ?? 0}</p>}
        </section>
    )
}