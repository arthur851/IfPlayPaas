import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { listarQuizzes } from "../services/quizService"
import { criarPartida } from "../services/partidaService"
import { salvarSessaoPartida } from "../services/sessaoPartida"
export default function MeusQuizzes(){
    const navigate = useNavigate()
    const [quizzes,setQuizzes] = useState([])
    const [erro,setErro] = useState("")
    const [carregando,setCarregando] = useState(true)
    const [criando,setCriando] = useState(null)
    useEffect(()=>{
        listarQuizzes().then(dados=>{
            setQuizzes(Array.isArray(dados) ? dados : dados?.quizzes ?? [])
        }).catch(error=>{
            setErro(error.message)
        }).finally(()=>setCarregando(false))
    },[])
    async function iniciar(quiz){
        setCriando(quiz.id)
        setErro("")
        try{
            const partida = await criarPartida(quiz.id)
            const sessao = {partida,partidaId:partida.id,anfitriao:true}
            salvarSessaoPartida(sessao)
            navigate("/sala-espera",{state:sessao})
        }catch(error){
            setErro(error.message)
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
            <div className="cards">
                {quizzes.map(quiz=>(
                    <article className="card" key={quiz.id}>
                        <h2>{quiz.titulo}</h2>
                        <p>{quiz.descricao}</p>
                        <Link to={`/visualizar-quiz/${quiz.id}`}>Visualizar quiz</Link>
                        <button className="botao" disabled={criando===quiz.id} onClick={()=>iniciar(quiz)}>
                            {criando===quiz.id ? "Criando partida..." : "Criar partida"}
                        </button>
                    </article>
                ))}
            </div>
            {!carregando && quizzes.length===0 && !erro && <p>Você ainda não criou quizzes.</p>}
        </section>
    )
}