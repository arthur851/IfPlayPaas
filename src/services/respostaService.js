import { api, json } from "./api"
import { recuperarSessaoPartida } from "./sessaoPartida"
function headersParticipante(){
    const token = recuperarSessaoPartida()?.token_participante
    if(!token){
        throw new Error("Token do participante não encontrado. Entre novamente na partida.")
    }
    return {"x-participante-token":token}
}
export function enviarResposta(partidaId,dados){
    return json("POST",`/partidas/${partidaId}/respostas`,dados,headersParticipante())
}
export function buscarMinhasRespostas(partidaId){
    return api(`/partidas/${partidaId}/minhas-respostas`,{headers:headersParticipante()})
}