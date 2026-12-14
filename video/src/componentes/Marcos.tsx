import React from 'react';

// Marcos de dispositivo genéricos, sin logotipos ni formas registradas de ninguna marca.
export const Portatil: React.FC<{ ancho: number; children: React.ReactNode }> = ({ ancho, children }) => {
  const alto = ancho * 0.625;
  const marco = ancho * 0.018;
  return (
    <div style={{ width: ancho, position: 'relative' }}>
      <div style={{ width: ancho, height: alto + marco * 2, borderRadius: ancho * 0.022, background: '#0d0f12', padding: marco, boxSizing: 'border-box', boxShadow: '0 60px 120px -40px rgba(0,0,0,.55), 0 0 0 1.5px rgba(255,255,255,.08) inset' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: ancho * 0.008, overflow: 'hidden', background: '#000', position: 'relative' }}>{children}</div>
      </div>
      <div style={{ width: ancho * 1.12, height: ancho * 0.028, marginLeft: -ancho * 0.06, background: 'linear-gradient(#c9ccd2,#8c9098)', borderRadius: `0 0 ${ancho * 0.03}px ${ancho * 0.03}px`, boxShadow: '0 30px 50px -20px rgba(0,0,0,.5)' }} />
    </div>
  );
};

export const Movil: React.FC<{ ancho: number; children: React.ReactNode }> = ({ ancho, children }) => {
  const alto = ancho * (844 / 390) + ancho * 0.06;
  const marco = ancho * 0.03;
  return (
    <div style={{ width: ancho, height: alto, borderRadius: ancho * 0.14, background: '#0d0f12', padding: marco, boxSizing: 'border-box', position: 'relative', boxShadow: '0 70px 120px -40px rgba(0,0,0,.6), 0 0 0 1.5px rgba(255,255,255,.1) inset' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: ancho * 0.115, overflow: 'hidden', background: '#000', position: 'relative' }}>
        {children}
        <div style={{ position: 'absolute', top: ancho * 0.03, left: '50%', width: ancho * 0.035, height: ancho * 0.035, marginLeft: -ancho * 0.0175, borderRadius: '50%', background: '#0d0f12' }} />
      </div>
    </div>
  );
};
