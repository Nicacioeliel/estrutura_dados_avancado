"""
================================================================================
ROTASAPP - BACKEND (FLASK)
================================================================================

DESCRIÇÃO GERAL:
    Este é o backend da aplicação RotasApp, construído com Flask (framework
    web do Python). O backend tem duas responsabilidades principais:
    
    1. FASE 1: Servir o mapa completo com todos os pontos e ruas
    2. FASE 2: Calcular o caminho mais curto usando o algoritmo de Dijkstra
    
ESTRUTURA DE DADOS UTILIZADA:
    - GRAFO: Representado como um dicionário de dicionários (adjacency list)
    - COORDENADAS: Dicionário mapeando vértices para coordenadas (x, y) visuais
    - GRAFOS SÃO: Uma estrutura não-linear que representa relações entre 
      objetos. Cada objeto é um VÉRTICE (nó) e as relações são ARESTAS (edges).
      Se as arestas têm pesos (distâncias), chamamos de GRAFO PONDERADO.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS

# ============================================================================
# CONCEITO: CORS (Cross-Origin Resource Sharing)
# ============================================================================
# Por padrão, navegadores bloqueiam requisições JavaScript de um domínio para
# outro. Como nosso HTML estará rodando localmente (file:// ou localhost) e
# o Flask em outra porta, precisamos habilitar CORS para permitir a comunicação.
# 
# IMPLEMENTAÇÃO: Flask-CORS permite que o backend aceite requisições de
# qualquer origem (origem = protocolo + domínio + porta).
#
# CONEXÃO: Sem CORS, o JavaScript no frontend não conseguiria chamar as APIs
# /api/mapa-completo e /api/caminho-mais-curto. O navegador bloquearia com
# erro "CORS policy".

app = Flask(__name__)
CORS(app)  # Habilita requisições de qualquer origem


# ============================================================================
# CONCEITO: ESTRUTURA DE DADOS - GRAFO COMO DICIONÁRIO DE DICIONÁRIOS
# ============================================================================
# Em Python, podemos representar um grafo ponderado (com pesos nas arestas)
# usando um dicionário onde:
#   - CHAVE: Nome do vértice (origem)
#   - VALOR: Outro dicionário onde:
#       * CHAVE: Vértice destino
#       * VALOR: Peso da aresta (distância, tempo, custo, etc.)
#
# Exemplo: grafo["A"]["B"] = 5 significa: de A para B, o peso é 5.
#
# IMPLEMENTAÇÃO: Esta estrutura é chamada de "adjacency list" (lista de 
# adjacência). É mais eficiente em memória do que matrizes de adjacência
# quando o grafo é esparso (poucas arestas).
#
# CONEXÃO: Esta é a estrutura que alimenta o algoritmo de Dijkstra. Ele
# precisa consultar os vizinhos de cada vértice e seus respectivos pesos.
# ============================================================================

# Grafo representando o mapa de ruas
# Estrutura: {vértice_origem: {vértice_destino: peso_distância}}
# 
# CONCEITO: Grafo Expandido com 8 Vértices e 21+ Arestas
#     Expandimos o grafo para ter mais complexidade e permitir mais opções
#     de rotas. Um grafo com mais vértices e arestas oferece mais caminhos
#     alternativos, tornando o algoritmo de Dijkstra mais interessante de
#     visualizar e testar.
#
# IMPLEMENTAÇÃO: Criamos 8 vértices (A até H) com múltiplas conexões entre
# eles. O grafo é não-direcionado (se A conecta B, então B conecta A) e
# ponderado (cada aresta tem um peso representando distância/custo).
#
# CONEXÃO: Com mais vértices e arestas, o usuário pode testar diferentes
# rotas e ver como o Dijkstra escolhe o caminho mais curto entre várias
# opções possíveis.

grafo = {
    "A": {"B": 4, "C": 2, "D": 7, "E": 12},
    "B": {"A": 4, "C": 1, "D": 5, "E": 3, "F": 9},
    "C": {"A": 2, "B": 1, "D": 8, "E": 10, "F": 6, "G": 11},
    "D": {"A": 7, "B": 5, "C": 8, "E": 2, "F": 6, "G": 4},
    "E": {"A": 12, "B": 3, "C": 10, "D": 2, "F": 3, "G": 5, "H": 8},
    "F": {"B": 9, "C": 6, "D": 6, "E": 3, "G": 7, "H": 4},
    "G": {"C": 11, "D": 4, "E": 5, "F": 7, "H": 3},
    "H": {"E": 8, "F": 4, "G": 3}
}


# ============================================================================
# CONCEITO: COORDENADAS VISUAIS (Representação Espacial)
# ============================================================================
# Além do grafo abstrato (relações lógicas), precisamos armazenar informações
# VISUAIS: onde cada vértice será desenhado na tela (SVG).
#
# ESTRUTURA DE DADOS: Dicionário simples mapeando vértice -> (x, y)
#   - x, y: Coordenadas em pixels dentro do canvas SVG (ex: 0-800 pixels)
#
# IMPLEMENTAÇÃO: Armazenamos as coordenadas em um dicionário separado do grafo.
# Isso segue o princípio de SEPARAÇÃO DE RESPONSABILIDADES:
#   - grafo: Lógica de conexões e pesos (usado pelo Dijkstra)
#   - coordenadas: Apenas visualização (usado pelo SVG)
#
# CONEXÃO: O frontend JavaScript precisa dessas coordenadas para desenhar
# os pontos no SVG. Sem elas, não saberíamos onde posicionar cada vértice
# na tela. Esta API retorna AMBAS as estruturas (grafo + coordenadas).
# ============================================================================

# Coordenadas visuais (x, y) para cada vértice no SVG
# 
# CONCEITO: Distribuição Espacial dos Vértices
#     As coordenadas (x, y) definem onde cada vértice será posicionado no
#     canvas SVG. Distribuímos os 8 vértices de forma equilibrada para criar
#     um mapa visualmente agradável e fácil de entender.
#
# IMPLEMENTAÇÃO: 
#     - Usamos coordenadas de 0 a 800 (largura) e 0 a 500 (altura) do SVG
#     - Distribuímos os vértices em uma grade/forma que facilite visualizar
#       as conexões e rotas
#     - Vértices próximos no grafo tendem a estar próximos visualmente
#
# CONEXÃO: Uma boa distribuição espacial facilita a compreensão do grafo
# e torna mais fácil identificar visualmente quais rotas são mais curtas
# ou mais longas.

coordenadas = {
    "A": {"x": 100, "y": 100},   # Canto superior esquerdo
    "B": {"x": 250, "y": 100},   # Centro superior esquerdo
    "C": {"x": 150, "y": 200},   # Centro esquerdo
    "D": {"x": 400, "y": 150},   # Centro superior
    "E": {"x": 550, "y": 200},   # Centro direito
    "F": {"x": 650, "y": 100},   # Canto superior direito
    "G": {"x": 500, "y": 300},   # Centro inferior direito
    "H": {"x": 700, "y": 250}    # Canto direito central
}


# ============================================================================
# ALGORITMO: DIJKSTRA - Encontrar Caminho Mais Curto
# ============================================================================
# CONCEITO: Algoritmo de Dijkstra é um algoritmo guloso (greedy) que encontra
# o caminho de menor custo entre um vértice inicial e todos os outros vértices
# em um grafo ponderado com pesos não-negativos.
#
# COMO FUNCIONA:
#   1. Mantém um conjunto de vértices visitados
#   2. Mantém distâncias mínimas conhecidas até cada vértice
#   3. A cada passo, escolhe o vértice NÃO visitado com menor distância
#   4. "Relaxa" as arestas: atualiza distâncias dos vizinhos se encontrar
#      um caminho mais curto
#   5. Repete até visitar o destino (ou todos os vértices)
#
# ESTRUTURAS UTILIZADAS:
#   - distancias: Dicionário {vértice: distância_mínima} - Armazena a menor
#     distância conhecida até cada vértice a partir da origem
#   - anterior: Dicionário {vértice: vértice_anterior} - Para reconstruir
#     o caminho. Armazena qual vértice veio antes de cada um no caminho ótimo
#   - visitados: Set (conjunto) - Mantém vértices já processados
#
# IMPLEMENTAÇÃO: Esta função implementa Dijkstra e retorna o caminho mais
# curto como uma lista de vértices [origem, ..., destino].
#
# CONEXÃO: Esta função é chamada pela rota /api/caminho-mais-curto quando
# o usuário seleciona origem e destino no frontend.
# ============================================================================

def dijkstra(grafo, origem, destino):
    """
    Encontra o caminho mais curto entre origem e destino usando Dijkstra.
    
    Parâmetros:
        grafo: Dicionário representando o grafo (adjacency list)
        origem: Vértice de partida
        destino: Vértice de chegada
    
    Retorna:
        Lista de vértices representando o caminho mais curto
        ou None se não houver caminho
    """
    
    # ========================================================================
    # INICIALIZAÇÃO: Preparar estruturas de dados para o algoritmo
    # ========================================================================
    # CONCEITO: Na programação, "inicializar" significa dar valores iniciais
    # às variáveis antes de usá-las. Aqui, inicializamos as estruturas que
    # Dijkstra precisa para funcionar.
    
    # distancias: Armazena a menor distância conhecida até cada vértice.
    # Inicialmente, apenas a origem tem distância 0 (estamos lá!).
    # Todos os outros começam com infinito (ainda não descobrimos como chegar).
    distancias = {v: float('inf') for v in grafo}
    distancias[origem] = 0  # Distância de origem para origem é zero
    
    # anterior: Para reconstruir o caminho depois, precisamos lembrar
    # "qual vértice veio antes" de cada um no caminho ótimo.
    # Inicialmente, ninguém tem anterior (None).
    anterior = {v: None for v in grafo}
    
    # visitados: Set (conjunto) de vértices já processados pelo algoritmo.
    # Set é uma estrutura de dados que armazena elementos únicos sem ordem.
    # Usamos set porque precisamos verificar rapidamente se um vértice
    # já foi visitado (operações O(1) em média).
    visitados = set()
    
    # ========================================================================
    # LOOP PRINCIPAL: Processar vértices até encontrar o destino
    # ========================================================================
    # CONCEITO: Algoritmo iterativo. Repetimos o mesmo processo até que
    # todas as distâncias estejam otimizadas ou encontremos o destino.
    
    while True:
        # ====================================================================
        # PASSO 1: Escolher o vértice NÃO visitado com menor distância
        # ====================================================================
        # CONCEITO: Estratégia gulosa (greedy). Sempre escolhemos o vértice
        # mais próximo que ainda não foi processado. Isso garante que
        # quando processarmos um vértice, já encontramos o caminho mais curto.
        #
        # IMPLEMENTAÇÃO: Filtramos vértices não visitados e escolhemos o
        # de menor distância usando min() com uma função lambda (função
        # anônima que retorna a chave de comparação).
        
        # Encontrar vértice não visitado com menor distância
        vertice_atual = None
        menor_distancia = float('inf')
        
        for v in grafo:
            if v not in visitados and distancias[v] < menor_distancia:
                menor_distancia = distancias[v]
                vertice_atual = v
        
        # Se não encontrou nenhum vértice (todos visitados ou inacessíveis),
        # não há caminho possível.
        if vertice_atual is None:
            return None
        
        # Se chegamos ao destino, podemos parar! Já encontramos o caminho.
        if vertice_atual == destino:
            break
        
        # Marcar vértice atual como visitado
        visitados.add(vertice_atual)
        
        # ====================================================================
        # PASSO 2: "Relaxar" arestas - Atualizar distâncias dos vizinhos
        # ====================================================================
        # CONCEITO: "Relaxar uma aresta" significa verificar se conseguimos
        # chegar em um vizinho por um caminho mais curto passando pelo
        # vértice atual.
        #
        # Se distância[atual] + peso(aresta) < distância[vizinho]:
        #   Encontramos um caminho mais curto! Atualizamos.
        #
        # IMPLEMENTAÇÃO: Percorremos todos os vizinhos do vértice atual
        # e verificamos se o caminho passando por ele é melhor.
        
        # Para cada vizinho do vértice atual
        if vertice_atual in grafo:
            for vizinho, peso in grafo[vertice_atual].items():
                # Calcular distância até vizinho passando pelo vértice atual
                distancia_atualizada = distancias[vertice_atual] + peso
                
                # Se encontramos um caminho mais curto, atualizar!
                if distancia_atualizada < distancias[vizinho]:
                    distancias[vizinho] = distancia_atualizada
                    anterior[vizinho] = vertice_atual  # Lembrar caminho
    
    # ========================================================================
    # RECONSTRUÇÃO DO CAMINHO: Construir lista do caminho ótimo
    # ========================================================================
    # CONCEITO: O algoritmo calcula distâncias, mas não o caminho em si.
    # Usamos o dicionário 'anterior' para "voltar" do destino até a origem,
    # reconstruindo o caminho.
    #
    # IMPLEMENTAÇÃO: Começamos do destino e seguimos os "anteriores" até
    # chegar na origem. Depois, revertemos a lista para ter origem -> destino.
    
    caminho = []
    vertice = destino
    
    # "Voltar" do destino até a origem seguindo os 'anteriores'
    while vertice is not None:
        caminho.append(vertice)
        vertice = anterior[vertice]
    
    # Reverter para ter origem -> destino (estava destino -> origem)
    caminho.reverse()
    
    return caminho


# ============================================================================
# API 1: /api/mapa-completo
# ============================================================================
# CONCEITO: Endpoint RESTful. REST (Representational State Transfer) é um
# estilo arquitetural para comunicação entre cliente e servidor via HTTP.
# GET significa que estamos APENAS LENDO dados (não modificando).
#
# ESTRUTURA DE RESPOSTA JSON:
#   {
#       "grafo": {vértice: {vizinho: peso, ...}, ...},
#       "coordenadas": {vértice: {x: num, y: num}, ...}
#   }
#
# IMPLEMENTAÇÃO: Flask usa decoradores (@app.route) para mapear URLs a
# funções Python. Quando alguém acessa /api/mapa-completo, esta função roda.
#
# CONEXÃO: Esta é a FASE 1 do frontend. O JavaScript faz uma requisição
# GET para esta rota assim que a página carrega, recebe o grafo e as
# coordenadas, e desenha todo o mapa no SVG antes que o usuário interaja.
# ============================================================================

@app.route('/api/mapa-completo', methods=['GET'])
def obter_mapa_completo():
    """
    Retorna o grafo completo e as coordenadas visuais de todos os vértices.
    Esta API é chamada quando a página carrega para desenhar o mapa inicial.
    """
    
    # CONCEITO: jsonify() é uma função do Flask que converte estruturas
    # Python (dict, list) para formato JSON (JavaScript Object Notation).
    # JSON é um formato de texto universal para troca de dados entre
    # frontend e backend.
    #
    # IMPLEMENTAÇÃO: Criamos um dicionário com as duas estruturas de dados
    # que o frontend precisa: o grafo (para lógica) e as coordenadas
    # (para visualização).
    #
    # CONEXÃO: O JavaScript recebe este JSON e extrai 'grafo' e 'coordenadas'
    # para desenhar o mapa SVG.
    
    resposta = {
        "grafo": grafo,
        "coordenadas": coordenadas
    }
    
    return jsonify(resposta)


# ============================================================================
# API 2: /api/caminho-mais-curto
# ============================================================================
# CONCEITO: Esta é uma rota que aceita PARÂMETROS da requisição. Quando o
# usuário seleciona origem e destino no frontend, o JavaScript envia esses
# valores para o backend via query parameters ou JSON no body.
#
# ESTRUTURA DE RESPOSTA JSON:
#   {
#       "caminho": ["origem", "intermediário", ..., "destino"],
#       "distancia": número_total
#   }
#
# IMPLEMENTAÇÃO: Recebemos 'partida' e 'chegada' da requisição, validamos,
# executamos Dijkstra, calculamos a distância total e retornamos o resultado.
#
# CONEXÃO: Esta é a FASE 2. Quando o usuário clica em "Calcular Rota",
# o JavaScript chama esta API, recebe o caminho e destaca no SVG as ruas
# que fazem parte da rota mais curta.
# ============================================================================

@app.route('/api/caminho-mais-curto', methods=['POST', 'GET'])
def calcular_caminho_mais_curto():
    """
    Calcula o caminho mais curto entre dois vértices usando Dijkstra.
    
    Parâmetros esperados (via JSON ou query string):
        - partida: Vértice de origem
        - chegada: Vértice de destino
    
    Retorna JSON com:
        - caminho: Lista de vértices do caminho mais curto
        - distancia: Distância total do caminho
    """
    
    # ========================================================================
    # EXTRAÇÃO DE PARÂMETROS: Receber dados da requisição
    # ========================================================================
    # CONCEITO: Flask permite receber dados de duas formas:
    #   1. Query parameters: ?partida=A&chegada=B (GET)
    #   2. JSON body: {"partida": "A", "chegada": "B"} (POST)
    #
    # IMPLEMENTAÇÃO: Tentamos ambos os métodos para flexibilidade.
    # request.args: Parâmetros da URL (GET)
    # request.json: Corpo JSON da requisição (POST)
    # request.get_json(): Método seguro que retorna None se não houver JSON
    
    # Tentar obter parâmetros do JSON (POST) ou query string (GET)
    if request.method == 'POST':
        dados = request.get_json() or {}
        partida = dados.get('partida') or request.args.get('partida')
        chegada = dados.get('chegada') or request.args.get('chegada')
    else:
        partida = request.args.get('partida')
        chegada = request.args.get('chegada')
    
    # ========================================================================
    # VALIDAÇÃO: Verificar se os parâmetros foram fornecidos
    # ========================================================================
    # CONCEITO: Validação é essencial em programação. Não podemos confiar
    # que o cliente (frontend) sempre enviará dados corretos. Precisamos
    # verificar antes de processar.
    #
    # IMPLEMENTAÇÃO: Se partida ou chegada forem None (não fornecidos),
    # retornamos um erro HTTP 400 (Bad Request) indicando que faltam dados.
    
    if not partida or not chegada:
        return jsonify({
            "erro": "Parâmetros 'partida' e 'chegada' são obrigatórios"
        }), 400
    
    # Verificar se os vértices existem no grafo
    if partida not in grafo or chegada not in grafo:
        return jsonify({
            "erro": f"Vértices inválidos. Vértices disponíveis: {list(grafo.keys())}"
        }), 400
    
    # Se origem e destino são iguais, retornar caminho trivial
    if partida == chegada:
        return jsonify({
            "caminho": [partida],
            "distancia": 0
        })
    
    # ========================================================================
    # EXECUÇÃO DO DIJKSTRA: Calcular caminho mais curto
    # ========================================================================
    # CONCEITO: Chamamos a função dijkstra() que implementamos anteriormente.
    # Ela retorna uma lista de vértices representando o caminho, ou None
    # se não houver caminho.
    
    caminho = dijkstra(grafo, partida, chegada)
    
    if caminho is None:
        return jsonify({
            "erro": f"Não foi possível encontrar um caminho de {partida} para {chegada}"
        }), 404
    
    # ========================================================================
    # CÁLCULO DA DISTÂNCIA TOTAL: Somar pesos do caminho
    # ========================================================================
    # CONCEITO: O caminho é uma lista de vértices. Para calcular a distância
    # total, precisamos somar os pesos das arestas entre vértices consecutivos.
    #
    # IMPLEMENTAÇÃO: Iteramos pelo caminho e somamos grafo[v1][v2] para cada
    # par de vértices consecutivos (v1, v2).
    
    distancia_total = 0
    for i in range(len(caminho) - 1):
        v_atual = caminho[i]
        v_proximo = caminho[i + 1]
        distancia_total += grafo[v_atual][v_proximo]
    
    # ========================================================================
    # RESPOSTA JSON: Retornar resultado para o frontend
    # ========================================================================
    # CONCEITO: Criamos um dicionário com os dados que o frontend precisa:
    # o caminho (lista de vértices) e a distância total.
    #
    # IMPLEMENTAÇÃO: jsonify() converte para JSON automaticamente.
    #
    # CONEXÃO: O JavaScript recebe esta resposta e usa o campo 'caminho'
    # para destacar as arestas no SVG que fazem parte da rota mais curta.
    
    resposta = {
        "caminho": caminho,
        "distancia": distancia_total
    }
    
    return jsonify(resposta)


# ============================================================================
# ROTA PRINCIPAL: Página HTML
# ============================================================================
# CONCEITO: Esta rota serve o arquivo HTML estático para o navegador.
# Quando o usuário acessa http://localhost:5000/, ele recebe o index.html.
#
# IMPLEMENTAÇÃO: Flask procura arquivos na pasta 'static' (para CSS/JS)
# e na pasta 'templates' (para HTML). Por padrão, Flask não serve arquivos
# HTML diretamente da raiz. Usaremos send_from_directory para servir o
# index.html da pasta atual ou criaremos uma pasta 'templates'.
#
# CONEXÃO: Esta é a primeira coisa que o navegador carrega. Depois, o HTML
# carrega os scripts JavaScript que chamam as APIs /api/mapa-completo e
# /api/caminho-mais-curto.
# ============================================================================

@app.route('/')
def index():
    """
    Serve a página HTML principal da aplicação.
    """
    from flask import send_from_directory
    import os
    
    # Enviar o arquivo index.html do diretório atual
    return send_from_directory(os.path.dirname(os.path.abspath(__file__)), 'index.html')


# ============================================================================
# ROTAS PARA ARQUIVOS ESTÁTICOS (CSS e JavaScript)
# ============================================================================
# CONCEITO: Servir Arquivos Estáticos
#     Por padrão, o Flask procura arquivos estáticos (CSS, JS, imagens) na
#     pasta 'static/'. Como nossos arquivos estão na raiz do projeto, precisamos
#     criar rotas específicas para servi-los.
#
# IMPLEMENTAÇÃO: Criamos rotas para /main.js e /style.css que enviam os
# arquivos correspondentes do diretório atual.
#
# CONEXÃO: Quando o navegador carrega o index.html, ele faz requisições para
# /main.js e /style.css. Sem essas rotas, o Flask retorna 404 (NOT FOUND).
# Com essas rotas, os arquivos são servidos corretamente.
# ============================================================================

@app.route('/main.js')
def serve_main_js():
    """
    Serve o arquivo JavaScript principal (main.js).
    """
    from flask import send_from_directory
    import os
    
    # CONCEITO: send_from_directory
    #     Envia um arquivo do sistema de arquivos para o cliente HTTP.
    #     É seguro porque permite especificar exatamente qual diretório
    #     pode ser acessado (evita acesso a arquivos fora do projeto).
    #
    # IMPLEMENTAÇÃO:
    #     - os.path.dirname(os.path.abspath(__file__)): Obtém o diretório
    #       onde está o app.py (diretório raiz do projeto)
    #     - 'main.js': Nome do arquivo a ser enviado
    #
    # CONEXÃO: Quando o navegador acessa http://localhost:5000/main.js,
    # esta função retorna o conteúdo do arquivo main.js.
    
    return send_from_directory(os.path.dirname(os.path.abspath(__file__)), 'main.js')


@app.route('/style.css')
def serve_style_css():
    """
    Serve o arquivo CSS (style.css).
    """
    from flask import send_from_directory
    import os
    
    # CONCEITO: Mesmo conceito da rota anterior, mas para o arquivo CSS.
    #
    # IMPLEMENTAÇÃO: Envia o arquivo style.css do diretório raiz do projeto.
    #
    # CONEXÃO: Quando o navegador carrega o index.html, ele faz uma
    # requisição para /style.css. Esta rota responde com o conteúdo do
    # arquivo CSS, permitindo que os estilos sejam aplicados à página.
    
    return send_from_directory(os.path.dirname(os.path.abspath(__file__)), 'style.css')


# ============================================================================
# SERVIDOR: Ponto de entrada da aplicação
# ============================================================================
# CONCEITO: Quando executamos um script Python diretamente (não importado),
# a variável especial __name__ recebe o valor "__main__". Isso permite
# diferenciar se o arquivo está sendo executado ou importado.
#
# IMPLEMENTAÇÃO: app.run() inicia o servidor web Flask. Ele fica "escutando"
# requisições HTTP na porta especificada (5000 por padrão).
#
# CONEXÃO: Este é o comando que "liga" o servidor. Após executar este script,
# o backend estará disponível em http://localhost:5000 e o frontend poderá
# fazer requisições para as APIs.
# ============================================================================

if __name__ == '__main__':
    # CONCEITO: Modo debug=True habilita:
    #   - Recarregamento automático quando o código muda
    #   - Mensagens de erro detalhadas no navegador
    # 
    # ATENÇÃO: Use apenas em desenvolvimento! Em produção, defina debug=False
    # por questões de segurança.
    
    app.run(debug=True, host='0.0.0.0', port=5000)

