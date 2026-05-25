import { useState } from 'react';
import { extractPdfText } from '../services/pdfExtractor.js';
import { parseNeoText }   from '../utils/neoParser.js';

export function useNeoProcessor() {
  const [stage,    setStage]    = useState('upload');
  const [files,    setFiles]    = useState([]);
  const [results,  setResults]  = useState([]);
  const [current,  setCurrent]  = useState(0);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  const [showJson, setShowJson] = useState(false);
  const [copiado,  setCopiado]  = useState(false);

  const data = results[current]?.data || null;

  const process = async () => {
    if (!files.length || loading) return;
    setLoading(true);
    setError(null);
    try {
      const parsed = [];
      for (const f of files) {
        const text = await extractPdfText(f);
        const d    = parseNeoText(text);
        if (!d.instalacao && !d.cliente && !d.valorTotal) {
          throw new Error(
            `Não foi possível ler os dados de "${f.name}". Verifique se é uma conta NEO ENERGIA SP.`,
          );
        }
        parsed.push({ fileName: f.name, data: d });
      }
      setResults(parsed);
      setCurrent(0);
      setStage('results');
    } catch (err) {
      setError('Erro: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetar = () => {
    setStage('upload');
    setFiles([]);
    setResults([]);
    setCurrent(0);
    setError(null);
    setShowJson(false);
  };

  /** Remove campo interno _cnpj antes de exibir/copiar */
  const getPublicData = (d) => {
    if (!d) return null;
    const { _cnpj, ...pub } = d;
    return pub;
  };

  const copiarJson = (d) => {
    const texto = JSON.stringify(getPublicData(d), null, 2);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(texto).then(() => {
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = texto;
      ta.style.position = 'fixed';
      ta.style.opacity  = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  return {
    stage, files, setFiles,
    results, current, setCurrent,
    loading, error, setError,
    showJson, setShowJson,
    copiado, data,
    getPublicData,
    process, resetar, copiarJson,
  };
}
