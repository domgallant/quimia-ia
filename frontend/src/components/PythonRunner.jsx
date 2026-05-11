import { useState, useRef } from 'react';
import { Play, RotateCcw, Loader2 } from 'lucide-react';

// Instance Pyodide partagée (singleton)
let pyodideInstance = null;
let pyodideLoading = false;
let pyodideLoadPromise = null;

async function loadPyodideOnce() {
  if (pyodideInstance) return pyodideInstance;
  if (pyodideLoadPromise) return pyodideLoadPromise;

  pyodideLoading = true;
  pyodideLoadPromise = (async () => {
    // Charger le script Pyodide si pas encore fait
    if (!window.loadPyodide) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    pyodideInstance = await window.loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/'
    });

    // Pré-charger numpy, scipy, matplotlib, sympy
    await pyodideInstance.loadPackage(['numpy', 'scipy', 'matplotlib', 'sympy']);

    pyodideLoading = false;
    return pyodideInstance;
  })();

  return pyodideLoadPromise;
}

function buildWrappedCode(userCode) {
  const userCodeLiteral = JSON.stringify(userCode);
  return `
import sys, io, base64
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

_user_code = ${userCodeLiteral}
_stdout_capture = io.StringIO()
_old_stdout = sys.stdout
sys.stdout = _stdout_capture

try:
    exec(compile(_user_code, '<estudante>', 'exec'), {'__name__': '__main__'})

    if plt.get_fignums():
        _buf = io.BytesIO()
        plt.savefig(_buf, format='png', bbox_inches='tight', dpi=100, facecolor='#0d1117')
        _buf.seek(0)
        _img_base64 = base64.b64encode(_buf.read()).decode('utf-8')
        print(f'__MATPLOTLIB_IMG__:{_img_base64}')
        plt.close('all')
finally:
    sys.stdout = _old_stdout

_stdout_capture.getvalue()
`;
}

export default function PythonRunner({ code }) {
  const [status, setStatus] = useState('idle'); // idle | loading-pyodide | running | success | error
  const [output, setOutput] = useState(null);
  const [images, setImages] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [showSlowWarning, setShowSlowWarning] = useState(false);
  const timeoutRef = useRef(null);
  const slowWarningRef = useRef(null);

  const runCode = async () => {
    setStatus('loading-pyodide');
    setOutput(null);
    setImages([]);
    setErrorMsg('');
    setShowSlowWarning(false);

    try {
      const pyodide = await loadPyodideOnce();
      setStatus('running');

      slowWarningRef.current = setTimeout(() => setShowSlowWarning(true), 15000);

      const timeoutPromise = new Promise((_, reject) => {
        timeoutRef.current = setTimeout(() => {
          reject(new Error('TIMEOUT'));
        }, 60000);
      });

      const normalizedCode = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      const wrappedCode = buildWrappedCode(normalizedCode);

      const runPromise = pyodide.runPythonAsync(wrappedCode);
      const result = await Promise.race([runPromise, timeoutPromise]);

      clearTimeout(timeoutRef.current);
      clearTimeout(slowWarningRef.current);
      setShowSlowWarning(false);

      // Parser le résultat
      const rawOutput = result || '';
      const lines = rawOutput.split('\n');
      const textLines = [];
      const imgList = [];

      for (const line of lines) {
        if (line.startsWith('__MATPLOTLIB_IMG__:')) {
          imgList.push(line.replace('__MATPLOTLIB_IMG__:', ''));
        } else {
          textLines.push(line);
        }
      }

      setOutput(textLines.join('\n').trim());
      setImages(imgList);
      setStatus('success');

    } catch (err) {
      clearTimeout(timeoutRef.current);
      clearTimeout(slowWarningRef.current);
      setShowSlowWarning(false);

      if (err.message === 'TIMEOUT') {
        setErrorMsg('Tempo limite excedido (60s). O código demorou muito para executar.');
      } else {
        const msg = err.message || String(err);
        setErrorMsg(msg);
      }

      if (import.meta.env.DEV) {
        console.warn('[PythonRunner] Erreur exécution:', {
          codeLength: code.length,
          lineCount: code.split('\n').length,
          codePreview: code.slice(0, 200),
          error: err.message || String(err),
        });
      }

      setStatus('error');
    }
  };

  return (
    <div className="mt-3">
      {/* Bouton Executar */}
      <button
        onClick={runCode}
        disabled={status === 'loading-pyodide' || status === 'running'}
        className={`
          flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium
          transition-all duration-200 ease-in-out
          ${status === 'loading-pyodide' || status === 'running'
            ? 'bg-gray-700 text-muted cursor-wait'
            : 'bg-codigo/20 text-codigo hover:bg-codigo/30 active:scale-[0.98]'
          }
        `}
      >
        {status === 'loading-pyodide' && (
          <>
            <Loader2 size={14} className="animate-spin" />
            Carregando ambiente Python (~10MB)...
          </>
        )}
        {status === 'running' && (
          <>
            <Loader2 size={14} className="animate-spin" />
            {showSlowWarning ? 'Cálculos complexos podem demorar. Aguarde...' : 'Executando...'}
          </>
        )}
        {status === 'idle' && (
          <>
            <Play size={14} />
            Executar código
          </>
        )}
        {(status === 'success' || status === 'error') && (
          <>
            <RotateCcw size={14} />
            Executar novamente
          </>
        )}
      </button>

      {/* Résultat */}
      {status === 'success' && (output || images.length > 0) && (
        <div className="mt-3 rounded-lg bg-code-bg border border-gray-800 overflow-hidden animate-fade-in-up">
          {output && (
            <pre className="p-4 text-sm text-success font-mono whitespace-pre-wrap">
              {output}
            </pre>
          )}
          {images.map((img, i) => (
            <div key={i} className="p-4 border-t border-gray-800">
              <img
                src={`data:image/png;base64,${img}`}
                alt={`Gráfico ${i + 1}`}
                className="max-w-full rounded"
              />
            </div>
          ))}
        </div>
      )}

      {/* Erreur */}
      {status === 'error' && (
        <div className="mt-3 rounded-lg bg-error/10 border border-error/30 p-4 animate-fade-in-up">
          <p className="text-error text-sm font-semibold mb-2">Erro na execução do código</p>
          <pre className="text-error/80 text-xs font-mono whitespace-pre-wrap">
            {errorMsg}
          </pre>
        </div>
      )}
    </div>
  );
}
