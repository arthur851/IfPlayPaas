const API_URL = (import.meta.env.VITE_API_URL || "https://backend-ifplay-production.up.railway.app/api").replace(/\/+$/,"")
export async function api(caminho,opcoes = {}){
    const token = localStorage.getItem("token")
    const headers = {...opcoes.headers}
    if(opcoes.body !== undefined && !(opcoes.body instanceof FormData)){
        headers["Content-Type"] = "application/json"
    }
    if(token && !headers.Authorization){
        headers.Authorization = `Bearer ${token}`
    }
    let resposta
    try{
        resposta = await fetch(`${API_URL}${caminho.startsWith("/") ? caminho : `/${caminho}`}`,{...opcoes,headers})
    }catch{
        throw new Error("Não foi possível conectar ao servidor do IfPlay.")
    }
    const texto = await resposta.text()
    let dados
    try{
        dados = texto ? JSON.parse(texto) : null
    }catch{
        dados = texto
    }
    if(!resposta.ok){
        const mensagem = Array.isArray(dados?.message) ? dados.message.join("; ") : dados?.message || dados?.error || `Erro HTTP ${resposta.status}`
        if(resposta.status === 401 && !caminho.startsWith("/auth/")){
            localStorage.removeItem("token")
        }
        throw new Error(mensagem)
    }
    return dados
}
export function json(metodo,caminho,dados,headers = {}){
    return api(caminho,{method:metodo,body:JSON.stringify(dados),headers})
}