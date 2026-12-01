
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const campos = document.getElementById("camposCalculadora");
    const formulario = document.getElementById("formCalculadora");
    const titulo = document.getElementById("tituloCalculadora");
    const descricao = document.getElementById("descricaoCalculadora");
    const icone = document.getElementById("iconeCalculadora");
    const painel = document.getElementById("painelCalculadora");
    const erro = document.getElementById("erroCalculadora");
    const estadoInicial = document.getElementById("estadoInicial");
    const resultado = document.getElementById("resultadoCalculadora");
    const resultadoCards = document.getElementById("resultadoCards");
    const resultadoDetalhes = document.getElementById("resultadoDetalhes");
    const subtituloResultados = document.getElementById("subtituloResultados");
    const tituloResultados = document.getElementById("tituloResultados");
    const listaBeneficios = document.getElementById("listaBeneficios");
    const botaoCalcular = document.getElementById("btnCalcular");
    const botaoLimpar = document.getElementById("btnLimparResultado");
    const botaoSalvarPaciente = document.getElementById("btnSalvarPaciente");
    const botaoCarregarPaciente = document.getElementById("btnCarregarPaciente");
    const pacienteSelecionadoResumo = document.getElementById("pacienteCalculadoraSelecionado");
    const modalPaciente = document.getElementById("modalPacienteCalculadora");
    const buscaPaciente = document.getElementById("buscaPacienteCalculadora");
    const listaPacientes = document.getElementById("listaPacientesCalculadora");
    const infoPaciente = document.getElementById("infoPacienteCalculadora");
    const feedbackPaciente = document.getElementById("feedbackPacienteCalculadora");
    const feedbackSalvamento = document.getElementById("feedbackSalvamentoCalculadora");
    const tituloModalPaciente = document.getElementById("modalPacienteCalculadoraTitulo");
    const descricaoModalPaciente = document.getElementById("modalPacienteCalculadoraDescricao");
    const grupoAtualizarAltura = document.getElementById("grupoAtualizarAlturaCalculadora");
    const atualizarAltura = document.getElementById("atualizarAlturaCalculadora");
    const botaoConfirmarPaciente = document.getElementById("confirmarPacienteCalculadora");
    const abas = [...document.querySelectorAll(".calculadora-tab")];

    let tipoAtual = "macros";
    let pacientesCache = [];
    let pacienteSelecionadoId = "";
    let modoModalPaciente = "prefill";
    let ultimoCalculo = null;
    let elementoFocoAnterior = null;

    const configuracoes = {
        macros: {
            titulo: "Calculadora de Macronutrientes",
            descricao: "Calcule a quantidade ideal de proteínas, carboidratos e gorduras de acordo com os objetivos e características do seu paciente.",
            icone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 7 5 5m2 0 5-5m-6 7-5 5m8-5 3 5"/><circle cx="5" cy="6" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="20" r="2"/></svg>',
            botao: "Calcular macronutrientes",
            beneficios: [
                "Necessidade calórica diária",
                "Quantidade de proteínas (g)",
                "Quantidade de carboidratos (g)",
                "Quantidade de gorduras (g)",
                "Distribuição em percentual (%)"
            ],
            campos: `
                <div class="calculadora-field">
                    <label for="sexo">Sexo</label>
                    <select id="sexo" name="sexo" required>
                        <option value="">Selecione</option>
                        <option value="masculino">Masculino</option>
                        <option value="feminino">Feminino</option>
                    </select>
                </div>
                <div class="calculadora-field">
                    <label for="idade">Idade (anos)</label>
                    <input id="idade" name="idade" type="number" min="18" max="120" placeholder="Ex.: 30" required>
                </div>
                <div class="calculadora-field">
                    <label for="peso">Peso (kg)</label>
                    <input id="peso" name="peso" type="number" min="1" max="500" step="0.1" placeholder="Ex.: 70" required>
                </div>
                <div class="calculadora-field">
                    <label for="altura">Altura (cm)</label>
                    <input id="altura" name="altura" type="number" min="50" max="250" step="0.1" placeholder="Ex.: 170" required>
                </div>
                <div class="calculadora-field">
                    <label for="atividade">Nível de atividade física</label>
                    <select id="atividade" name="atividade" required>
                        <option value="">Selecione</option>
                        <option value="1.2">Sedentário</option>
                        <option value="1.375">Levemente ativo</option>
                        <option value="1.55">Moderadamente ativo</option>
                        <option value="1.725">Muito ativo</option>
                        <option value="1.9">Extremamente ativo</option>
                    </select>
                </div>
                <div class="calculadora-field">
                    <label for="objetivo">Objetivo</label>
                    <select id="objetivo" name="objetivo" required>
                        <option value="">Selecione</option>
                        <option value="emagrecer">Emagrecer</option>
                        <option value="manter">Manter peso</option>
                        <option value="ganhar">Ganhar massa muscular</option>
                    </select>
                </div>
            `
        },
        imc: {
            titulo: "Calculadora de IMC",
            descricao: "Calcule o Índice de Massa Corporal e consulte a classificação correspondente para adultos.",
            icone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v3m-7 0h14M5 6l-3 6h6L5 6Zm14 0-3 6h6l-3-6ZM8 12a3 3 0 0 0 6 0m-6 0a3 3 0 0 1 6 0m-2 3v5m-5 1h10"/></svg>',
            botao: "Calcular IMC",
            beneficios: [
                "Índice de Massa Corporal",
                "Classificação do IMC",
                "Peso informado",
                "Altura informada"
            ],
            campos: `
                <div class="calculadora-field">
                    <label for="peso">Peso (kg)</label>
                    <input id="peso" name="peso" type="number" min="1" max="500" step="0.1" placeholder="Ex.: 70" required>
                </div>
                <div class="calculadora-field">
                    <label for="altura">Altura (cm)</label>
                    <input id="altura" name="altura" type="number" min="50" max="250" step="0.1" placeholder="Ex.: 170" required>
                </div>
            `
        },
        agua: {
            titulo: "Calculadora de Quantidade de Água",
            descricao: "Estime a ingestão diária de água considerando o peso, a atividade física e as condições climáticas.",
            icone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s7 7.2 7 12a7 7 0 1 1-14 0c0-4.8 7-12 7-12Z"/><path d="M9 16a3 3 0 0 0 3 3"/></svg>',
            botao: "Calcular quantidade de água",
            beneficios: [
                "Estimativa diária de água",
                "Quantidade em litros",
                "Estimativa por peso corporal",
                "Ajustes conforme as condições informadas"
            ],
            campos: `
                <div class="calculadora-field">
                    <label for="peso">Peso (kg)</label>
                    <input id="peso" name="peso" type="number" min="1" max="500" step="0.1" placeholder="Ex.: 70" required>
                </div>
                <div class="calculadora-field">
                    <label for="atividadeAgua">Nível de atividade física</label>
                    <select id="atividadeAgua" name="atividadeAgua" required>
                        <option value="">Selecione</option>
                        <option value="0">Baixa</option>
                        <option value="350">Moderada</option>
                        <option value="700">Alta</option>
                    </select>
                    <small>Ajuste estimado em mL por dia.</small>
                </div>
                <div class="calculadora-field">
                    <label for="clima">Condição climática</label>
                    <select id="clima" name="clima" required>
                        <option value="">Selecione</option>
                        <option value="0">Ameno</option>
                        <option value="300">Quente</option>
                        <option value="500">Muito quente</option>
                    </select>
                    <small>Ajuste estimado em mL por dia.</small>
                </div>
            `
        }
    };

    function numero(id) {
        const elemento = document.getElementById(id);
        if (!elemento) return NaN;

        return Number(String(elemento.value).replace(",", "."));
    }

    function formatar(valor, casas = 0) {
        return Number(valor).toLocaleString("pt-BR", {
            minimumFractionDigits: casas,
            maximumFractionDigits: casas
        });
    }

    function mostrarErro(mensagem) {
        erro.textContent = mensagem;
        erro.hidden = false;
    }

    function limparErro() {
        erro.textContent = "";
        erro.hidden = true;
    }

    function limparResultado() {
        resultado.hidden = true;
        estadoInicial.hidden = false;
        resultadoCards.replaceChildren();
        resultadoDetalhes.replaceChildren();
        ultimoCalculo = null;
        botaoSalvarPaciente.hidden = true;
        feedbackSalvamento.hidden = true;
        feedbackSalvamento.textContent = "";
        limparErro();
    }

    function trocarCalculadora(tipo) {
        if (!configuracoes[tipo]) return;

        tipoAtual = tipo;
        const config = configuracoes[tipo];

        abas.forEach(aba => {
            const ativa = aba.dataset.calculadora === tipo;
            aba.classList.toggle("active", ativa);
            aba.setAttribute("aria-selected", String(ativa));
            aba.tabIndex = ativa ? 0 : -1;
        });

        painel.setAttribute(
            "aria-labelledby",
            tipo === "macros" ? "tabMacros" : tipo === "imc" ? "tabIMC" : "tabAgua"
        );

        titulo.textContent = config.titulo;
        descricao.textContent = config.descricao;
        icone.innerHTML = config.icone;
        campos.innerHTML = config.campos;
        botaoCalcular.textContent = config.botao;

        if (listaBeneficios) {
            listaBeneficios.replaceChildren();

            config.beneficios.forEach(texto => {
                const item = document.createElement("li");
                item.textContent = texto;
                listaBeneficios.appendChild(item);
            });
        }

        limparResultado();
    }

    function validarDados(ids) {
        for (const id of ids) {
            const elemento = document.getElementById(id);

            if (!elemento || !elemento.value.trim()) {
                if (elemento) elemento.focus();
                mostrarErro("Preencha todos os campos antes de calcular.");
                return false;
            }

            if (elemento.type === "number") {
                const valor = numero(id);
                const minimo = elemento.min === "" ? -Infinity : Number(elemento.min);
                const maximo = elemento.max === "" ? Infinity : Number(elemento.max);

                if (!Number.isFinite(valor) || valor < minimo || valor > maximo) {
                    elemento.focus();
                    mostrarErro(`Confira o valor informado no campo "${elemento.labels[0]?.textContent || id}".`);
                    return false;
                }
            }
        }

        limparErro();
        return true;
    }

    function calcularNoServidor(tipo, dados) {
        const resultadoCalculo = window.NutriqApi ? window.NutriqApi.calcular(tipo, dados) : null;
        if (!resultadoCalculo) {
            const falha = window.NutriqApi?.erro();
            if (falha?.campo) document.getElementById(falha.campo)?.focus();
            mostrarErro(window.NutriqApi ? window.NutriqApi.mensagemErro("Não foi possível calcular. Tente novamente.") : "Servidor indisponível.");
        }
        return resultadoCalculo;
    }

    function criarCard(rotulo, valor, unidade = "", detalhe = "") {
        const card = document.createElement("div");
        card.className = "resultado-card";

        const nome = document.createElement("span");
        nome.textContent = rotulo;

        const numeroResultado = document.createElement("strong");
        numeroResultado.textContent = `${valor}${unidade ? ` ${unidade}` : ""}`;

        card.append(nome, numeroResultado);

        if (detalhe) {
            const complemento = document.createElement("small");
            complemento.textContent = detalhe;
            card.appendChild(complemento);
        }

        resultadoCards.appendChild(card);
    }

    function adicionarDetalhe(texto) {
        const paragrafo = document.createElement("p");
        paragrafo.textContent = texto;
        resultadoDetalhes.appendChild(paragrafo);
    }

    function exibirResultado(subtitulo) {
        estadoInicial.hidden = true;
        resultado.hidden = false;
        tituloResultados.textContent = configuracoes[tipoAtual].titulo;
        subtituloResultados.textContent = subtitulo;
        resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function gerarId() {
        if (window.crypto && typeof window.crypto.randomUUID === "function") {
            return window.crypto.randomUUID();
        }
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        const hex = Array.from(bytes, valor => valor.toString(16).padStart(2, "0")).join("");
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }

    function normalizarBusca(texto) {
        return String(texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    }

    function obterPacienteSelecionado() {
        return pacientesCache.find(paciente => paciente.id === listaPacientes.value) || null;
    }

    function atualizarInfoPaciente() {
        const paciente = obterPacienteSelecionado();
        infoPaciente.textContent = paciente
            ? `${paciente.nome}${paciente.email ? ` · ${paciente.email}` : ""}`
            : "";
        botaoConfirmarPaciente.disabled = !paciente;
    }

    function renderizarPacientes(termo) {
        const busca = normalizarBusca(termo);
        const filtrados = pacientesCache.filter(paciente =>
            normalizarBusca(paciente.nome).includes(busca)
        );
        listaPacientes.replaceChildren();

        if (!filtrados.length) {
            const opcao = document.createElement("option");
            opcao.value = "";
            opcao.textContent = pacientesCache.length
                ? "Nenhum paciente encontrado."
                : "Nenhum paciente cadastrado.";
            listaPacientes.appendChild(opcao);
            infoPaciente.textContent = "";
            botaoConfirmarPaciente.disabled = true;
            return;
        }

        filtrados.forEach(paciente => {
            const opcao = document.createElement("option");
            opcao.value = paciente.id;
            opcao.textContent = paciente.nome;
            listaPacientes.appendChild(opcao);
        });

        const selecionado = filtrados.find(paciente => paciente.id === pacienteSelecionadoId);
        listaPacientes.value = selecionado ? selecionado.id : filtrados[0].id;
        atualizarInfoPaciente();
    }

    function abrirModalPaciente(modo) {
        modoModalPaciente = modo;
        elementoFocoAnterior = document.activeElement;
        buscaPaciente.value = "";
        feedbackPaciente.hidden = true;
        feedbackPaciente.textContent = "";
        atualizarAltura.checked = false;

        if (modo === "salvar") {
            tituloModalPaciente.textContent = "Salvar resultado no paciente";
            descricaoModalPaciente.textContent = "Confira o paciente e confirme para adicionar este resultado ao histórico.";
            grupoAtualizarAltura.hidden = !(ultimoCalculo && ultimoCalculo.dados.altura != null);
            botaoConfirmarPaciente.textContent = "Confirmar e salvar resultado";
        } else {
            tituloModalPaciente.textContent = "Usar dados de paciente";
            descricaoModalPaciente.textContent = "Os dados encontrados serão carregados nos campos e poderão ser editados antes do cálculo.";
            grupoAtualizarAltura.hidden = true;
            botaoConfirmarPaciente.textContent = "Carregar dados para a calculadora";
        }

        pacientesCache = window.NutriqApi.pacientes.listar();
        const falha = window.NutriqApi.erro();
        if (falha) {
            feedbackPaciente.textContent = window.NutriqApi.mensagemErro("Não foi possível carregar os pacientes.");
            feedbackPaciente.hidden = false;
            pacientesCache = [];
        }
        renderizarPacientes(buscaPaciente.value);
        modalPaciente.hidden = false;
        document.body.classList.add("nq-modal-open");
        buscaPaciente.focus();
    }

    function fecharModalPaciente() {
        modalPaciente.hidden = true;
        document.body.classList.remove("nq-modal-open");
        if (elementoFocoAnterior && typeof elementoFocoAnterior.focus === "function") {
            elementoFocoAnterior.focus();
        }
    }

    function idadePaciente(paciente) {
        if (!paciente.nascimento) return null;
        const nascimento = new Date(`${paciente.nascimento}T00:00:00`);
        if (Number.isNaN(nascimento.getTime())) return null;
        const hoje = new Date();
        let idade = hoje.getFullYear() - nascimento.getFullYear();
        if (hoje.getMonth() < nascimento.getMonth() ||
            (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate())) {
            idade--;
        }
        return idade >= 0 ? idade : null;
    }

    function ultimaMedida(paciente) {
        return (paciente.avaliacoes || []).slice().sort((a, b) =>
            `${b.data || ""}${b.criadoEm || ""}`.localeCompare(`${a.data || ""}${a.criadoEm || ""}`)
        )[0] || null;
    }

    function carregarDadosPaciente(paciente) {
        const medida = ultimaMedida(paciente);
        const peso = medida && medida.peso != null ? medida.peso : null;
        const altura = paciente.altura || (medida && medida.altura) || null;

        if (peso != null && document.getElementById("peso")) {
            document.getElementById("peso").value = peso;
        }
        if (altura != null && document.getElementById("altura")) {
            document.getElementById("altura").value = altura;
        }

        if (tipoAtual === "macros") {
            const sexo = document.getElementById("sexo");
            const idade = idadePaciente(paciente);
            if (sexo && ["Masculino", "Feminino"].includes(paciente.genero)) {
                sexo.value = paciente.genero.toLowerCase();
            }
            if (idade != null && document.getElementById("idade")) {
                document.getElementById("idade").value = idade;
            }
            const objetivo = normalizarBusca(paciente.objetivo);
            const campoObjetivo = document.getElementById("objetivo");
            if (campoObjetivo) {
                if (objetivo.includes("emagrec")) campoObjetivo.value = "emagrecer";
                else if (objetivo.includes("manuten") || objetivo.includes("manter")) campoObjetivo.value = "manter";
                else if (objetivo.includes("massa") || objetivo.includes("ganho")) campoObjetivo.value = "ganhar";
            }
        }

        pacienteSelecionadoId = paciente.id;
        pacienteSelecionadoResumo.textContent = `Paciente selecionado: ${paciente.nome}. Os campos permanecem editáveis.`;
        pacienteSelecionadoResumo.hidden = false;
    }

    function registrarCalculo(dados, calculado) {
        ultimoCalculo = {
            tipo: tipoAtual,
            dados: JSON.parse(JSON.stringify(dados)),
            resultado: JSON.parse(JSON.stringify(calculado)),
            calculadoEm: new Date().toISOString(),
            chaveIdempotencia: gerarId(),
            salvo: false
        };
        botaoSalvarPaciente.hidden = false;
    }

    function formatarDataHora(valor) {
        const data = new Date(valor);
        if (Number.isNaN(data.getTime())) return String(valor || "");
        return data.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    }

    function rotuloTipo(tipo) {
        return tipo === "macros" ? "Macronutrientes" : tipo === "imc" ? "IMC" : "Ingestão de água";
    }

    function resumoResultado(registro) {
        const r = registro.resultado;
        if (registro.tipo === "macros") {
            return `${formatar(r.calorias)} kcal · ${formatar(r.proteinas)} g proteínas · ${formatar(r.carboidratos)} g carboidratos · ${formatar(r.gorduras)} g gorduras`;
        }
        if (registro.tipo === "imc") {
            return `IMC ${formatar(r.imc, 1)} kg/m² · ${r.classificacao}`;
        }
        return `${formatar(r.totalMl)} mL/dia (${formatar(r.litros, 2)} L)`;
    }

    function detalhesResultado(registro) {
        const dados = registro.dadosEntrada;
        const resultadoCalculado = registro.resultado;
        if (registro.tipo === "macros") {
            return [
                `Sexo: ${dados.sexo === "masculino" ? "Masculino" : "Feminino"} · idade: ${dados.idade} anos · peso: ${formatar(dados.peso, 1)} kg · altura: ${formatar(dados.altura, 1)} cm`,
                `Atividade: ${resultadoCalculado.atividade} · objetivo: ${resultadoCalculado.objetivo}`,
                `TMB: ${formatar(resultadoCalculado.tmb)} kcal/dia · gasto energético: ${formatar(resultadoCalculado.gasto)} kcal/dia`,
                `Distribuição: proteínas ${formatar(resultadoCalculado.percentuais.proteinas)}% · carboidratos ${formatar(resultadoCalculado.percentuais.carboidratos)}% · gorduras ${formatar(resultadoCalculado.percentuais.gorduras)}%`
            ];
        }
        if (registro.tipo === "imc") {
            return [
                `Peso: ${formatar(dados.peso, 1)} kg · altura: ${formatar(dados.altura, 1)} cm`,
                `Classificação: ${resultadoCalculado.classificacao}`
            ];
        }
        const atividade = { 0: "Baixa", 350: "Moderada", 700: "Alta" }[dados.atividadeAgua];
        const clima = { 0: "Ameno", 300: "Quente", 500: "Muito quente" }[dados.clima];
        return [
            `Peso: ${formatar(dados.peso, 1)} kg · atividade: ${atividade} · clima: ${clima}`,
            `Estimativa-base: ${formatar(resultadoCalculado.baseMl)} mL/dia · ajustes: ${formatar(resultadoCalculado.ajusteMl)} mL/dia`
        ];
    }

    function salvarResultado() {
        const paciente = obterPacienteSelecionado();
        if (!paciente) return;

        if (modoModalPaciente === "prefill") {
            carregarDadosPaciente(paciente);
            fecharModalPaciente();
            return;
        }

        if (!ultimoCalculo || ultimoCalculo.salvo) {
            feedbackPaciente.textContent = "Faça um novo cálculo antes de salvar o resultado.";
            feedbackPaciente.hidden = false;
            return;
        }

        botaoConfirmarPaciente.disabled = true;
        botaoConfirmarPaciente.textContent = "Salvando...";
        const salvo = window.NutriqApi.pacientes.salvarResultadoCalculadora(paciente.id, {
            tipo: ultimoCalculo.tipo,
            dados: ultimoCalculo.dados,
            calculadoEm: ultimoCalculo.calculadoEm,
            chaveIdempotencia: ultimoCalculo.chaveIdempotencia,
            atualizarAltura: atualizarAltura.checked
        });

        if (!salvo) {
            feedbackPaciente.textContent = window.NutriqApi.mensagemErro("Não foi possível salvar o resultado.");
            feedbackPaciente.hidden = false;
            botaoConfirmarPaciente.disabled = false;
            botaoConfirmarPaciente.textContent = "Confirmar e salvar resultado";
            return;
        }

        ultimoCalculo.salvo = true;
        botaoSalvarPaciente.hidden = true;
        feedbackSalvamento.textContent = salvo.alturaAtualizada
            ? `Resultado salvo para ${paciente.nome}; a altura do cadastro foi atualizada conforme solicitado.`
            : `Resultado salvo para ${paciente.nome}.`;
        feedbackSalvamento.hidden = false;
        fecharModalPaciente();
    }

    function calcularMacros() {
        const ids = ["sexo", "idade", "peso", "altura", "atividade", "objetivo"];
        if (!validarDados(ids)) return;

        const dados = {
            sexo: document.getElementById("sexo").value,
            idade: numero("idade"),
            peso: numero("peso"),
            altura: numero("altura"),
            atividade: document.getElementById("atividade").value,
            objetivo: document.getElementById("objetivo").value
        };
        const r = calcularNoServidor("macros", dados);
        if (!r) return;

        criarCard("Meta calórica diária", formatar(r.calorias), "kcal");
        criarCard("Proteínas", formatar(r.proteinas), "g", `${formatar(r.percentuais.proteinas)}% das calorias`);
        criarCard("Carboidratos", formatar(r.carboidratos), "g", `${formatar(r.percentuais.carboidratos)}% das calorias`);
        criarCard("Gorduras", formatar(r.gorduras), "g", `${formatar(r.percentuais.gorduras)}% das calorias`);

        adicionarDetalhe(`Taxa metabólica basal estimada: ${formatar(r.tmb)} kcal/dia.`);
        adicionarDetalhe(`Gasto energético diário estimado: ${formatar(r.gasto)} kcal/dia.`);
        adicionarDetalhe(`Objetivo selecionado: ${r.objetivo}.`);

        exibirResultado("Estimativas calculadas com base nos dados informados.");
        registrarCalculo(dados, r);
    }

    function calcularIMC() {
        if (!validarDados(["peso", "altura"])) return;

        const dados = { peso: numero("peso"), altura: numero("altura") };
        const r = calcularNoServidor("imc", dados);
        if (!r) return;

        criarCard("Índice de Massa Corporal", formatar(r.imc, 1), "kg/m²");
        criarCard("Classificação", r.classificacao);
        criarCard("Peso informado", formatar(r.peso, 1), "kg");
        criarCard("Altura informada", formatar(r.altura, 1), "cm");

        adicionarDetalhe("A classificação utiliza faixas de referência para adultos.");
        adicionarDetalhe("O IMC é um indicador de triagem e não avalia, sozinho, a composição corporal ou o estado de saúde.");

        exibirResultado("Resultado estimado para adultos.");
        registrarCalculo(dados, r);
    }

    function calcularAgua() {
        if (!validarDados(["peso", "atividadeAgua", "clima"])) return;

        const dados = {
            peso: numero("peso"),
            atividadeAgua: numero("atividadeAgua"),
            clima: numero("clima")
        };
        const r = calcularNoServidor("agua", dados);
        if (!r) return;

        criarCard("Estimativa diária", formatar(r.litros, 2), "L");
        criarCard("Quantidade estimada", formatar(r.totalMl), "mL/dia");
        criarCard("Estimativa por peso", formatar(r.baseMl), "mL/dia");
        criarCard("Peso informado", formatar(r.peso, 1), "kg");

        adicionarDetalhe(`A estimativa-base utilizada foi de 35 mL por kg de peso corporal.`);
        adicionarDetalhe(`Ajustes adicionados conforme os campos selecionados: ${formatar(r.ajusteMl)} mL/dia.`);
        adicionarDetalhe("As necessidades variam conforme saúde, alimentação, suor, medicamentos e outras condições. Este cálculo não substitui orientação individual.");

        exibirResultado("Estimativa geral, não uma prescrição individual de hidratação.");
        registrarCalculo(dados, r);
    }

    abas.forEach((aba, indice) => {
        aba.addEventListener("click", () => trocarCalculadora(aba.dataset.calculadora));

        aba.addEventListener("keydown", evento => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(evento.key)) return;
            evento.preventDefault();

            let proximo = indice;

            if (evento.key === "ArrowRight") proximo = (indice + 1) % abas.length;
            if (evento.key === "ArrowLeft") proximo = (indice - 1 + abas.length) % abas.length;
            if (evento.key === "Home") proximo = 0;
            if (evento.key === "End") proximo = abas.length - 1;

            abas[proximo].focus();
            trocarCalculadora(abas[proximo].dataset.calculadora);
        });
    });

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        limparErro();
        resultadoCards.replaceChildren();
        resultadoDetalhes.replaceChildren();
        ultimoCalculo = null;
        botaoSalvarPaciente.hidden = true;
        feedbackSalvamento.hidden = true;

        if (tipoAtual === "macros") calcularMacros();
        if (tipoAtual === "imc") calcularIMC();
        if (tipoAtual === "agua") calcularAgua();
    });

    botaoLimpar.addEventListener("click", limparResultado);
    botaoCarregarPaciente.addEventListener("click", () => abrirModalPaciente("prefill"));
    botaoSalvarPaciente.addEventListener("click", () => abrirModalPaciente("salvar"));
    buscaPaciente.addEventListener("input", () => renderizarPacientes(buscaPaciente.value));
    listaPacientes.addEventListener("change", atualizarInfoPaciente);
    botaoConfirmarPaciente.addEventListener("click", salvarResultado);
    document.getElementById("fecharModalPacienteCalculadora").addEventListener("click", fecharModalPaciente);
    document.getElementById("cancelarPacienteCalculadora").addEventListener("click", fecharModalPaciente);
    modalPaciente.addEventListener("click", evento => {
        if (evento.target === modalPaciente) fecharModalPaciente();
    });
    document.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && !modalPaciente.hidden) fecharModalPaciente();
    });

    trocarCalculadora("macros");
});
