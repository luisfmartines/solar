const PREFIXO = 'solar:'

export function lerJSON<T>(chave: string, padrao: T): T {
  try {
    const bruto = localStorage.getItem(PREFIXO + chave)
    return bruto === null ? padrao : (JSON.parse(bruto) as T)
  } catch {
    return padrao
  }
}

export function salvarJSON(chave: string, valor: unknown): void {
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor))
  } catch (erro) {
    console.warn(`Não foi possível salvar "${chave}" no aparelho.`, erro)
  }
}
