import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import FormularioPergunta from "../components/FormularioPergunta"
import { criarPergunta, listarPerguntas, listarQuizzes } from "../services/quizService"
export default function AdicionarPerguntas(){
    const [params] = useSearchParams()
    const [quizzes,setQuizzes] = useState([])
    const [quizId,setQuizId] = useState(params.get("quizId") || "")
    const [erro,setErro] = useState("")
    const [sucesso,setSucesso] = useState("")
    const [salvando,setSalvando] = useState(false)
    useEffect(()=>{
        listarQuizzes().then(dados=>{
            setQuizzes(Array.isArray(dados) ? dados : dados?.quizzes ?? [])
        }).catch(error=>setErro(error.message))
    },[])
    async function adicionar(id,dados){
        setErro("")
        setSucesso("")
        setSalvando(true)
        try{
            const existentes = await listarPerguntas(id)
            const perguntas = Array.isArray(existentes) ? existentes : existentes?.perguntas ?? []
            const ordem = perguntas.length ? Math.max(...perguntas.map(item=>Number(item.ordem ?? 0)))+1 : 0
            await criarPergunta(id,{...dados,ordem})
            setSucesso("Pergunta adicionada com sucesso.")
            return true
        }catch(error){
            setErro(error.message)
            return false
        }finally{
            setSalvando(false)
        }
    }
    return(
        <section className="form-box">
            <h1>Adicionar perguntas</h1>
            <FormularioPergunta
                modo="criar"
                quizzes={quizzes}
                quizId={quizId}
                onQuizChange={valor=>{
                    setQuizId(valor)
                    setErro("")
                    setSucesso("")
                }}
                onSalvar={adicionar}
                salvando={salvando}
                erro={erro}
                sucesso={sucesso}
            />
            <Link className="botao secundario" to="/meus-quizzes">Finalizar quiz</Link>
        </section>
    )
}