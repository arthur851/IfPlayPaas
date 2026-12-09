import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import FormularioPergunta from "../components/FormularioPergunta"
import { atualizarPergunta, buscarQuizPorId, listarPerguntas } from "../services/quizService"
export default function AtualizarPergunta(){
    const {quizId,perguntaId} = useParams()
    const navigate = useNavigate()
    const [quiz,setQuiz] = useState(null)
    const [pergunta,setPergunta] = useState(null)
    const [carregando,setCarregando] = useState(true)
    const [salvando,setSalvando] = useState(false)
    const [erro,setErro] = useState("")
    useEffect(()=>{
        let ativo = true
        async function carregar(){
            try{
                const [dadosQuiz,dadosPerguntas] = await Promise.all([
                    buscarQuizPorId(quizId),
                    listarPerguntas(quizId)
                ])
                if(!ativo) return
                const perguntas = Array.isArray(dadosPerguntas) ? dadosPerguntas : dadosPerguntas?.perguntas ?? []
                const encontrada = perguntas.find(item=>String(item.id)===String(perguntaId))
                if(!encontrada){
                    setErro("Pergunta não encontrada neste quiz.")
                    return
                }
                setQuiz(dadosQuiz)
                setPergunta(encontrada)
            }catch(error){
                if(ativo) setErro(error.message)
            }finally{
                if(ativo) setCarregando(false)
            }
        }
        carregar()
        return ()=>{ativo=false}
    },[quizId,perguntaId])
    async function salvar(id,dados){
        setErro("")
        setSalvando(true)
        try{
            await atualizarPergunta(id,perguntaId,dados)
            navigate(`/visualizar-quiz/${quizId}`,{
                replace:true,
                state:{mensagem:"Pergunta atualizada com sucesso."}
            })
            return true
        }catch(error){
            setErro(error.message)
            return false
        }finally{
            setSalvando(false)
        }
    }
    if(carregando){
        return <section className="form-box"><p>Carregando pergunta...</p></section>
    }
    if(!pergunta){
        return(
            <section className="form-box">
                <h1>Atualizar pergunta</h1>
                {erro && <p className="erro">{erro}</p>}
                <Link className="botao secundario" to={`/visualizar-quiz/${quizId}`}>Voltar ao quiz</Link>
            </section>
        )
    }
    return(
        <section className="form-box">
            <h1>Atualizar pergunta</h1>
            <p>Edite o enunciado e as alternativas. O quiz e as demais configurações permanecerão inalterados.</p>
            <FormularioPergunta
                modo="editar"
                quizzes={quiz ? [quiz] : []}
                quizId={quizId}
                pergunta={pergunta}
                onSalvar={salvar}
                salvando={salvando}
                erro={erro}
            />
            <Link className="botao secundario" to={`/visualizar-quiz/${quizId}`}>Cancelar</Link>
        </section>
    )
}