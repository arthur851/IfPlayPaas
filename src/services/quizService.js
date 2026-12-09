
import { api, json } from "./api"
export function listarQuizzes(){
    return api("/quizzes")
}
export function buscarQuizPorId(id){
    return api(`/quizzes/${id}`)
}
export function criarQuiz(dados){
    return json("POST","/quizzes",dados)
}
export function listarPerguntas(id){
    return api(`/quizzes/${id}/perguntas`)
}
export function criarPergunta(id,dados){
    return json("POST",`/quizzes/${id}/perguntas`,dados)
}
export function atualizarPergunta(quizId,perguntaId,dados){
    return json("PATCH",`/quizzes/${quizId}/perguntas/${perguntaId}`,dados)
}