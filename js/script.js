/* ============================================================
   SISTEMA DE MONITORAMENTO DE PRESSÃO HIDRÁULICA (PRENSA-H5)
   ============================================================

   Fluxo da função monitorarPressao():
     Fase 1 - Preparação .... ativa loading, esconde erros, "apaga" o display
     Fase 2 - Requisição .... busca os dados na API
     Fase 3 - Validação ..... confere se a resposta foi OK (status 200-299)
     Fase 4 - Processamento . converte para JSON e calcula o valor de pressão
     Fase 5 - Interface ..... atualiza display, barra e status
     Fase 6 - Catch ......... trata erros de rede ou de servidor
     Fase 7 - Finally ....... desativa o loading (sempre executa)
   ============================================================ */

// --- Referências aos elementos do HTML ---
const elementoAvisoFalha       = document.getElementById("aviso-falha");
const elementoValorPressao     = document.getElementById("valor-pressao");
const elementoIndicadorCarga   = document.getElementById("indicador-carregamento");
const elementoBarraPressao     = document.getElementById("barra-pressao");
const botaoSincronizar          = document.getElementById("botao-sincronizar");

// Endereço da API de teste usada na atividade
const URL_API_SENSOR = "https://jsonplaceholder.typicode.com/todos/1";

// Valor de pressão (em BAR) a partir do qual consideramos a situação crítica
const PRESSAO_CRITICA = 7.0;

/**
 * Função principal: busca a pressão no servidor e atualiza a interface.
 */
async function monitorarPressao() {

    // ---------- FASE 1: PREPARAÇÃO ----------
    elementoIndicadorCarga.classList.remove("d-none"); // mostra o spinner
    elementoAvisoFalha.classList.add("d-none");        // esconde erro anterior
    elementoValorPressao.style.opacity = "0.3";        // "apaga" o display
    botaoSincronizar.disabled = true;                   // bloqueia novo clique

    try {

        // ---------- FASE 2: REQUISIÇÃO ----------
        const resposta = await fetch(URL_API_SENSOR);

        // ---------- FASE 3: VALIDAÇÃO ----------
        if (!resposta.ok) {
            throw new Error("Servidor respondeu com erro: " + resposta.status);
        }

        // ---------- FASE 4: PROCESSAMENTO ----------
        const dados = await resposta.json();

        // Usa o campo "id" da API e multiplica por um fator aleatório
        // para simular uma leitura de pressão entre 1 e 10 BAR.
        const fatorPressao = Math.random() * 9 + 1;
        const valorPressao = (dados.id * fatorPressao).toFixed(1);

        // ---------- FASE 5: INTERFACE ----------
        elementoValorPressao.textContent = `${valorPressao} BAR`;
        elementoBarraPressao.style.width = `${valorPressao * 10}%`;

        if (valorPressao >= PRESSAO_CRITICA) {
            elementoBarraPressao.style.backgroundColor = "red";
            elementoAvisoFalha.classList.remove("d-none");
        } else {
            elementoBarraPressao.style.backgroundColor = "green";
        }

    } catch (erro) {

        // ---------- FASE 6: TRATAMENTO DE ERRO ----------
        elementoAvisoFalha.classList.remove("d-none");
        elementoAvisoFalha.querySelector("p").textContent =
            "ERRO NO SISTEMA! " + erro.message;

        elementoValorPressao.textContent = "OFFLINE";
        elementoBarraPressao.style.width = "0%";

    } finally {

        // ---------- FASE 7: FINALIZAÇÃO ----------
        elementoIndicadorCarga.classList.add("d-none"); // esconde o spinner
        elementoValorPressao.style.opacity = "1";       // volta o display ao normal
        botaoSincronizar.disabled = false;               // libera o botão
    }
}

// Liga o clique do botão à função principal
botaoSincronizar.addEventListener("click", monitorarPressao);
