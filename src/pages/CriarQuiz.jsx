import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { criarQuiz } from "../services/quizService"
export default function CriarQuiz(){
    const navigate = useNavigate()
    const [titulo,setTitulo] = useState("")
    const [descricao,setDescricao] = useState("")
    const [categoria,setCategoria] = useState("tecnologia")
    const [erro,setErro] = useState("")
    const [enviando,setEnviando] = useState(false)
    async function salvar(evento){
        evento.preventDefault()
        setErro("")
        setEnviando(true)
        try{
            const quiz = await criarQuiz({titulo,descricao,categoria,publico:true})
            navigate(`/adicionar-perguntas?quizId=${quiz.id}`)
        }catch(error){
            setErro(error.message)
        }finally{
            setEnviando(false)
        }
    }
    return(
        <section className="form-box">
            <h1>Criar quiz</h1>
            <form onSubmit={salvar}>
                <label htmlFor="titulo">Título do quiz</label>
                <input type="text" id="titulo" value={titulo} onChange={e=>setTitulo(e.target.value)} required/>
                <label htmlFor="descricao">Descrição</label>
                <textarea id="descricao" value={descricao} onChange={e=>setDescricao(e.target.value)} required/>
                <label htmlFor="categoria">Categoria</label>
                <select id="categoria" value={categoria} onChange={e=>setCategoria(e.target.value)}>
                    <option value="tecnologia">Tecnologia</option>
                    <option value="ciencias">Ciências</option>
                    <option value="matematica">Matemática</option>
                    <option value="historia">História</option>
                    <option value="geral">Conhecimentos gerais</option>
                </select>
                {erro && <p className="erro">{erro}</p>}
                <button className="botao" type="submit" disabled={enviando}>{enviando ? "Criando..." : "Continuar"}</button>
            </form>
        </section>
    )
}