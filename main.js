/**
 * ============================================================================
 * ROTASAPP - FRONTEND (JAVASCRIPT)
 * ============================================================================
 * 
 * DESCRIÇÃO GERAL:
 *     Este é o arquivo JavaScript principal da aplicação RotasApp. Ele é
 *     responsável por toda a interação entre o usuário, o frontend (HTML/SVG)
 *     e o backend (Flask/APIs). O JavaScript funciona como a "cola" que une
 *     a interface visual com a lógica de negócio do servidor.
 * 
 * ESTRUTURA DE DADOS UTILIZADA:
 *     - OBJETOS JAVASCRIPT: Para armazenar o grafo e coordenadas recebidos
 *       do backend
 *     - ARRAYS: Para armazenar listas de vértices (caminhos, opções)
 *     - DOM (Document Object Model): Árvore que representa os elementos HTML
 * 
 * FUNCIONALIDADES PRINCIPAIS:
 *     1. FASE 1: Carregar mapa completo ao iniciar a página
 *     2. FASE 2: Calcular e visualizar rota mais curta quando usuário
 *        seleciona origem e destino
 * 
 * CONCEITO: JavaScript e Programação Assíncrona
 *     JavaScript é uma linguagem de programação que roda no navegador. Ela
 *     permite manipular elementos HTML dinamicamente e fazer requisições HTTP
 *     para APIs (programação assíncrona com Promises/async-await ou callbacks).
 * ============================================================================
 */

// ============================================================================
// CONCEITO: VARIÁVEIS GLOBAIS - Estado da Aplicação
// ============================================================================
// CONCEITO: Variáveis globais são variáveis acessíveis em qualquer lugar do
// código JavaScript neste arquivo. Elas armazenam o "estado" da aplicação,
// ou seja, dados que precisamos lembrar durante toda a execução.
//
// ESTRUTURA DE DADOS:
//   - grafo: Objeto JavaScript que armazena a estrutura do grafo recebida
//     do backend (adjacency list)
//   - coordenadas: Objeto JavaScript mapeando vértices para posições (x, y)
//     no SVG
//
// IMPLEMENTAÇÃO: Inicialmente vazias (null), serão preenchidas quando
// carregarmos os dados da API /api/mapa-completo.
//
// CONEXÃO: Essas variáveis são atualizadas na FASE 1 (carregamento do mapa)
// e usadas na FASE 2 (cálculo de rota) e na visualização SVG.
// ============================================================================

// Armazenar o grafo completo recebido do backend
let grafo = null;

// Armazenar as coordenadas visuais (x, y) de cada vértice
let coordenadas = null;

// Armazenar o caminho atual destacado no mapa (para poder limpar depois)
let caminhoAtualDestacado = [];


// ============================================================================
// CONCEITO: FUNÇÃO - Bloco de Código Reutilizável
// ============================================================================
// CONCEITO: Uma função é um bloco de código que executa uma tarefa específica
// e pode ser chamada múltiplas vezes. Funções ajudam a organizar código e
// evitar repetição (princípio DRY - Don't Repeat Yourself).
//
// IMPLEMENTAÇÃO: Usamos a sintaxe de "arrow function" (=>) do JavaScript
// moderno. É equivalente a: function nomeFuncao() { ... }
//
// CONEXÃO: Esta função será chamada assim que a página HTML carregar
// completamente (evento DOMContentLoaded).
// ============================================================================

/**
 * Função principal executada quando a página carrega
 * 
 * CONCEITO: Event Listener (Ouvinte de Eventos)
 *     O navegador dispara eventos quando certas ações ocorrem:
 *     - DOMContentLoaded: Quando o HTML foi completamente carregado e parseado
 *     - click: Quando o usuário clica em um elemento
 *     - submit: Quando um formulário é submetido
 * 
 * IMPLEMENTAÇÃO: addEventListener() registra uma função para ser executada
 * quando um evento ocorre. Passamos o nome do evento e a função callback
 * (função que será chamada quando o evento acontecer).
 * 
 * CONEXÃO: Precisamos esperar o DOM carregar antes de tentar acessar
 * elementos HTML via JavaScript. Se tentarmos acessar antes, receberemos
 * erros de "elemento não encontrado".
 */
document.addEventListener('DOMContentLoaded', function() {
    // CONCEITO: Console.log() é usado para depuração (debug). Ele imprime
    // mensagens no console do navegador (F12 > Console).
    // 
    // IMPLEMENTAÇÃO: Quando a página carrega, esta mensagem aparece no console.
    // 
    // CONEXÃO: Ajuda a entender o fluxo de execução do código e identificar
    // problemas durante o desenvolvimento.
    console.log('🚀 RotasApp iniciado! Carregando mapa...');
    
    // Chamar função que carrega o mapa completo (FASE 1)
    carregarMapaCompleto();
    
    // Configurar evento do formulário (FASE 2)
    configurarFormulario();
    
    // Configurar botão de limpar rota
    configurarBotaoLimpar();
});


// ============================================================================
// FASE 1: CARREGAR MAPA COMPLETO
// ============================================================================

/**
 * Carrega o mapa completo do backend e desenha no SVG
 * 
 * CONCEITO: Requisição HTTP Assíncrona (API Fetch)
 *     Quando fazemos uma requisição HTTP (GET, POST, etc.), o navegador
 *     envia a requisição para o servidor, mas NÃO espera a resposta
 *     imediatamente (isso bloquearia a interface). Em vez disso, a requisição
 *     é "assíncrona": continuamos executando código e, quando a resposta
 *     chega, executamos uma função callback.
 * 
 * IMPLEMENTAÇÃO: Usamos fetch() que retorna uma Promise. Promise é uma
 * estrutura que representa uma operação assíncrona que pode completar no
 * futuro. Usamos .then() para executar código quando a Promise resolve
 * (sucesso) e .catch() para tratar erros.
 * 
 * CONEXÃO: Esta é a FASE 1. Fazemos uma requisição GET para
 * /api/mapa-completo, recebemos o grafo e coordenadas, e então desenhamos
 * todo o mapa no SVG antes que o usuário possa interagir.
 */
async function carregarMapaCompleto() {
    try {
        // CONCEITO: async/await é uma forma mais moderna e legível de lidar
        // com código assíncrono. A palavra-chave 'async' antes de 'function'
        // indica que a função contém operações assíncronas. 'await' pausa a
        // execução até que a Promise resolva.
        //
        // IMPLEMENTAÇÃO: fetch() faz uma requisição HTTP GET para a URL
        // especificada. Por padrão, fetch faz GET. Retorna uma Promise que
        // resolve com um objeto Response.
        //
        // CONEXÃO: Estamos chamando a API do backend Flask que retorna o
        // grafo completo e as coordenadas.
        
        console.log('📡 Fazendo requisição para /api/mapa-completo...');
        const resposta = await fetch('http://localhost:5000/api/mapa-completo');
        
        // CONCEITO: Verificação de Status HTTP
        //     Códigos de status HTTP indicam o resultado da requisição:
        //     - 200: Sucesso (OK)
        //     - 400: Erro do cliente (Bad Request)
        //     - 404: Não encontrado (Not Found)
        //     - 500: Erro do servidor (Internal Server Error)
        //
        // IMPLEMENTAÇÃO: Verificamos se a resposta foi bem-sucedida (status 200-299).
        // Se não foi, lançamos um erro.
        //
        // CONEXÃO: Se o backend retornar erro (ex: servidor não está rodando),
        // precisamos tratar adequadamente para não quebrar a aplicação.
        
        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }
        
        // CONCEITO: JSON (JavaScript Object Notation)
        //     JSON é um formato de texto para troca de dados. É semelhante à
        //     sintaxe de objetos JavaScript, mas é apenas texto. Precisamos
        //     "parsear" (converter) o JSON em objetos JavaScript.
        //
        // IMPLEMENTAÇÃO: .json() é um método do objeto Response que lê o corpo
        // da resposta (texto JSON) e converte em objeto JavaScript. Retorna
        // uma Promise.
        //
        // CONEXÃO: O backend Flask retorna JSON via jsonify(). Precisamos
        // converter esse JSON em objetos JavaScript para poder usar no código.
        
        const dados = await resposta.json();
        
        // CONCEITO: Atribuição de Variáveis Globais
        //     Agora que recebemos os dados do backend, armazenamos nas
        //     variáveis globais para uso posterior.
        //
        // IMPLEMENTAÇÃO: Atribuímos os campos 'grafo' e 'coordenadas' do JSON
        // para as variáveis globais.
        //
        // CONEXÃO: Essas variáveis serão usadas para:
        //   - Preencher os selects (dropdowns) de origem/destino
        //   - Desenhar o mapa no SVG
        //   - Calcular rotas (usando o grafo)
        
        grafo = dados.grafo;
        coordenadas = dados.coordenadas;
        
        console.log('✅ Mapa carregado:', grafo);
        console.log('✅ Coordenadas carregadas:', coordenadas);
        
        // Agora que temos os dados, podemos desenhar o mapa e preencher formulários
        desenharMapa();
        preencherSelects();
        atualizarInfoMapa();
        
    } catch (erro) {
        // CONCEITO: Tratamento de Erros
        //     Sempre que fazemos operações que podem falhar (requisições HTTP,
        //     acesso a arquivos, etc.), devemos tratar erros para não quebrar
        //     a aplicação.
        //
        // IMPLEMENTAÇÃO: catch() captura erros lançados no bloco try. Mostramos
        // uma mensagem amigável ao usuário via alert() e registramos o erro
        // no console para depuração.
        //
        // CONEXÃO: Se o backend não estiver rodando ou houver erro de rede,
        // o usuário verá uma mensagem de erro em vez de a página ficar quebrada.
        
        console.error('❌ Erro ao carregar mapa:', erro);
        
        // Exibir mensagem de erro na interface
        const infoDiv = document.getElementById('info-mapa');
        if (infoDiv) {
            infoDiv.innerHTML = `
                <div class="alert alert-danger small mb-0" role="alert">
                    <strong>❌ Erro ao carregar mapa!</strong><br>
                    ${erro.message || 'Erro desconhecido'}<br>
                    <small>Verifique se o servidor Flask está rodando em http://localhost:5000</small>
                </div>
            `;
        }
        
        // Mostrar alerta ao usuário
        alert(`Erro ao carregar o mapa!\n\n${erro.message || 'Erro desconhecido'}\n\nVerifique:\n1. Se o servidor Flask está rodando (python app.py)\n2. Se a URL está correta: http://localhost:5000\n3. Abra o console do navegador (F12) para mais detalhes`);
    }
}


// ============================================================================
// CONCEITO: DESENHO DO MAPA SVG
// ============================================================================

/**
 * Desenha o mapa completo no SVG (arestas e vértices)
 * 
 * CONCEITO: SVG e Manipulação Dinâmica do DOM
 *     SVG (Scalable Vector Graphics) é uma linguagem de marcação XML para
 *     gráficos vetoriais. Podemos criar elementos SVG dinamicamente via
 *     JavaScript manipulando o DOM (Document Object Model).
 * 
 * ESTRUTURA DE DADOS: DOM Tree
 *     O DOM é uma árvore onde cada elemento HTML/SVG é um nó. Podemos:
 *     - Criar novos nós (document.createElementNS)
 *     - Adicionar nós à árvore (appendChild)
 *     - Modificar atributos de nós (setAttribute)
 *     - Remover nós (removeChild)
 * 
 * IMPLEMENTAÇÃO: Criamos elementos SVG (<line>, <circle>, <text>) dinamicamente
 * e os adicionamos ao SVG principal.
 * 
 * CONEXÃO: Esta função é chamada na FASE 1 após receber o grafo e coordenadas
 * do backend. Ela desenha todas as ruas (arestas) e pontos (vértices) no mapa.
 */
function desenharMapa() {
    // CONCEITO: Verificação de Segurança
    //     Verificamos se grafo e coordenadas estão definidos antes de desenhar.
    //
    // IMPLEMENTAÇÃO: Se algum deles for null/undefined, não podemos desenhar.
    //
    // CONEXÃO: Previne erros em runtime se a API não retornou os dados corretamente.
    
    if (!grafo || typeof grafo !== 'object') {
        console.error('❌ Erro: grafo não está definido, não é possível desenhar o mapa');
        return;
    }
    
    if (!coordenadas || typeof coordenadas !== 'object') {
        console.error('❌ Erro: coordenadas não estão definidas, não é possível desenhar o mapa');
        return;
    }
    
    // CONCEITO: Seleção de Elementos DOM
    //     document.getElementById() é um método que retorna um elemento HTML
    //     pelo seu atributo 'id'. É uma das formas mais rápidas de acessar
    //     elementos (mais rápido que querySelector para IDs).
    //
    // IMPLEMENTAÇÃO: Obtemos referências aos grupos SVG onde vamos desenhar
    // os elementos. Separamos em grupos para facilitar manipulação:
    //   - arestas-grupo: Todas as linhas (ruas)
    //   - caminho-destacado-grupo: Caminho mais curto destacado
    //   - vertices-grupo: Todos os pontos (vértices)
    //
    // CONEXÃO: Usamos esses grupos para organizar os elementos SVG e poder
    // remover/destacar facilmente quando necessário.
    
    const svg = document.getElementById('mapa-svg');
    const grupoArestas = document.getElementById('arestas-grupo');
    const grupoVertices = document.getElementById('vertices-grupo');
    
    // Verificação de segurança: elementos SVG devem existir
    if (!svg || !grupoArestas || !grupoVertices) {
        console.error('❌ Erro: elementos SVG não encontrados no DOM');
        return;
    }
    
    // Limpar grupos antes de desenhar (caso já existam elementos)
    grupoArestas.innerHTML = '';
    grupoVertices.innerHTML = '';
    
    // CONCEITO: Iteração sobre Estruturas de Dados (Loops)
    //     Para desenhar todas as arestas e vértices, precisamos iterar sobre
    //     os dados do grafo e coordenadas.
    //
    // IMPLEMENTAÇÃO: Usamos for...in para iterar sobre as chaves de um objeto
    // JavaScript. Para cada vértice no grafo, desenhamos suas conexões.
    //
    // CONEXÃO: Percorremos o grafo (adjacency list) e para cada vértice,
    // desenhamos uma linha até cada um de seus vizinhos.
    
    // Desenhar todas as arestas (ruas)
    for (const vertice in grafo) {
        // CONCEITO: Iteração Aninhada
        //     Para cada vértice, iteramos sobre seus vizinhos (outro loop
        //     dentro do primeiro).
        //
        // IMPLEMENTAÇÃO: grafo[vertice] é um objeto onde as chaves são os
        // vértices vizinhos e os valores são os pesos. Iteramos sobre esses
        // vizinhos.
        //
        // CONEXÃO: Para cada conexão no grafo, precisamos desenhar uma linha
        // no SVG conectando os dois vértices.
        
        for (const vizinho in grafo[vertice]) {
            // CONCEITO: Evitar Duplicatas
            //     Se o grafo tem arestas bidirecionais (A->B e B->A), desenharíamos
            //     a mesma linha duas vezes. Verificamos se já desenhamos para evitar.
            //
            // IMPLEMENTAÇÃO: Comparamos os nomes dos vértices alfabeticamente.
            // Se vertice < vizinho, desenhamos. Caso contrário, já foi desenhado.
            //
            // CONEXÃO: Isso garante que cada aresta é desenhada apenas uma vez,
            // mesmo se o grafo for não-direcionado.
            
            // Desenhar aresta apenas uma vez (evitar duplicatas)
            // CONCEITO: Obtendo o Peso da Aresta
            //     Para cada conexão no grafo, precisamos obter o peso (distância/custo)
            //     da aresta. O peso está armazenado em grafo[vertice][vizinho].
            //
            // IMPLEMENTAÇÃO: Obtemos o peso antes de chamar desenharAresta().
            //
            // CONEXÃO: Precisamos passar o peso para a função desenharAresta() para
            // que ela possa exibir o valor visualmente no mapa.
            
            if (vertice < vizinho) {
                const peso = grafo[vertice][vizinho];  // Obter peso da aresta
                desenharAresta(vertice, vizinho, peso, grupoArestas);
            }
        }
    }
    
    // Desenhar todos os vértices (pontos)
    // CONCEITO: Iteramos sobre o dicionário de coordenadas para desenhar
    // cada vértice na posição correta.
    //
    // IMPLEMENTAÇÃO: Para cada vértice nas coordenadas, desenhamos um círculo
    // e um rótulo de texto.
    //
    // CONEXÃO: Os vértices são desenhados por último para ficarem sobrepostos
    // às arestas (visualmente acima).
    
    for (const vertice in coordenadas) {
        desenharVertice(vertice, coordenadas[vertice], grupoVertices);
    }
    
    console.log('✅ Mapa desenhado no SVG');
}


/**
 * Desenha uma aresta (linha) no SVG conectando dois vértices e exibe seu peso
 * 
 * CONCEITO: Elementos SVG <line> e <text>
 *     <line> é um elemento SVG que desenha uma linha reta. Requer atributos:
 *     - x1, y1: Coordenadas do ponto inicial
 *     - x2, y2: Coordenadas do ponto final
 *     - stroke: Cor da linha
 *     - stroke-width: Espessura da linha
 * 
 *     <text> é um elemento SVG que desenha texto. Usamos para exibir o peso
 *     da aresta (distância/custo) no meio da linha.
 * 
 * IMPLEMENTAÇÃO: Criamos dois elementos:
 *     1. Uma <line> para a conexão visual entre vértices
 *     2. Um <text> para exibir o peso da aresta no ponto médio da linha
 * 
 * CONEXÃO: Cada aresta do grafo é representada visualmente por uma linha no
 * SVG, e agora também exibimos o peso (custo/distância) para que o usuário
 * possa comparar visualmente quais rotas são mais longas ou mais curtas.
 * 
 * Parâmetros:
 *     - origem: Vértice de origem (ex: "A")
 *     - destino: Vértice de destino (ex: "B")
 *     - peso: Peso da aresta (distância/custo) - número
 *     - grupo: Grupo SVG onde adicionar os elementos
 */
function desenharAresta(origem, destino, peso, grupo) {
    // CONCEITO: Acessar Coordenadas do Dicionário
    //     Usamos coordenadas[origem] para obter o objeto {x, y} do vértice
    //     origem, e então acessamos .x e .y.
    //
    // IMPLEMENTAÇÃO: Verificamos se as coordenadas existem antes de usar
    // (defensive programming).
    //
    // CONEXÃO: Se as coordenadas não existirem, não podemos desenhar a linha.
    // Isso pode acontecer se houver erro nos dados do backend.
    
    const coordOrigem = coordenadas[origem];
    const coordDestino = coordenadas[destino];
    
    if (!coordOrigem || !coordDestino) {
        console.warn(`Coordenadas não encontradas para ${origem} ou ${destino}`);
        return;
    }
    
    // CONCEITO: createElementNS() vs createElement()
    //     createElementNS() cria elementos com um namespace específico. SVG
    //     requer o namespace 'http://www.w3.org/2000/svg'. Se usássemos
    //     createElement() normal, o navegador criaria um elemento HTML, não SVG.
    //
    // IMPLEMENTAÇÃO: Primeiro parâmetro é o namespace, segundo é o nome do
    // elemento.
    //
    // CONEXÃO: Este é um ponto crucial: SVG precisa do namespace correto para
    // funcionar. Sem isso, as linhas não apareceriam.
    
    const linha = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    
    // CONCEITO: setAttribute() - Definir Atributos de Elementos
    //     Atributos são propriedades dos elementos que definem seu comportamento
    //     e aparência. Em SVG, atributos como x1, y1, stroke definem como o
    //     elemento é renderizado.
    //
    // IMPLEMENTAÇÃO: setAttribute(nome, valor) define um atributo. Valores são
    // sempre strings.
    //
    // CONEXÃO: Estes atributos definem onde a linha começa, onde termina, e
    // como ela aparece visualmente (cor, espessura).
    
    linha.setAttribute('x1', coordOrigem.x);
    linha.setAttribute('y1', coordOrigem.y);
    linha.setAttribute('x2', coordDestino.x);
    linha.setAttribute('y2', coordDestino.y);
    linha.setAttribute('stroke', '#6c757d');  // Cor cinza
    linha.setAttribute('stroke-width', '2');
    linha.setAttribute('class', 'aresta');
    
    // Adicionar a linha ao grupo
    grupo.appendChild(linha);
    
    // ========================================================================
    // CONCEITO: CÁLCULO DO PONTO MÉDIO - Posicionar Texto do Peso
    // ========================================================================
    // CONCEITO: Ponto Médio de um Segmento de Reta
    //     O ponto médio entre dois pontos P1(x1, y1) e P2(x2, y2) é calculado
    //     pela média das coordenadas: M((x1+x2)/2, (y1+y2)/2).
    //
    // IMPLEMENTAÇÃO: Calculamos o ponto médio entre origem e destino para
    // posicionar o texto do peso exatamente no meio da linha.
    //
    // CONEXÃO: O peso será exibido no centro da aresta, facilitando a leitura
    // e a comparação visual entre diferentes rotas.
    
    const pontoMedioX = (coordOrigem.x + coordDestino.x) / 2;
    const pontoMedioY = (coordOrigem.y + coordDestino.y) / 2;
    
    // ========================================================================
    // CONCEITO: DESENHAR TEXTO DO PESO DA ARESTA
    // ========================================================================
    // CONCEITO: Elemento SVG <text> para Exibir Valores
    //     <text> permite desenhar texto em qualquer posição do SVG. Usamos
    //     para exibir o peso (custo/distância) de cada aresta.
    //
    // IMPLEMENTAÇÃO: Criamos um elemento <text> e configuramos sua posição
    // (x, y), conteúdo (peso), e estilo visual.
    //
    // CONEXÃO: Isso permite que o usuário veja visualmente qual é o custo
    // de cada rota, facilitando a compreensão de qual caminho é mais curto
    // ou mais longo.
    
    const textoPeso = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    
    // CONCEITO: Posicionamento do Texto
    //     Atributos x e y definem onde o texto será posicionado. text-anchor
    //     define o alinhamento horizontal ('middle' centraliza o texto).
    //
    // IMPLEMENTAÇÃO: Posicionamos o texto no ponto médio da linha e
    // centralizamos para que fique alinhado perfeitamente no centro.
    //
    // CONEXÃO: O texto fica visualmente equilibrado sobre a linha da aresta.
    
    textoPeso.setAttribute('x', pontoMedioX);
    textoPeso.setAttribute('y', pontoMedioY - 5);  // 5 pixels acima do ponto médio (ajuste visual)
    textoPeso.setAttribute('text-anchor', 'middle');  // Centralizar texto horizontalmente
    textoPeso.setAttribute('class', 'peso-aresta');  // Classe CSS para estilização
    textoPeso.setAttribute('font-size', '12');
    textoPeso.setAttribute('font-weight', 'bold');
    textoPeso.setAttribute('fill', '#495057');  // Cor cinza escuro
    
    // CONCEITO: textContent vs innerHTML
    //     textContent define o texto literal que será exibido. É mais seguro
    //     que innerHTML (que interpreta HTML, permitindo injeção de código).
    //
    // IMPLEMENTAÇÃO: Definimos o conteúdo do texto como o peso da aresta.
    //
    // CONEXÃO: O usuário verá o valor do peso (ex: "4", "10", "2") no meio
    // de cada aresta do mapa.
    
    textoPeso.textContent = peso.toString();
    
    // CONCEITO: Fundo para Texto (Melhorar Legibilidade)
    //     Quando há linhas e outros elementos no fundo, o texto pode ficar
    //     difícil de ler. Adicionamos um fundo branco semi-transparente
    //     atrás do texto para melhorar o contraste.
    //
    // IMPLEMENTAÇÃO: Criamos um <rect> (retângulo) como fundo do texto.
    // Calculamos o tamanho do retângulo baseado no tamanho do texto.
    //
    // CONEXÃO: Isso garante que o peso sempre seja legível, mesmo quando
    // houver linhas ou outros elementos passando por trás.
    
    const fundoTexto = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    
    // CONCEITO: Estimar Tamanho do Retângulo de Fundo
    //     Como não sabemos exatamente a largura do texto renderizado, usamos
    //     uma estimativa baseada no número de dígitos do peso.
    //
    // IMPLEMENTAÇÃO: A largura aproximada é: número de dígitos * 8 pixels
    // por dígito. Adicionamos padding de 4 pixels de cada lado.
    //
    // CONEXÃO: O fundo cobre adequadamente o texto, criando uma "caixa"
    // branca atrás dos números para melhor legibilidade.
    
    const larguraTexto = peso.toString().length * 8 + 8;  // Estimativa: ~8px por dígito + padding
    const alturaTexto = 16;  // Altura aproximada do texto
    const offsetX = -larguraTexto / 2;  // Centralizar o retângulo
    const offsetY = -alturaTexto / 2 - 5;  // Alinhar com o texto
    
    fundoTexto.setAttribute('x', pontoMedioX + offsetX);
    fundoTexto.setAttribute('y', pontoMedioY + offsetY);
    fundoTexto.setAttribute('width', larguraTexto);
    fundoTexto.setAttribute('height', alturaTexto);
    fundoTexto.setAttribute('fill', 'white');  // Fundo branco
    fundoTexto.setAttribute('fill-opacity', '0.85');  // 85% de opacidade (semi-transparente)
    fundoTexto.setAttribute('stroke', '#dee2e6');  // Borda cinza clara
    fundoTexto.setAttribute('stroke-width', '1');
    fundoTexto.setAttribute('rx', '3');  // Bordas arredondadas (3px de raio)
    fundoTexto.setAttribute('class', 'fundo-peso-aresta');
    
    // CONCEITO: Ordem de Renderização (Z-order)
    //     Em SVG, elementos adicionados depois aparecem SOBRE elementos
    //     adicionados antes. Para que o texto apareça sobre o fundo, mas o
    //     fundo apareça sobre a linha, adicionamos nesta ordem:
    //     1. Fundo (retângulo branco)
    //     2. Texto (número do peso)
    //
    // IMPLEMENTAÇÃO: Adicionamos fundo primeiro, depois texto. O fundo fica
    // acima da linha (que já foi adicionada), e o texto fica acima do fundo.
    //
    // CONEXÃO: Isso cria a hierarquia visual correta: linha < fundo < texto.
    
    grupo.appendChild(fundoTexto);
    grupo.appendChild(textoPeso);
    
    // CONCEITO: appendChild() - Adicionar Elementos ao DOM
    //     appendChild() adiciona um elemento como filho de outro na árvore DOM.
    //     O elemento filho aparece dentro do elemento pai no documento.
    //
    // IMPLEMENTAÇÃO: Adicionamos a linha, o fundo do texto e o texto ao grupo
    // de arestas. Grupos SVG (<g>) são containers que agrupam elementos para
    // facilitar manipulação.
    //
    // CONEXÃO: Agora a aresta completa (linha + peso) faz parte do SVG e será
    // renderizada na tela, permitindo que o usuário veja visualmente os custos
    // de cada rota.
}


/**
 * Desenha um vértice (círculo com rótulo) no SVG
 * 
 * CONCEITO: Elementos SVG <circle> e <text>
 *     <circle> desenha um círculo. Requer atributos:
 *     - cx, cy: Coordenadas do centro
 *     - r: Raio do círculo
 *     - fill: Cor de preenchimento
 * 
 *     <text> desenha texto. Requer atributos:
 *     - x, y: Posição do texto
 *     - fill: Cor do texto
 *     - text-anchor: Alinhamento (middle = centralizado)
 * 
 * IMPLEMENTAÇÃO: Criamos um grupo (<g>) contendo o círculo e o texto, para
 * manter organizados.
 * 
 * CONEXÃO: Cada vértice do grafo é representado por um ponto circular com
 * seu nome ao lado. Isso ajuda o usuário a identificar os pontos no mapa.
 */
function desenharVertice(nome, coord, grupo) {
    // CONCEITO: Criar Grupo SVG
    //     <g> é um elemento SVG que agrupa outros elementos. Útil para aplicar
    //     transformações ou estilos a múltiplos elementos de uma vez.
    //
    // IMPLEMENTAÇÃO: Criamos um grupo para conter o círculo e o texto do
    // vértice, mantendo-os juntos.
    //
    // CONEXÃO: Se quisermos mover ou destacar um vértice no futuro, podemos
    // fazer isso manipulando apenas o grupo.
    
    const grupoVertice = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    grupoVertice.setAttribute('class', 'vertice');
    grupoVertice.setAttribute('data-vertice', nome);  // Armazenar nome do vértice
    
    // Criar círculo
    const circulo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circulo.setAttribute('cx', coord.x);
    circulo.setAttribute('cy', coord.y);
    circulo.setAttribute('r', '12');  // Raio de 12 pixels
    circulo.setAttribute('fill', '#007bff');  // Cor azul (Bootstrap primary)
    circulo.setAttribute('stroke', '#ffffff');  // Borda branca
    circulo.setAttribute('stroke-width', '2');
    
    // Criar texto com o nome do vértice
    const texto = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    texto.setAttribute('x', coord.x);
    texto.setAttribute('y', coord.y - 20);  // 20 pixels acima do círculo
    texto.setAttribute('text-anchor', 'middle');  // Centralizar texto
    texto.setAttribute('fill', '#212529');  // Cor preta
    texto.setAttribute('font-size', '14');
    texto.setAttribute('font-weight', 'bold');
    texto.textContent = nome;  // Definir o texto que será exibido
    
    // Adicionar círculo e texto ao grupo
    grupoVertice.appendChild(circulo);
    grupoVertice.appendChild(texto);
    
    // Adicionar grupo ao grupo de vértices
    grupo.appendChild(grupoVertice);
}


// ============================================================================
// PREENCHER FORMULÁRIOS E INFORMAÇÕES
// ============================================================================

/**
 * Preenche os selects (dropdowns) de origem e destino com os vértices
 * 
 * CONCEITO: Manipulação Dinâmica de Formulários HTML
 *     Podemos adicionar/remover opções de um <select> dinamicamente via
 *     JavaScript, sem precisar hardcodar no HTML.
 * 
 * IMPLEMENTAÇÃO: Para cada vértice no grafo, criamos um elemento <option>
 * e o adicionamos aos selects de origem e destino.
 * 
 * CONEXÃO: Quando o usuário quiser calcular uma rota, ele escolherá origem
 * e destino desses selects. Os selects são preenchidos automaticamente com
 * todos os vértices disponíveis no grafo.
 */
function preencherSelects() {
    // CONCEITO: Verificação de Segurança (Defensive Programming)
    //     Antes de usar uma variável, verificamos se ela não é null ou undefined.
    //     Isso previne erros em runtime se algo der errado.
    //
    // IMPLEMENTAÇÃO: Verificamos se grafo existe e não é null antes de usá-lo.
    //
    // CONEXÃO: Se a API não retornou os dados corretamente, essa verificação
    // evita que o JavaScript quebre silenciosamente.
    
    if (!grafo || typeof grafo !== 'object') {
        console.error('❌ Erro: grafo não está definido ou é inválido');
        return;
    }
    
    // CONCEITO: Selecionar Elementos do Formulário
    //     Obtemos referências aos elementos <select> usando getElementById().
    //
    // IMPLEMENTAÇÃO: Armazenamos as referências em variáveis para uso posterior.
    //
    // CONEXÃO: Usaremos esses elementos para adicionar opções dinamicamente.
    
    const selectPartida = document.getElementById('partida');
    const selectChegada = document.getElementById('chegada');
    
    // Verificação de segurança: elementos devem existir
    if (!selectPartida || !selectChegada) {
        console.error('❌ Erro: elementos select não encontrados no DOM');
        return;
    }
    
    // CONCEITO: Obter Lista de Vértices
    //     Object.keys() retorna um array com todas as chaves de um objeto.
    //     No nosso caso, retorna um array com os nomes dos vértices.
    //
    // IMPLEMENTAÇÃO: Object.keys(grafo) retorna ['A', 'B', 'C', ...].
    //
    // CONEXÃO: Usamos essa lista para criar as opções dos selects.
    
    const vertices = Object.keys(grafo).sort();  // Ordenar alfabeticamente
    
    // CONCEITO: Iteração com forEach()
    //     forEach() é um método de arrays que executa uma função para cada
    //     elemento. É mais funcional e legível que um for tradicional.
    //
    // IMPLEMENTAÇÃO: Para cada vértice, criamos uma <option> e adicionamos
    // aos dois selects (origem e destino).
    //
    // CONEXÃO: Agora o usuário pode escolher qualquer vértice do grafo como
    // origem ou destino.
    
    vertices.forEach(vertice => {
        // Criar opção para select de partida
        const opcaoPartida = document.createElement('option');
        opcaoPartida.value = vertice;
        opcaoPartida.textContent = vertice;
        selectPartida.appendChild(opcaoPartida);
        
        // Criar opção para select de chegada
        const opcaoChegada = document.createElement('option');
        opcaoChegada.value = vertice;
        opcaoChegada.textContent = vertice;
        selectChegada.appendChild(opcaoChegada);
    });
    
    console.log('✅ Selects preenchidos com vértices:', vertices);
}


/**
 * Atualiza a seção de informações do mapa
 * 
 * CONCEITO: Atualização Dinâmica de Conteúdo HTML
 *     Podemos modificar o conteúdo de elementos HTML dinamicamente via
 *     JavaScript usando innerHTML ou textContent.
 * 
 * IMPLEMENTAÇÃO: Calculamos estatísticas do grafo (número de vértices,
 * número de arestas) e exibimos em HTML formatado.
 * 
 * CONEXÃO: Isso ajuda o usuário a entender a estrutura do mapa: quantos
 * pontos e quantas ruas existem.
 */
function atualizarInfoMapa() {
    // CONCEITO: Verificação de Segurança
    //     Verificamos se grafo existe antes de calcular estatísticas.
    //
    // IMPLEMENTAÇÃO: Se grafo for null ou undefined, exibimos mensagem de erro.
    //
    // CONEXÃO: Previne erros em runtime e dá feedback claro ao usuário.
    
    if (!grafo || typeof grafo !== 'object') {
        const infoDiv = document.getElementById('info-mapa');
        if (infoDiv) {
            infoDiv.innerHTML = '<p class="text-danger small">Erro: dados do mapa não disponíveis</p>';
        }
        return;
    }
    
    const infoDiv = document.getElementById('info-mapa');
    
    // Verificação de segurança: elemento deve existir
    if (!infoDiv) {
        console.error('❌ Erro: elemento info-mapa não encontrado no DOM');
        return;
    }
    
    // CONCEITO: Contagem de Elementos
    //     Para contar o número de arestas, iteramos sobre o grafo e somamos
    //     o número de vizinhos de cada vértice. Dividimos por 2 porque cada
    //     aresta é contada duas vezes (A->B e B->A).
    //
    // IMPLEMENTAÇÃO: Usamos reduce() para somar o número de vizinhos de cada
    // vértice. reduce() acumula um valor percorrendo o array.
    //
    // CONEXÃO: Isso nos dá estatísticas úteis sobre o grafo para exibir ao
    // usuário.
    
    const numVertices = Object.keys(grafo).length;
    
    // Contar número de arestas (dividir por 2 porque cada aresta aparece 2x)
    let numArestas = 0;
    for (const vertice in grafo) {
        numArestas += Object.keys(grafo[vertice]).length;
    }
    numArestas = numArestas / 2;  // Grafo não-direcionado
    
    // CONCEITO: Template Strings (Template Literals)
    //     Template strings permitem interpolar variáveis em strings usando
    //     ${variavel}. É mais legível que concatenar strings com +.
    //
    // IMPLEMENTAÇÃO: Usamos backticks (`) em vez de aspas para definir a string.
    //
    // CONEXÃO: Criamos HTML formatado que será inserido na div de informações.
    
    infoDiv.innerHTML = `
        <p class="mb-2"><strong>Vértices:</strong> ${numVertices}</p>
        <p class="mb-2"><strong>Arestas:</strong> ${numArestas}</p>
        <p class="mb-0 small text-muted">Algoritmo: Dijkstra</p>
    `;
}


// ============================================================================
// FASE 2: CALCULAR CAMINHO MAIS CURTO
// ============================================================================

/**
 * Configura o evento de submit do formulário
 * 
 * CONCEITO: Event Handling (Manipulação de Eventos)
 *     Quando o usuário interage com a página (clica, digita, submete formulário),
 *     o navegador dispara eventos. Podemos "ouvir" esses eventos e executar
 *     código em resposta.
 * 
 * IMPLEMENTAÇÃO: Adicionamos um listener para o evento 'submit' do formulário.
 * Quando o formulário é submetido, prevenimos o comportamento padrão (recarregar
 * página) e chamamos nossa função para calcular a rota.
 * 
 * CONEXÃO: Quando o usuário seleciona origem/destino e clica em "Calcular Rota",
 * este código é executado, capturando os valores e chamando a API.
 */
function configurarFormulario() {
    const form = document.getElementById('form-rota');
    
    // CONCEITO: addEventListener('submit', callback)
    //     Registra uma função para ser executada quando o formulário é submetido.
    //
    // IMPLEMENTAÇÃO: A função callback recebe um objeto 'event' que contém
    // informações sobre o evento. Chamamos event.preventDefault() para evitar
    // que o formulário recarregue a página (comportamento padrão).
    //
    // CONEXÃO: Queremos controlar o que acontece quando o formulário é
    // submetido, então prevenimos o comportamento padrão e fazemos nossa
    // própria lógica (requisição AJAX).
    
    form.addEventListener('submit', function(event) {
        event.preventDefault();  // Prevenir recarregar página
        
        // CONCEITO: Capturar Valores do Formulário
        //     Obtemos os valores selecionados nos <select> usando .value.
        //
        // IMPLEMENTAÇÃO: getElementById() nos dá o elemento, e .value nos dá
        // o valor selecionado (a string do vértice, ex: "A", "B").
        //
        // CONEXÃO: Esses valores serão enviados para o backend via API.
        
        const partida = document.getElementById('partida').value;
        const chegada = document.getElementById('chegada').value;
        
        // CONCEITO: Validação no Frontend
        //     Antes de fazer a requisição, validamos se os campos foram
        //     preenchidos. Isso economiza requisições desnecessárias e dá
        //     feedback imediato ao usuário.
        //
        // IMPLEMENTAÇÃO: Verificamos se os valores são strings vazias.
        //
        // CONEXÃO: O atributo 'required' do HTML também valida, mas é bom
        // fazer validação adicional em JavaScript.
        
        if (!partida || !chegada) {
            alert('Por favor, selecione origem e destino!');
            return;
        }
        
        if (partida === chegada) {
            alert('Origem e destino devem ser diferentes!');
            return;
        }
        
        // Chamar função que calcula a rota
        calcularRota(partida, chegada);
    });
}


/**
 * Calcula o caminho mais curto chamando a API do backend
 * 
 * CONCEITO: Requisição HTTP POST com JSON
 *     POST é usado para enviar dados ao servidor (diferente de GET que apenas
 *     lê). Enviamos os dados no corpo da requisição em formato JSON.
 * 
 * IMPLEMENTAÇÃO: Usamos fetch() com método POST, headers indicando JSON, e
 * body contendo os dados em JSON (convertidos com JSON.stringify()).
 * 
 * CONEXÃO: Esta é a FASE 2. O usuário selecionou origem e destino, e agora
 * pedimos ao backend para calcular o caminho mais curto usando Dijkstra.
 */
async function calcularRota(partida, chegada) {
    try {
        // CONCEITO: Mostrar Feedback ao Usuário
        //     Enquanto a requisição está sendo processada, mostramos uma
        //     mensagem de "carregando" para o usuário saber que algo está
        //     acontecendo.
        //
        // IMPLEMENTAÇÃO: Atualizamos a div de resultado com uma mensagem de
        // carregamento.
        //
        // CONEXÃO: Melhora a experiência do usuário (UX), mostrando que a
        // aplicação está respondendo.
        
        const resultadoDiv = document.getElementById('resultado');
        resultadoDiv.innerHTML = '<p class="text-info">⏳ Calculando rota...</p>';
        
        // CONCEITO: Requisição POST com JSON
        //     Enviamos os dados no corpo da requisição em formato JSON.
        //
        // IMPLEMENTAÇÃO:
        //   - method: 'POST' indica que estamos enviando dados
        //   - headers: Informamos ao servidor que estamos enviando JSON
        //   - body: Os dados convertidos para string JSON
        //
        // CONEXÃO: O backend Flask recebe esses dados via request.get_json()
        // e usa para executar o algoritmo de Dijkstra.
        
        console.log(`📡 Calculando rota de ${partida} para ${chegada}...`);
        
        const resposta = await fetch('http://localhost:5000/api/caminho-mais-curto', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                partida: partida,
                chegada: chegada
            })
        });
        
        if (!resposta.ok) {
            const erroData = await resposta.json();
            throw new Error(erroData.erro || `Erro HTTP: ${resposta.status}`);
        }
        
        const dados = await resposta.json();
        
        // CONCEITO: Desestruturação de Objetos (Destructuring)
        //     Podemos extrair propriedades de um objeto diretamente em variáveis
        //     usando a sintaxe {propriedade1, propriedade2}.
        //
        // IMPLEMENTAÇÃO: Extraímos 'caminho' e 'distancia' do objeto retornado.
        //
        // CONEXÃO: É mais legível que dados.caminho e dados.distancia.
        
        const { caminho, distancia } = dados;
        
        console.log('✅ Rota calculada:', caminho);
        console.log('✅ Distância total:', distancia);
        
        // Exibir resultado no HTML
        exibirResultado(caminho, distancia);
        
        // Destacar caminho no mapa
        destacarCaminho(caminho);
        
    } catch (erro) {
        console.error('❌ Erro ao calcular rota:', erro);
        const resultadoDiv = document.getElementById('resultado');
        resultadoDiv.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <strong>Erro:</strong> ${erro.message}
            </div>
        `;
    }
}


/**
 * Exibe o resultado do cálculo da rota no HTML
 * 
 * CONCEITO: Formatação e Exibição de Dados
 *     Apresentamos os dados de forma legível e visualmente atraente usando
 *     HTML formatado e classes Bootstrap para estilização.
 * 
 * IMPLEMENTAÇÃO: Criamos HTML com as informações do caminho e distância,
 * formatado com classes Bootstrap (alert, badge, etc.).
 * 
 * CONEXÃO: O usuário vê informações detalhadas sobre a rota calculada:
 * o caminho completo e a distância total.
 */
function exibirResultado(caminho, distancia) {
    const resultadoDiv = document.getElementById('resultado');
    
    // CONCEITO: join() - Unir Elementos de Array em String
    //     join() converte um array em uma string, unindo os elementos com um
    //     separador. Ex: ['A', 'B', 'C'].join(' → ') resulta em "A → B → C".
    //
    // IMPLEMENTAÇÃO: Unimos os vértices do caminho com setas para mostrar
    // visualmente a sequência.
    //
    // CONEXÃO: É mais legível mostrar "A → B → C" do que apenas a lista.
    
    const caminhoFormatado = caminho.join(' → ');
    
    // CONCEITO: Template String com HTML
    //     Criamos HTML dinamicamente usando template strings. Classes Bootstrap
    //     estilizam o conteúdo (alert para caixa de destaque, badge para etiquetas).
    //
    // IMPLEMENTAÇÃO: Usamos innerHTML para inserir o HTML na div.
    //
    // CONEXÃO: O resultado aparece formatado e bonito na interface, melhorando
    // a experiência do usuário.
    
    resultadoDiv.innerHTML = `
        <div class="alert alert-success" role="alert">
            <h6 class="alert-heading">✅ Rota Encontrada!</h6>
            <hr>
            <p class="mb-2"><strong>Caminho:</strong></p>
            <p class="mb-3"><code class="fs-5">${caminhoFormatado}</code></p>
            <p class="mb-0">
                <strong>Distância Total:</strong>
                <span class="badge bg-primary fs-6 ms-2">${distancia} unidades</span>
            </p>
        </div>
    `;
}


/**
 * Destaca o caminho mais curto no mapa SVG
 * 
 * CONCEITO: Manipulação Dinâmica de Estilos SVG
 *     Podemos alterar estilos de elementos SVG dinamicamente para destacá-los,
 *     mudando atributos como stroke (cor da linha), stroke-width (espessura),
 *     ou fill (preenchimento).
 * 
 * IMPLEMENTAÇÃO: Percorremos o caminho e destacamos cada aresta (linha) que
 * faz parte do caminho, além de destacar os vértices (círculos).
 * 
 * CONEXÃO: O usuário vê visualmente quais ruas e pontos fazem parte da rota
 * mais curta, facilitando o entendimento do resultado do algoritmo.
 */
function destacarCaminho(caminho) {
    // Limpar destaque anterior
    limparDestaque();
    
    // Armazenar caminho atual para poder limpar depois
    caminhoAtualDestacado = [...caminho];  // Copiar array
    
    const grupoDestacado = document.getElementById('caminho-destacado-grupo');
    
    // CONCEITO: Iterar sobre Caminho e Destacar Arestas
    //     O caminho é um array de vértices [A, B, C, ...]. Para destacar as
    //     arestas, precisamos desenhar linhas entre vértices consecutivos.
    //
    // IMPLEMENTAÇÃO: Iteramos pelo caminho e, para cada par de vértices
    // consecutivos (i, i+1), desenhamos uma linha destacada.
    //
    // CONEXÃO: Visualmente, isso mostra quais ruas (arestas) fazem parte do
    // caminho mais curto calculado pelo Dijkstra.
    
    // Desenhar arestas do caminho destacadas
    for (let i = 0; i < caminho.length - 1; i++) {
        const origem = caminho[i];
        const destino = caminho[i + 1];
        
        const coordOrigem = coordenadas[origem];
        const coordDestino = coordenadas[destino];
        
        if (!coordOrigem || !coordDestino) continue;
        
        // Criar linha destacada (mais grossa e colorida)
        const linha = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        linha.setAttribute('x1', coordOrigem.x);
        linha.setAttribute('y1', coordOrigem.y);
        linha.setAttribute('x2', coordDestino.x);
        linha.setAttribute('y2', coordDestino.y);
        linha.setAttribute('stroke', '#28a745');  // Cor verde (Bootstrap success)
        linha.setAttribute('stroke-width', '4');  // Mais grossa
        linha.setAttribute('class', 'caminho-destacado');
        linha.setAttribute('stroke-dasharray', '5,5');  // Linha tracejada
        
        grupoDestacado.appendChild(linha);
    }
    
    // CONCEITO: Destacar Vértices do Caminho
    //     Além das arestas, destacamos os vértices que fazem parte do caminho,
    //     mudando sua cor para verde.
    //
    // IMPLEMENTAÇÃO: Selecionamos os grupos de vértices pelo atributo
    // data-vertice e modificamos o círculo dentro deles.
    //
    // CONEXÃO: O usuário vê claramente quais pontos são usados na rota ótima.
    
    // Destacar vértices do caminho
    caminho.forEach(vertice => {
        // CONCEITO: querySelector com Atributo
        //     querySelector('[data-vertice="A"]') seleciona o elemento que tem
        //     o atributo data-vertice com valor "A".
        //
        // IMPLEMENTAÇÃO: Selecionamos o grupo do vértice e modificamos o
        // círculo dentro dele.
        //
        // CONEXÃO: Mudamos a cor do círculo para verde para destacar.
        
        const grupoVertice = grupoDestacado.parentElement.querySelector(
            `g.vertice[data-vertice="${vertice}"]`
        );
        
        if (grupoVertice) {
            const circulo = grupoVertice.querySelector('circle');
            if (circulo) {
                // Destacar vértice de origem (primeiro)
                if (vertice === caminho[0]) {
                    circulo.setAttribute('fill', '#dc3545');  // Vermelho para origem
                }
                // Destacar vértice de destino (último)
                else if (vertice === caminho[caminho.length - 1]) {
                    circulo.setAttribute('fill', '#ffc107');  // Amarelo para destino
                }
                // Destacar vértices intermediários
                else {
                    circulo.setAttribute('fill', '#28a745');  // Verde para intermediários
                }
                circulo.setAttribute('r', '15');  // Aumentar tamanho
            }
        }
    });
    
    console.log('✅ Caminho destacado no mapa');
}


/**
 * Limpa o destaque do caminho atual
 * 
 * CONCEITO: Resetar Estado Visual
 *     Quando o usuário quer calcular uma nova rota ou limpar a atual, precisamos
 *     remover os destaques anteriores e restaurar o estado inicial do mapa.
 * 
 * IMPLEMENTAÇÃO: Removemos todas as linhas destacadas e restaurarmos os círculos
 * dos vértices ao estado original.
 * 
 * CONEXÃO: Permite que o usuário calcule múltiplas rotas sem confusão visual
 * de destaques antigos.
 */
function limparDestaque() {
    // CONCEITO: Limpar Grupo SVG
    //     innerHTML = '' remove todos os elementos filhos de um elemento.
    //
    // IMPLEMENTAÇÃO: Limpamos o grupo de caminho destacado.
    //
    // CONEXÃO: Remove todas as linhas destacadas que desenhamos anteriormente.
    
    const grupoDestacado = document.getElementById('caminho-destacado-grupo');
    grupoDestacado.innerHTML = '';
    
    // Restaurar vértices ao estado original
    // CONCEITO: querySelectorAll() - Selecionar Múltiplos Elementos
    //     querySelectorAll() retorna uma lista (NodeList) de todos os elementos
    //     que correspondem ao seletor, não apenas o primeiro.
    //
    // IMPLEMENTAÇÃO: Selecionamos todos os círculos de vértices e restauramos
    // suas propriedades originais.
    //
    // CONEXÃO: Restauramos os círculos à cor e tamanho originais.
    
    const circulos = document.querySelectorAll('g.vertice circle');
    circulos.forEach(circulo => {
        circulo.setAttribute('fill', '#007bff');  // Cor azul original
        circulo.setAttribute('r', '12');  // Tamanho original
    });
    
    caminhoAtualDestacado = [];
    
    // Limpar resultado na div
    const resultadoDiv = document.getElementById('resultado');
    resultadoDiv.innerHTML = '';
    
    console.log('✅ Destaque limpo');
}


/**
 * Configura o botão de limpar rota
 * 
 * CONCEITO: Event Listener para Botão
 *     Adicionamos um listener para o evento 'click' do botão. Quando o usuário
 *     clica, executamos uma função que limpa o destaque do mapa.
 * 
 * IMPLEMENTAÇÃO: Selecionamos o botão pelo ID e adicionamos o listener.
 * 
 * CONEXÃO: Dá ao usuário controle para limpar a rota destacada e começar uma
 * nova busca.
 */
function configurarBotaoLimpar() {
    const btnLimpar = document.getElementById('btn-limpar');
    
    // CONCEITO: addEventListener('click', callback)
    //     Registra uma função para ser executada quando o botão é clicado.
    //
    // IMPLEMENTAÇÃO: A função callback é uma arrow function que chama
    // limparDestaque().
    //
    // CONEXÃO: Quando o usuário clica em "Limpar Rota", o mapa volta ao
    // estado inicial sem destaques.
    
    btnLimpar.addEventListener('click', function() {
        limparDestaque();
    });
}

