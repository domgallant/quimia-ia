import { useState, useEffect, useRef } from 'react';
import { Copy, Check } from 'lucide-react';

export default function CodeBlock({ code }) {
  const codeRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (codeRef.current && window.hljs) {
      codeRef.current.removeAttribute('data-highlighted');
      window.hljs.highlightElement(codeRef.current);
    }
  }, [code]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-lg overflow-hidden bg-code-bg">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800/50 border-b border-gray-700">
        <span className="text-xs text-muted font-mono">python</span>
        <button
          onClick={handleCopy}
          className="text-muted hover:text-ink transition-colors duration-200 p-1"
          title="Copiar código"
        >
          {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm">
        <code ref={codeRef} className="language-python">
          {code}
        </code>
      </pre>
    </div>
  );
}
