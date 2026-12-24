export function Card({ children, className = '', elevated = false }) {
  return (
    <div
      className={`border border-sky-900/10 bg-white/75 backdrop-blur-sm ${
        elevated ? 'shadow-cloud' : 'shadow-soft'
      } ${className}`}
    >
      {children}
    </div>
  );
}
