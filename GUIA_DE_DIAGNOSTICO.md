# 🔍 Guia de Diagnóstico - RotasApp

## Problema: Locais de origem/destino e informações do mapa não aparecem

Este guia vai te ajudar a identificar e resolver o problema.

---

## ✅ Checklist de Verificação

### 1. Verificar se o servidor Flask está rodando

**Problema mais comum:** O servidor Flask não está em execução.

**Solução:**
```bash
# No terminal, navegue até a pasta do projeto
cd C:\Users\RONAYRA\Desktop\BENJAMIM\trabalho_estruturadedados2

# Execute o servidor Flask
python app.py
```

**Como verificar se está rodando:**
- Você deve ver uma mensagem no terminal como:
  ```
   * Running on http://127.0.0.1:5000
   * Running on http://0.0.0.0:5000
  ```
- Acesse `http://localhost:5000/api/mapa-completo` no navegador
  - Deve retornar um JSON com `grafo` e `coordenadas`

---

### 2. Verificar se as dependências estão instaladas

**Comando:**
```bash
pip install -r requirements.txt
```

**Verifique se instalou:**
- Flask
- flask-cors

---

### 3. Verificar o Console do Navegador (MUITO IMPORTANTE!)

**Como abrir:**
- Pressione `F12` no navegador
- Ou clique com botão direito > "Inspecionar" > Aba "Console"

**O que procurar:**

✅ **Se estiver funcionando, você verá:**
```
🚀 RotasApp iniciado! Carregando mapa...
📡 Fazendo requisição para /api/mapa-completo...
✅ Mapa carregado: {A: {...}, B: {...}, ...}
✅ Coordenadas carregadas: {A: {...}, B: {...}, ...}
✅ Mapa desenhado no SVG
✅ Selects preenchidos com vértices: ["A", "B", "C", ...]
```

❌ **Se houver erro, você verá algo como:**

**Erro de CORS (Cross-Origin):**
```
Access to fetch at 'http://localhost:5000/api/mapa-completo' from origin '...' 
has been blocked by CORS policy
```
**Solução:** Verifique se `flask-cors` está instalado e se o `app.py` tem `CORS(app)`

**Erro de Rede:**
```
Failed to fetch
ERR_CONNECTION_REFUSED
```
**Solução:** O servidor Flask não está rodando. Execute `python app.py`

**Erro 404:**
```
Erro HTTP: 404
```
**Solução:** Verifique se a rota `/api/mapa-completo` existe no `app.py`

---

### 4. Verificar se o arquivo main.js está sendo carregado

**No Console do Navegador (F12 > Console), digite:**
```javascript
console.log(typeof grafo)
```

**Resultados possíveis:**
- `"undefined"` → O JavaScript não carregou os dados ainda ou houve erro
- `"object"` → O JavaScript carregou! O problema pode ser na exibição

**Verificar se o script está carregando:**
- Abra o navegador > F12 > Aba "Network" (Rede)
- Recarregue a página (F5)
- Procure por `main.js` na lista
  - Deve aparecer com status `200` (OK)
  - Se aparecer `404`, o arquivo não está sendo encontrado

---

### 5. Verificar os elementos HTML no DevTools

**Como fazer:**
1. Pressione `F12`
2. Vá na aba "Elements" (Elementos)
3. Procure por:
   - `<select id="partida">` - Deve existir
   - `<select id="chegada">` - Deve existir
   - `<div id="info-mapa">` - Deve existir

**Se os elementos não tiverem opções dentro:**
- Abra o Console (F12 > Console)
- Digite: `document.getElementById('partida').innerHTML`
- Se estiver vazio, significa que `preencherSelects()` não executou ou falhou

---

## 🐛 Passos para Resolver

### Passo 1: Iniciar o Servidor Flask

```bash
python app.py
```

Mantenha o terminal aberto! O servidor deve continuar rodando.

### Passo 2: Abrir o Navegador

Acesse: `http://localhost:5000`

**IMPORTANTE:** Não use `file://` para abrir o HTML diretamente. O JavaScript precisa fazer requisições HTTP para o Flask, o que só funciona com um servidor web rodando.

### Passo 3: Verificar o Console (F12)

Se houver erros, copie e cole a mensagem completa aqui para análise.

### Passo 4: Testar a API Diretamente

Abra no navegador:
```
http://localhost:5000/api/mapa-completo
```

**Resultado esperado:**
```json
{
  "grafo": {
    "A": {"B": 4, "C": 2},
    "B": {"A": 4, "C": 1, "D": 5},
    ...
  },
  "coordenadas": {
    "A": {"x": 100, "y": 150},
    "B": {"x": 300, "y": 150},
    ...
  }
}
```

Se não retornar isso, há um problema no backend.

---

## 💡 Dicas Adicionais

1. **Sempre abra o Console (F12)** quando algo não funcionar
2. **Mantenha o terminal do Flask aberto** enquanto usa a aplicação
3. **Recarregue a página (F5)** após fazer alterações no código
4. **Limpe o cache do navegador** (Ctrl+Shift+Del) se houver comportamento estranho

---

## 📞 Se o Problema Persistir

Envie as seguintes informações:

1. **Mensagens do Console do Navegador (F12 > Console)**
   - Copie todas as mensagens, incluindo erros (em vermelho)

2. **Mensagens do Terminal do Flask**
   - O que aparece quando você executa `python app.py`?

3. **Resultado da API:**
   - O que aparece quando acessa `http://localhost:5000/api/mapa-completo`?

4. **Sistema Operacional e Navegador:**
   - Windows, Linux, Mac?
   - Chrome, Firefox, Edge?

---

## ✅ Resumo Rápido

1. ✅ Servidor Flask rodando? (`python app.py`)
2. ✅ Dependências instaladas? (`pip install -r requirements.txt`)
3. ✅ Acessando via `http://localhost:5000` (não `file://`)?
4. ✅ Console do navegador (F12) mostra erros?
5. ✅ API retorna JSON? (`http://localhost:5000/api/mapa-completo`)

Se todos esses passos estão corretos e ainda não funciona, o problema pode ser mais específico. Envie os logs do console!

