import React from 'react';

interface Sb7MarkerProps {
  visible: boolean;
  part: string;
  role: string;
}

export const Sb7Marker: React.FC<Sb7MarkerProps> = ({ visible, part, role }) => {
  if (!visible) return null;

  return (
    <div className="inline-flex flex-wrap items-center gap-2 mb-5 px-3 py-1 bg-navy-deep text-white text-xs font-mono border border-gold/50 rounded-xs">
      <span className="text-gold font-semibold uppercase tracking-wider">
        {part}
      </span>
      <span className="text-white/85">{role}</span>
    </div>
  );
};
