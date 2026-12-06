const CHAVE = "ifplay_sessao_partida"
export function salvarSessaoPartida(dados){
    sessionStorage.setItem(CHAVE,JSON.stringify(dados))
}
export function recuperarSessaoPartida(){
    try{
        return JSON.parse(sessionStorage.getItem(CHAVE) || "null")
    }catch{
        return null
    }
}
export function limparSessaoPartida(){
    sessionStorage.removeItem(CHAVE)
}