import { json } from "./api"
export function cadastro(dados){
    return json("POST","/auth/cadastro",dados)
}
export async function login(dados){
    const resposta = await json("POST","/auth/login",dados)
    const token = resposta?.access_token ?? resposta?.token
    if(!token) throw new Error("O servidor não retornou o token de autenticação.")
    localStorage.setItem("token",token)
    if(resposta?.usuario){
        localStorage.setItem("usuario",JSON.stringify(resposta.usuario))
    }
    return resposta
}
export function logout(){
    localStorage.removeItem("token")
    localStorage.removeItem("usuario")
}
export function autenticado(){
    return Boolean(localStorage.getItem("token"))
}
export function usuarioAtual(){
    try{
        return JSON.parse(localStorage.getItem("usuario") || "null")
    }catch{
        return null
    }
}