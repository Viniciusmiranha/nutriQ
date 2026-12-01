"use strict";

const { consultar, transacao } = require("../banco/conexao");
const v = require("../utils/validacao");
const { conflito, naoEncontrado, requisicaoInvalida } = require("../utils/erros");
const pacientes = require("./pacientes");
const calculos = require("./calculos");

const CAMPOS = `
    id, nutricionista_id AS nutricionistaId, paciente_id AS pacienteId, tipo,
    DATE_FORMAT(calculado_em, '%Y-%m-%dT%H:%i:%s.%f') AS calculadoEm,
    dados_entrada AS dadosEntrada, resultado, chave_idempotencia AS chaveIdempotencia`;

function normalizarEntrada(tipo, dados) {
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
        throw requisicaoInvalida("Informe os dados utilizados no cálculo.");
    }

    if (tipo === "macros") {
        return {
            sexo: String(dados.sexo || ""),
            idade: v.numero(dados.idade),
            peso: v.numero(dados.peso),
            altura: v.numero(dados.altura),
            atividade: String(dados.atividade || ""),
            objetivo: String(dados.objetivo || "")
        };
    }
    if (tipo === "imc") {
        return { peso: v.numero(dados.peso), altura: v.numero(dados.altura) };
    }
    if (tipo === "agua") {
        return {
            peso: v.numero(dados.peso),
            atividadeAgua: v.numero(dados.atividadeAgua),
            clima: v.numero(dados.clima)
        };
    }

    throw requisicaoInvalida("Selecione uma calculadora válida.", "tipo");
}

function resultadoDoCalculo(tipo, dados) {
    if (tipo === "macros") return calculos.calcularMacros(dados);
    if (tipo === "imc") return calculos.calcularImc(dados);
    return calculos.calcularAgua(dados);
}

function converterJson(valor) {
    if (typeof valor !== "string") return valor;
    return JSON.parse(valor);
}

function normalizarDataHora(valor) {
    const data = valor ? new Date(valor) : new Date();
    if (!Number.isFinite(data.getTime())) {
        throw requisicaoInvalida("Informe uma data e horário válidos para o cálculo.", "calculadoEm");
    }
    if (data.getTime() > Date.now() + 5 * 60 * 1000) {
        throw requisicaoInvalida("O horário do cálculo não pode estar no futuro.", "calculadoEm");
    }
    return data.toISOString().slice(0, 23).replace("T", " ");
}

function dataHoraComoIso(valor) {
    const texto = String(valor || "").replace(" ", "T");
    if (!texto) return texto;
    if (/[zZ]$|[+-]\d{2}:\d{2}$/.test(texto)) return texto;
    const comMilissegundos = texto.replace(/\.(\d{3})\d+$/, ".$1");
    return `${comMilissegundos.length === 19 ? `${comMilissegundos}.000` : comMilissegundos}Z`;
}

function formatarRegistro(registro) {
    return Object.assign({}, registro, {
        calculadoEm: dataHoraComoIso(registro.calculadoEm),
        dadosEntrada: converterJson(registro.dadosEntrada),
        resultado: converterJson(registro.resultado)
    });
}

async function obterPorChave(nutricionistaId, chave) {
    const { rows } = await consultar(
        `SELECT ${CAMPOS} FROM resultados_calculadoras
          WHERE nutricionista_id = ? AND chave_idempotencia = ?`,
        [nutricionistaId, chave]
    );
    return rows[0] ? formatarRegistro(rows[0]) : null;
}

async function listar(nutricionistaId, pacienteId) {
    await pacientes.exigir(nutricionistaId, pacienteId);
    const { rows } = await consultar(
        `SELECT ${CAMPOS} FROM resultados_calculadoras
          WHERE nutricionista_id = ? AND paciente_id = ?
          ORDER BY calculado_em DESC, id DESC`,
        [nutricionistaId, pacienteId]
    );
    return rows.map(formatarRegistro);
}

async function criar(nutricionistaId, pacienteId, dados) {
    const tipo = String(dados && dados.tipo || "");
    const entrada = normalizarEntrada(tipo, dados && dados.dados);
    const resultado = resultadoDoCalculo(tipo, entrada);
    const chave = v.exigirId(dados && dados.chaveIdempotencia, "Identificador do envio inválido.");
    const calculadoEm = normalizarDataHora(dados && dados.calculadoEm);
    if (dados && dados.atualizarMedidas === true) {
        throw requisicaoInvalida(
            "O salvamento não registra peso em avaliações. Use a confirmação de atualização de altura, se desejado.",
            "atualizarMedidas"
        );
    }
    if (dados && dados.atualizarAltura !== undefined && typeof dados.atualizarAltura !== "boolean") {
        throw requisicaoInvalida("A opção de atualizar a altura deve ser verdadeira ou falsa.", "atualizarAltura");
    }
    const atualizarAltura = dados && dados.atualizarAltura === true;
    await pacientes.exigir(nutricionistaId, pacienteId);
    const existente = await obterPorChave(nutricionistaId, chave);

    if (existente) {
        if (existente.pacienteId !== pacienteId || existente.tipo !== tipo) {
            throw conflito("Este cálculo já foi salvo para outro paciente.");
        }
        return Object.assign({}, existente, { alturaAtualizada: false });
    }

    if (atualizarAltura && !v.noIntervalo(entrada.altura, 50, 250)) {
        throw requisicaoInvalida("Para atualizar o cadastro, a altura deve estar entre 50 e 250 cm.", "altura");
    }

    const id = v.novoId();

    try {
        await transacao(async cliente => {
            await cliente.query(
                `INSERT INTO resultados_calculadoras
                    (id, nutricionista_id, paciente_id, tipo, calculado_em, dados_entrada, resultado, chave_idempotencia)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    id,
                    nutricionistaId,
                    pacienteId,
                    tipo,
                    calculadoEm,
                    JSON.stringify(entrada),
                    JSON.stringify(resultado),
                    chave
                ]
            );

            if (atualizarAltura) {
                await cliente.query(
                    `UPDATE pacientes SET altura_cm = ?, atualizado_em = NOW()
                      WHERE nutricionista_id = ? AND id = ?`,
                    [entrada.altura, nutricionistaId, pacienteId]
                );
            }
        });
    } catch (erro) {
        if (erro.code !== "ER_DUP_ENTRY") throw erro;
        const registroExistente = await obterPorChave(nutricionistaId, chave);
        if (!registroExistente) throw erro;
        if (registroExistente.pacienteId !== pacienteId || registroExistente.tipo !== tipo) {
            throw conflito("Este cálculo já foi salvo para outro paciente.");
        }
        return Object.assign({}, registroExistente, { alturaAtualizada: false });
    }

    const registro = await obterPorChave(nutricionistaId, chave);
    if (!registro) throw naoEncontrado("Não foi possível confirmar o resultado salvo.");
    return Object.assign({}, registro, { alturaAtualizada: atualizarAltura });
}

module.exports = { listar, criar, normalizarEntrada };
