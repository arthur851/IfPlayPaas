import { api, json } from "./api"
export function criarPartida(id_quiz){
    return json("POST","/partidas",{id_quiz})
}
export function entrarPartida(codigo,nome_exibicao){
    return json("POST","/partidas/entrar",{codigo,nome_exibicao})
}
export function buscarPartidaPorId(id){
    return api(`/partidas/${id}`)
}
export function iniciarPartida(id){
    return api(`/partidas/${id}/iniciar`,{method:"PATCH"})
}
export function avancarPergunta(id){
    return api(`/partidas/${id}/avancar`,{method:"PATCH"})
}
export function encerrarPartida(id){
    return api(`/partidas/${id}/encerrar`,{method:"PATCH"})
}
export function buscarResultado(id){
    return api(`/partidas/${id}/resultado`)
}
export function buscarRanking(id){
    return api(`/partidas/${id}/ranking`)
}
export function buscarPartidaAtiva(){
    return api("/partidas/ativa")
}