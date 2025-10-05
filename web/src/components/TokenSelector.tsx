interface TokenSelectorProps {
  tokens: string[];
  selectedToken: string;
  onSelectToken: (token: string) => void;
}

export default function TokenSelector({
  tokens,
  selectedToken,
  onSelectToken,
}: TokenSelectorProps) {
  return (
    <div className="flex gap-3">
      {tokens.map((token) => (
        <button
          key={token}
          onClick={() => onSelectToken(token)}
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            selectedToken === token
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {token}
        </button>
      ))}
    </div>
  );
}
