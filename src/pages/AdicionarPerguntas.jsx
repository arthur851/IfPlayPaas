import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { criarPergunta, listarQuizzes, listarPerguntas } from "../services/quizService"
export default function AdicionarPerguntas(){
    const [params] = useSearchParams()
    const [quizzes,setQuizzes] = useState([])
    const [quizId,setQuizId] = useState(params.get("quizId") || "")
    const [enunciado,setEnunciado] = useState("")
    const [tipo,setTipo] = useState("multipla_escolha")
    const [alternativas,setAlternativas] = useState(["","","",""])
    const [respostaCorreta,setRespostaCorreta] = useState("0")
    const [respostaVerdadeiroFalso,setRespostaVerdadeiroFalso] = useState("Verdadeiro")
    const [pontos,setPontos] = useState(1000)
    const [tempoLimite,setTempoLimite] = useState(30)
    const [erro,setErro] = useState("")
    const [sucesso,setSucesso] = useState("")
    const [enviando,setEnviando] = useState(false)
    useEffect(()=>{
        listarQuizzes().then(dados=>{
            setQuizzes(Array.isArray(dados) ? dados : dados?.quizzes ?? [])
        }).catch(error=>setErro(error.message))
    },[])
    function alterarAlternativa(indice,texto){
        setAlternativas(anterior=>anterior.map((item,i)=>i===indice ? texto : item))
    }
    async function adicionar(evento){
        evento.preventDefault()
        setErro("")
        setSucesso("")
        if(!quizId){
            setErro("Selecione um quiz.")
            return
        }
        setEnviando(true)
        try{
            const existentes = await listarPerguntas(quizId)
            const perguntas = Array.isArray(existentes) ? existentes : existentes?.perguntas ?? []
            const ordem = perguntas.length
            const itens = tipo === "verdadeiro_falso" ? ["Verdadeiro","Falso"].map((texto,i)=>({
                texto,
                correta:texto===respostaVerdadeiroFalso,
                ordem:i
            })) : alternativas.map((texto,i)=>({
                texto:texto.trim(),
                correta:i===Number(respostaCorreta),
                ordem:i
            }))
            if(itens.some(item=>!item.texto)){
                throw new Error("Preencha todas as alternativas.")
            }
            await criarPergunta(quizId,{
                enunciado,
                tipo,
                pontos:Number(pontos),
                tempo_limite:Number(tempoLimite),
                ordem,
                alternativas:itens
            })
            setEnunciado("")
            setAlternativas(["","","",""])
            setRespostaCorreta("0")
            setSucesso("Pergunta adicionada com sucesso.")
        }catch(error){
            setErro(error.message)
        }finally{
            setEnviando(false)
        }
    }
    return(
        <section className="form-box">
            <h1>Adicionar perguntas</h1>
            <form onSubmit={adicionar}>
                <label htmlFor="quiz">Selecionar quiz</label>
                <select id="quiz" value={quizId} onChange={e=>setQuizId(e.target.value)} required>
                    <option value="">Selecione um quiz</option>
                    {quizzes.map(quiz=><option value={quiz.id} key={quiz.id}>{quiz.titulo}</option>)}
                </select>
                <label htmlFor="enunciado">Enunciado da pergunta</label>
                <textarea id="enunciado" value={enunciado} onChange={e=>setEnunciado(e.target.value)} required/>
                <label htmlFor="tipo">Tipo de pergunta</label>
                <select id="tipo" value={tipo} onChange={e=>setTipo(e.target.value)}>
                    <option value="multipla_escolha">Múltipla escolha</option>
                    <option value="verdadeiro_falso">Verdadeiro ou falso</option>
                </select>
                {tipo==="multipla_escolha" && alternativas.map((alternativa,indice)=>(
                    <div key={indice}>
                        <label htmlFor={`alternativa-${indice}`}>Alternativa {String.fromCharCode(65+indice)}</label>
                        <input id={`alternativa-${indice}`} value={alternativa} onChange={e=>alterarAlternativa(indice,e.target.value)} required/>
                    </div>
                ))}
                <label htmlFor="correta">Resposta correta</label>
                {tipo==="multipla_escolha" ? (
                    <select id="correta" value={respostaCorreta} onChange={e=>setRespostaCorreta(e.target.value)}>
                        {alternativas.map((_,indice)=><option key={indice} value={indice}>Alternativa {String.fromCharCode(65+indice)}</option>)}
                    </select>
                ) : (
                    <select id="correta" value={respostaVerdadeiroFalso} onChange={e=>setRespostaVerdadeiroFalso(e.target.value)}>
                        <option value="Verdadeiro">Verdadeiro</option>
                        <option value="Falso">Falso</option>
                    </select>
                )}
                <label htmlFor="pontos">Pontuação</label>
                <input type="number" id="pontos" min="0" value={pontos} onChange={e=>setPontos(e.target.value)} required/>
                <label htmlFor="tempo">Tempo limite (segundos)</label>
                <input type="number" id="tempo" min="1" value={tempoLimite} onChange={e=>setTempoLimite(e.target.value)} required/>
                {erro && <p className="erro">{erro}</p>}
                {sucesso && <p>{sucesso}</p>}
                <button className="botao" type="submit" disabled={enviando || !quizId}>{enviando ? "Adicionando..." : "Adicionar pergunta"}</button>
            </form>
            <Link className="botao secundario" to="/meus-quizzes">Finalizar quiz</Link>
        </section>
    )
}