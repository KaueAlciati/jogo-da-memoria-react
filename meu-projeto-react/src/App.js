import { useEffect, useMemo, useState } from "react";
import "./App.css";

export default function App() {
  const [cepInput, setCepInput] = useState("");
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | error | ok
  const [errorMsg, setErrorMsg] = useState("");
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("cep_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cep_history", JSON.stringify(history));
  }, [history]);

  function maskCep(v) {
    // mantém somente números e aplica 99999-999
    const n = v.replace(/\D/g, "").slice(0, 8);
    return n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
  }

  const isValidCep = useMemo(() => /^\d{5}-?\d{3}$/.test(cepInput), [cepInput]);

  async function fetchCep(cepRaw) {
    const onlyNums = cepRaw.replace(/\D/g, "");
    setStatus("loading");
    setErrorMsg("");
    setData(null);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${onlyNums}/json/`);
      if (!res.ok) throw new Error("Falha na consulta");
      const json = await res.json();
      if (json.erro) throw new Error("CEP não encontrado");
      setData(json);
      setStatus("ok");
      // guarda no histórico evitando duplicados
      setHistory((prev) => {
        const exists = prev.find((c) => c.cep === json.cep);
        const item = {
          cep: json.cep,
          logradouro: json.logradouro,
          bairro: json.bairro,
          localidade: json.localidade,
          uf: json.uf,
          ts: Date.now(),
        };
        const next = exists
          ? [item, ...prev.filter((c) => c.cep !== json.cep)]
          : [item, ...prev].slice(0, 10);
        return next;
      });
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Erro ao buscar CEP");
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!isValidCep) {
      setStatus("error");
      setErrorMsg("Informe um CEP válido (apenas números, ex: 01001-000).");
      return;
    }
    fetchCep(cepInput);
  }

  function fromHistory(cep) {
    setCepInput(maskCep(cep));
    fetchCep(cep);
  }

  function clearHistory() {
    setHistory([]);
  }

  function copy(text) {
    navigator.clipboard?.writeText(text);
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Buscador de CEP</h1>
        <p className="subtitle">Consulte endereços usando a API ViaCEP.</p>

        <form className="cep-form" onSubmit={onSubmit}>
          <input
            className="cep-input"
            placeholder="Digite o CEP (ex: 01001-000)"
            value={cepInput}
            onChange={(e) => setCepInput(maskCep(e.target.value))}
            inputMode="numeric"
            maxLength={9}
            aria-invalid={!isValidCep && cepInput.length > 0}
          />
          <button className="search-btn" type="submit" disabled={!isValidCep || status === "loading"}>
            {status === "loading" ? "Buscando..." : "Buscar"}
          </button>
        </form>

        {status === "error" && <div className="alert error">{errorMsg}</div>}

        {status === "ok" && data && (
          <div className="card">
            <div className="card-row">
              <span>CEP</span>
              <strong>{data.cep}</strong>
            </div>
            <div className="card-row">
              <span>Logradouro</span>
              <strong>{data.logradouro || "—"}</strong>
            </div>
            <div className="card-row">
              <span>Bairro</span>
              <strong>{data.bairro || "—"}</strong>
            </div>
            <div className="card-row">
              <span>Cidade/UF</span>
              <strong>
                {data.localidade} / {data.uf}
              </strong>
            </div>
            <div className="card-actions">
              <button onClick={() => copy(`${data.logradouro}, ${data.bairro}, ${data.localidade}/${data.uf}`)}>
                Copiar endereço
              </button>
              <a
                className="maps"
                href={`https://www.google.com/maps/search/${encodeURIComponent(
                  `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Abrir no Maps
              </a>
            </div>
          </div>
        )}

        <section className="history">
          <div className="history-top">
            <h2>Histórico</h2>
            {history.length > 0 && (
              <button className="clear-btn" onClick={clearHistory}>
                Limpar
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="muted">As últimas buscas aparecerão aqui.</p>
          ) : (
            <ul className="history-list">
              {history.map((h) => (
                <li key={h.cep} className="history-item" onClick={() => fromHistory(h.cep)}>
                  <div className="left">
                    <strong>{h.cep}</strong>
                    <span className="desc">
                      {h.logradouro ? `${h.logradouro}, ` : ""}
                      {h.bairro ? `${h.bairro}, ` : ""}
                      {h.localidade} / {h.uf}
                    </span>
                  </div>
                  <span className="time">
                    {new Date(h.ts).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </header>
    </div>
  );
}
