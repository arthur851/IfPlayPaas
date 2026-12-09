import { useEffect, useState } from "react"
export default function FormularioPergunta({ modo = "criar", quizzes = [], quizId = "", onQuizChange, pergunta = null, onSalvar, salvando = false, erro = "", sucesso = "" }){
    const editando = modo === "editar"
    const [enunciado,setEnunciado] = useState("")
    const [tipo,setTipo] = useState("multipla_escolha")
    const [alternativas,setAlternativas] = useState(["","","",""])
    const [respostaCorreta,setRespostaCorreta] = useState("0")
    const [pontos,setPontos] = useState(1000)
    const [tempoLimite,setTempoLimite] = useState(30)
    const [erroLocal,setErroLocal] = useState("")
    useEffect(()=>{
        if(!pergunta) return
        const lista = [...(pergunta.alternativas ?? [])].sort((a,b)=>a.ordem-b.ordem)
        setEnunciado(pergunta.enunciado ?? "")
        setTipo(pergunta.tipo ?? "multipla_escolha")
        setAlternativas(lista.map(item=>item.texto))
        setRespostaCorreta(String(Math.max(0,lista.findIndex(item=>item.correta))))
        setPontos(Number(pergunta.pontos ?? 1000))
        setTempoLimite(Number(pergunta.tempo_limite ?? 30))
    },[pergunta])
    function alterarAlternativa(indice,texto){
        setAlternativas(anterior=>anterior.map((item,i)=>i===indice ? texto : item))
    }
    async function enviar(evento){
        evento.preventDefault()
        setErroLocal("")
        if(!quizId){
            setErroLocal("Selecione um quiz.")
            return
        }
        const quantidade = tipo==="verdadeiro_falso" ? 2 : 4
        const textos = Array.from({length:quantidade},(_,indice)=>alternativas[indice] ?? "")
        if(textos.some(texto=>!texto.trim())){
            setErroLocal("Preencha todas as alternativas.")
            return
        }
        const dados = {
            enunciado:enunciado.trim(),
            tipo,
            pontos:Number(pontos),
            tempo_limite:Number(tempoLimite),
            ordem:pergunta?.ordem ?? 0,
            alternativas:textos.map((texto,indice)=>({
                texto:texto.trim(),
                correta:indice===Number(respostaCorreta),
                ordem:indice
            }))
        }
        try{
            const resultado = await onSalvar(quizId,dados)
            if(!editando && resultado){
                setEnunciado("")
                setAlternativas(["","","",""])
                setRespostaCorreta("0")
            }
        }catch(error){
            setErroLocal(error.message)
        }
    }
    const quizSelecionado = quizzes.find(item=>String(item.id)===String(quizId))
    return(
        <form onSubmit={enviar}>
            <label htmlFor="quiz">Quiz</label>
            {editando ? (
                <input id="quiz" value={quizSelecionado?.titulo ?? pergunta?.quizTitulo ?? `Quiz ${quizId}`} disabled readOnly/>
            ) : (
                <select id="quiz" value={quizId} onChange={e=>onQuizChange?.(e.target.value)} required>
                    <option value="">Selecione um quiz</option>
                    {quizzes.map(quiz=>(
                        <option key={quiz.id} value={quiz.id}>{quiz.titulo}</option>
                    ))}
                </select>
            )}
            <label htmlFor="enunciado">Enunciado da pergunta</label>
            <textarea id="enunciado" value={enunciado} onChange={e=>setEnunciado(e.target.value)} required/>
            {!editando && (
                <>
                    <label htmlFor="tipo-pergunta">Tipo de pergunta</label>
                    <select id="tipo-pergunta" value={tipo} onChange={e=>{
                        setTipo(e.target.value)
                        setAlternativas(e.target.value==="verdadeiro_falso" ? ["Verdadeiro","Falso"] : ["","","",""])
                        setRespostaCorreta("0")
                    }}>
                        <option value="multipla_escolha">Múltipla escolha</option>
                        <option value="verdadeiro_falso">Verdadeiro ou falso</option>
                    </select>
                </>
            )}
            {(tipo==="verdadeiro_falso" ? alternativas.slice(0,2) : alternativas.slice(0,4)).map((texto,indice)=>(
                <div key={indice}>
                    <label htmlFor={`alternativa-${indice}`}>Alternativa {String.fromCharCode(65+indice)}</label>
                    <input id={`alternativa-${indice}`} value={texto} onChange={e=>alterarAlternativa(indice,e.target.value)} required/>
                </div>
            ))}
            <label htmlFor="resposta-correta">Resposta correta</label>
            <select id="resposta-correta" value={respostaCorreta} onChange={e=>setRespostaCorreta(e.target.value)}>
                {Array.from({length:tipo==="verdadeiro_falso" ? 2 : 4},(_,indice)=>(
                    <option key={indice} value={indice}>Alternativa {String.fromCharCode(65+indice)}</option>
                ))}
            </select>
            {!editando && (
                <>
                    <label htmlFor="pontos">Pontuação</label>
                    <input type="number" id="pontos" min="1" value={pontos} onChange={e=>setPontos(e.target.value)} required/>
                    <label htmlFor="tempo-limite">Tempo limite (segundos)</label>
                    <input type="number" id="tempo-limite" min="1" value={tempoLimite} onChange={e=>setTempoLimite(e.target.value)} required/>
                </>
            )}
            {(erro || erroLocal) && <p className="erro">{erro || erroLocal}</p>}
            {sucesso && <p>{sucesso}</p>}
            <button className="botao" type="submit" disabled={salvando || !quizId}>
                {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Adicionar pergunta"}
            </button>
        </form>
    )
}