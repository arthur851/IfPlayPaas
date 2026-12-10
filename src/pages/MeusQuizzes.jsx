import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { listarQuizzes } from "../services/quizService"
import { criarPartida, buscarPartidaAtiva } from "../services/partidaService"
import { salvarSessaoPartida } from "../services/sessaoPartida"
export default function MeusQuizzes(){
    const navigate = useNavigate()
    const [quizzes,setQuizzes] = useState([])
    const [partidaAtiva,setPartidaAtiva] = useState(null)
    const [erro,setErro] = useState("")
    const [carregando,setCarregando] = useState(true)
    const [criando,setCriando] = useState(null)
    useEffect(()=>{
        let ativo = true
        async function carregar(){
            try{
                const [dadosQuizzes,ativa] = await Promise.all([
                    listarQuizzes(),
                    buscarPartidaAtiva()
                ])
                if(!ativo) return
                setQuizzes(Array.isArray(dadosQuizzes) ? dadosQuizzes : dadosQuizzes?.quizzes ?? [])
                setPartidaAtiva(ativa)
            }catch(error){
                if(ativo) setErro(error.message)
            }finally{
                if(ativo) setCarregando(false)
            }
        }
        carregar()
        return ()=>{ativo=false}
    },[])
    function retomar(partida){
        const sessao = {
            partida,
            partidaId:partida.id,
            anfitriao:true
        }
        salvarSessaoPartida(sessao)
        navigate(partida.status==="em_andamento" ? "/jogar" : "/sala-espera",{state:sessao})
    }
    async function iniciar(quiz){
        if(partidaAtiva){
            setErro("Finalize a partida ativa antes de criar outra.")
            return
        }
        setCriando(quiz.id)
        setErro("")
        try{
            const partida = await criarPartida(quiz.id)
            setPartidaAtiva(partida)
            retomar(partida)
        }catch(error){
            setErro(error.message)
            try{
                const ativa = await buscarPartidaAtiva()
                setPartidaAtiva(ativa)
            }catch{
                setErro(error.message)
            }
        }finally{
            setCriando(null)
        }
    }
    return(
        <section className="pagina">
            <h1>Meus quizzes</h1>
            <Link className="botao" to="/criar-quiz">Criar quiz</Link>
            {erro && <p className="erro">{erro}</p>}
            {carregando && <p>Carregando quizzes...</p>}
            {partidaAtiva && (
                <article className="card">
                    <h2>Você possui uma partida ativa</h2>
                    <p>Código: <strong>{partidaAtiva.codigo}</strong></p>
                    <p>Status: {partidaAtiva.status==="aguardando" ? "Aguardando jogadores" : "Em andamento"}</p>
                    <button className="botao" onClick={()=>retomar(partidaAtiva)}>Retomar partida</button>
                    <p>Finalize esta partida antes de criar outra.</p>
                </article>
            )}
            <div className="cards">
                {quizzes.map(quiz=>(
                    <article className="card" key={quiz.id}>
                        <h2>{quiz.titulo}</h2>
                        <p>{quiz.descricao}</p>
                        <p>{quiz.perguntas?.length ?? 0} perguntas</p>
                        <Link to={`/visualizar-quiz/${quiz.id}`}>Visualizar quiz</Link>
                        <button className="botao" disabled={Boolean(partidaAtiva) || criando!==null || carregando} onClick={()=>iniciar(quiz)}>
                            {criando===quiz.id ? "Criando partida..." : "Iniciar partida"}
                        </button>
                    </article>
                ))}
            </div>
            {!carregando && quizzes.length===0 && !erro && <p>Você ainda não criou quizzes.</p>}
        </section>
    )
}