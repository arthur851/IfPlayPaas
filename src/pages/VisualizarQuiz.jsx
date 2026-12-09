import { useEffect, useState } from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import { buscarQuizPorId, listarPerguntas } from "../services/quizService"
export default function VisualizarQuiz(){
    const {id} = useParams()
    const location = useLocation()
    const [quiz,setQuiz] = useState(null)
    const [perguntas,setPerguntas] = useState([])
    const [erro,setErro] = useState("")
    const [carregando,setCarregando] = useState(true)
    useEffect(()=>{
        let ativo = true
        async function carregar(){
            try{
                const [dadosQuiz,dadosPerguntas] = await Promise.all([
                    buscarQuizPorId(id),
                    listarPerguntas(id)
                ])
                if(!ativo) return
                setQuiz(dadosQuiz)
                setPerguntas(Array.isArray(dadosPerguntas) ? dadosPerguntas : dadosPerguntas?.perguntas ?? [])
            }catch(error){
                if(ativo) setErro(error.message)
            }finally{
                if(ativo) setCarregando(false)
            }
        }
        carregar()
        return ()=>{ativo=false}
    },[id])
    if(carregando){
        return <section className="pagina"><p>Carregando quiz...</p></section>
    }
    if(erro){
        return <section className="pagina"><p className="erro">{erro}</p></section>
    }
    if(!quiz){
        return <section className="pagina"><h1>Quiz não encontrado</h1></section>
    }
    return(
        <section className="pagina">
            <h1>{quiz.titulo}</h1>
            <p><strong>Código: {quiz.codigo}</strong></p>
            <p>{quiz.descricao}</p>
            <p>Categoria: {quiz.categoria}</p>
            {location.state?.mensagem && <p>{location.state.mensagem}</p>}
            <h2>Perguntas</h2>
            {perguntas.map((pergunta,indice)=>(
                <article className="card" key={pergunta.id}>
                    <h3>{indice+1}. {pergunta.enunciado}</h3>
                    <ul>
                        {[...(pergunta.alternativas ?? [])].sort((a,b)=>a.ordem-b.ordem).map(alternativa=>(
                            <li key={alternativa.id}>
                                {alternativa.texto}{alternativa.correta ? " — Correta" : ""}
                            </li>
                        ))}
                    </ul>
                    <Link className="botao" to={`/atualizar-pergunta/${id}/${pergunta.id}`}>
                        Editar pergunta
                    </Link>
                </article>
            ))}
            {perguntas.length===0 && <p>Nenhuma pergunta cadastrada.</p>}
            <Link className="botao" to={`/adicionar-perguntas?quizId=${quiz.id}`}>Adicionar perguntas</Link>
            <Link className="botao secundario" to="/meus-quizzes">Voltar aos quizzes</Link>
        </section>
    )
}