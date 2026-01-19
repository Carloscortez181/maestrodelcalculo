
import React, { useEffect, useRef } from 'react';

const MatrixBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Caracteres: Números como pidió el usuario
    const characters = '0123456789';
    const fontSize = 16;
    let columns = Math.floor(width / fontSize);

    // Posición inicial de cada columna
    let drops: number[] = [];
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.random() * -100;
    }

    // Variables para el efecto de "rayos"
    let flashIntensity = 0;
    let boltX = -1;

    const draw = () => {
      // Fondo semi-transparente para crear el efecto de estela
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, width, height);

      // Lógica de los rayos (de vez en cuando)
      if (Math.random() > 0.997 && flashIntensity <= 0) {
        flashIntensity = 1.0; // Iniciar rayo
        boltX = Math.random() * width; // Posición aleatoria
      }

      // Dibujar gotas de Matrix
      ctx.fillStyle = '#00ff41'; 
      ctx.font = `${fontSize}px 'Fira Code', monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = characters.charAt(Math.floor(Math.random() * characters.length));
        
        // Si hay un rayo activo, las letras cerca del rayo brillan más
        if (flashIntensity > 0 && Math.abs(i * fontSize - boltX) < 50) {
          ctx.fillStyle = `rgba(255, 255, 255, ${flashIntensity})`;
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#00ff41';
        } else {
          ctx.fillStyle = '#00ff41';
          ctx.shadowBlur = 0;
        }

        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        // Reducimos el incremento de 1 a 0.6 para que baje más lento
        drops[i] += 0.6;
      }

      // Dibujar el efecto de destello del rayo
      if (flashIntensity > 0) {
        // Un resplandor vertical
        const gradient = ctx.createLinearGradient(boltX - 20, 0, boltX + 20, 0);
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(0.5, `rgba(0, 255, 65, ${flashIntensity * 0.3})`);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(boltX - 50, 0, 100, height);

        // Destello de pantalla blanca/verde rápida
        ctx.fillStyle = `rgba(255, 255, 255, ${flashIntensity * 0.05})`;
        ctx.fillRect(0, 0, width, height);

        // Decaimiento del rayo
        flashIntensity *= 0.85; 
        if (flashIntensity < 0.01) flashIntensity = 0;
      }
      
      // Resetear efectos de sombra para la siguiente iteración
      ctx.shadowBlur = 0;
    };

    let animationId: number;
    const animate = () => {
      draw();
      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      columns = Math.floor(width / fontSize);
      const newDrops = [];
      for (let i = 0; i < columns; i++) {
        newDrops[i] = drops[i] || Math.random() * -100;
      }
      drops = newDrops;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 opacity-20"
      style={{ filter: 'contrast(1.2) brightness(1.1)' }}
    />
  );
};

export default MatrixBackground;
